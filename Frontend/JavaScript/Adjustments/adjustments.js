import { CONFIG } from "../Shared/config.js";
import {
    createRecord,
    readRecords,
    updateRecord
} from "../Shared/api.js";

import {
    calculateShiftTotal
} from "./adjustmentCalculator.js";

const VALID_TYPES = Object.values(CONFIG.ADJUSTMENT_TYPES);

export async function addAdjustment(data) {
    if (!data.EmployeeID || !data.ShiftID) {
        throw new Error("يجب تحديد الموظف والوردية");
    }

    if (!VALID_TYPES.includes(data.Type)) {
        throw new Error("نوع العملية غير صحيح");
    }

    const amount = Number(data.Amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("المبلغ يجب أن يكون أكبر من صفر");
    }

    const shifts = await readRecords(CONFIG.TABLES.SHIFTS);
    const shift = shifts.find(item =>
        String(item.ShiftID) === String(data.ShiftID) &&
        String(item.EmployeeID) === String(data.EmployeeID)
    );

    if (!shift) {
        throw new Error("الوردية غير موجودة لهذا الموظف");
    }

    if (shift.EntitlementStatus === "PAID") {
        throw new Error("لا يمكن تعديل وردية تم صرف مستحقاتها");
    }

    const adjustment = {
        AdjustmentID: crypto.randomUUID(),
        EmployeeID: data.EmployeeID,
        ShiftID: data.ShiftID,
        Type: data.Type,
        Amount: amount,
        Description: String(data.Description || ""),
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString()
    };

    await createRecord(CONFIG.TABLES.ADJUSTMENTS, adjustment);

    const adjustments = await readRecords(CONFIG.TABLES.ADJUSTMENTS);

    const shiftAdjustments = adjustments.filter(item =>
        String(item.ShiftID) === String(data.ShiftID)
    );

    const totals = calculateShiftTotal(shift, shiftAdjustments);

    await updateRecord(
        CONFIG.TABLES.SHIFTS,
        "ShiftID",
        shift.ShiftID,
        totals
    );

    return adjustment;
}

export async function loadAdjustments(filters = {}) {
    const records = await readRecords(
        CONFIG.TABLES.ADJUSTMENTS,
        filters
    );

    renderAdjustments(records);
    return records;
}

function renderAdjustments(records) {
    const container = document.querySelector("#adjustmentsTable");
    if (!container) return;

    container.innerHTML = records.map(item => `
        <tr>
            <td>${item.EmployeeID ?? ""}</td>
            <td>${item.ShiftID ?? ""}</td>
            <td>${item.Type ?? ""}</td>
            <td>${item.Amount ?? 0}</td>
            <td>${item.Description ?? ""}</td>
        </tr>
    `).join("");
}