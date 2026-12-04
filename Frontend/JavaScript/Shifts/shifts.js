import { CONFIG } from "../Shared/config.js";
import {
    createRecord,
    readRecords,
    updateRecord
} from "../Shared/api.js";

import { calculateShift } from "./shiftCalculator.js";

export async function getAvailableAttendance() {
    const records = await readRecords(CONFIG.TABLES.ATTENDANCE);

    return records.filter(record =>
        record.ReviewStatus === CONFIG.STATUS.APPROVED &&
        !record.ShiftID &&
        [
            CONFIG.ATTENDANCE_TYPES.IN,
            CONFIG.ATTENDANCE_TYPES.OUT
        ].includes(record.AttendanceType)
    );
}

export async function createShift(data) {
    const attendance = await readRecords(CONFIG.TABLES.ATTENDANCE);
    const employees = await readRecords(CONFIG.TABLES.EMPLOYEES);

    const checkInPunch = attendance.find(
        item => item.PunchID === data.CheckInPunchID
    );

    const checkOutPunch = attendance.find(
        item => item.PunchID === data.CheckOutPunchID
    );

    if (!checkInPunch || !checkOutPunch) {
        throw new Error("تعذر العثور على سجلات الحضور والانصراف");
    }

    if (checkInPunch.PunchID === checkOutPunch.PunchID) {
        throw new Error("يجب اختيار سجلين مختلفين");
    }

    if (
        checkInPunch.EmployeeID !== checkOutPunch.EmployeeID ||
        checkInPunch.AttendanceType !== CONFIG.ATTENDANCE_TYPES.IN ||
        checkOutPunch.AttendanceType !== CONFIG.ATTENDANCE_TYPES.OUT ||
        checkInPunch.ReviewStatus !== CONFIG.STATUS.APPROVED ||
        checkOutPunch.ReviewStatus !== CONFIG.STATUS.APPROVED ||
        checkInPunch.ShiftID ||
        checkOutPunch.ShiftID
    ) {
        throw new Error("سجلات الحضور والانصراف غير صالحة لإنشاء الوردية");
    }

    const employee = employees.find(
        item => String(item.EmployeeID) === String(checkInPunch.EmployeeID)
    );

    if (!employee) throw new Error("الموظف غير موجود");

    const calculation = calculateShift({
        ActualCheckIn: checkInPunch.AttendanceTime,
        ActualCheckOut: checkOutPunch.AttendanceTime,
        PlannedCheckIn: data.PlannedCheckIn,
        ShiftHours: data.ShiftHours,
        HourlyRate: employee.HourlyRate
    });

    const shiftId = crypto.randomUUID();

    const shift = {
        ShiftID: shiftId,
        EmployeeID: employee.EmployeeID,
        EmployeeName: employee.EmployeeName,
        ShiftDate: checkInPunch.AttendanceDate,
        DayName: checkInPunch.DayName,
        PlannedCheckIn: data.PlannedCheckIn,
        ...calculation,
        ShiftHours: Number(data.ShiftHours),
        HourlyRate: Number(employee.HourlyRate),
        ActualCheckIn: checkInPunch.AttendanceTime,
        ActualCheckOut: checkOutPunch.AttendanceTime,
        Status: "PRESENT",
        AdditionalAmount: 0,
        Incentives: 0,
        Advances: 0,
        GeneralDeduction: 0,
        ReviewStatus: CONFIG.STATUS.PENDING,
        EntitlementStatus: "NOT_CREATED",
        BaseIncentives: 0,
        BaseAdvances: 0,
        BaseGeneralDeduction: 0,
        ApprovedAt: "",
        CreatedAt: new Date().toISOString()
    };

    await createRecord(CONFIG.TABLES.SHIFTS, shift);

    await updateRecord(
        CONFIG.TABLES.ATTENDANCE,
        "PunchID",
        checkInPunch.PunchID,
        { ShiftID: shiftId }
    );

    await updateRecord(
        CONFIG.TABLES.ATTENDANCE,
        "PunchID",
        checkOutPunch.PunchID,
        { ShiftID: shiftId }
    );

    return shift;
}

export async function loadShifts(filters = {}) {
    const shifts = await readRecords(CONFIG.TABLES.SHIFTS, filters);
    renderShifts(shifts);
    return shifts;
}

function renderShifts(shifts) {
    const container = document.querySelector("#shiftsTable");
    if (!container) return;

    container.innerHTML = shifts.map(shift => `
        <tr>
            <td>${shift.ShiftDate ?? ""}</td>
            <td>${shift.EmployeeName ?? ""}</td>
            <td>${shift.ActualCheckIn ?? ""}</td>
            <td>${shift.ActualCheckOut ?? ""}</td>
            <td>${shift.TotalAmount ?? 0}</td>
            <td>${shift.ReviewStatus ?? ""}</td>
        </tr>
    `).join("");
}