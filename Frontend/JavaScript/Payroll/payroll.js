import { CONFIG } from "../Shared/config.js";
import {
    readRecords,
    createRecord,
    updateRecord
} from "../Shared/api.js";

import { calculatePayroll } from "./payrollCalculator.js";

export async function getEmployeePayroll(employeeId, startDate, endDate) {
    const [shifts, payments] = await Promise.all([
        readRecords(CONFIG.TABLES.SHIFTS),
        readRecords(CONFIG.TABLES.PAYMENTS)
    ]);

    const employeeShifts = shifts.filter(shift =>
        String(shift.EmployeeID) === String(employeeId) &&
        shift.ShiftDate >= startDate &&
        shift.ShiftDate <= endDate
    );

    const shiftIds = new Set(
        employeeShifts.map(shift => String(shift.ShiftID))
    );

    const employeePayments = payments.filter(payment =>
        String(payment.EmployeeID) === String(employeeId) &&
        shiftIds.has(String(payment.EntitlementID))
    );

    return {
        EmployeeID: employeeId,
        StartDate: startDate,
        EndDate: endDate,
        Shifts: employeeShifts,
        Payments: employeePayments,
        Summary: calculatePayroll(employeeShifts, employeePayments)
    };
}

export async function createEmployeeEntitlements(employeeId, startDate, endDate) {
    const payroll = await getEmployeePayroll(
        employeeId,
        startDate,
        endDate
    );

    const shifts = payroll.Shifts.filter(shift =>
        shift.EntitlementStatus === "NOT_CREATED" &&
        shift.ReviewStatus === CONFIG.STATUS.APPROVED
    );

    if (!shifts.length) {
        throw new Error("لا توجد ورديات معتمدة لإنشاء مستحقاتها");
    }

    const created = [];

    for (const shift of shifts) {
        const entitlement = {
            EntitlementID: crypto.randomUUID(),
            EmployeeID: employeeId,
            ShiftID: shift.ShiftID,
            Amount: Number(shift.TotalAmount || 0),
            Status: "UNPAID",
            Description: `مستحقات وردية ${shift.ShiftDate}`,
            CreatedAt: new Date().toISOString(),
            ApprovedAt: new Date().toISOString()
        };

        await createRecord(
            CONFIG.TABLES.ENTITLEMENTS,
            entitlement
        );

        await updateRecord(
            CONFIG.TABLES.SHIFTS,
            "ShiftID",
            shift.ShiftID,
            { EntitlementStatus: "CREATED" }
        );

        created.push(entitlement);
    }

    return created;
}

export async function loadPayroll(employeeId, startDate, endDate) {
    const result = await getEmployeePayroll(
        employeeId,
        startDate,
        endDate
    );

    renderPayroll(result.Summary);
    return result;
}

function renderPayroll(summary) {
    const container = document.querySelector("#payrollSummary");
    if (!container) return;

    container.innerHTML = Object.entries(summary)
        .map(([key, value]) => `
            <div class="payroll-item">
                <span>${key}</span>
                <strong>${value}</strong>
            </div>
        `)
        .join("");
}