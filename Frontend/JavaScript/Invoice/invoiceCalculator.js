import { calculatePayroll } from "../Payroll/payrollCalculator.js";

export function calculateInvoice(shifts, payments = []) {
    const summary = calculatePayroll(shifts, payments);

    const totalActualMinutes = shifts.reduce(
        (sum, shift) => sum + Number(shift.ActualDurationMinutes || 0),
        0
    );

    const totalShiftHours = shifts.reduce(
        (sum, shift) => sum + Number(shift.ShiftHours || 0),
        0
    );

    const totalHourlyValue = shifts.reduce(
        (sum, shift) => sum + Number(shift.HourlyRate || 0),
        0
    );

    return {
        ...summary,
        AttendanceDays: shifts.length,
        ActualHours: roundNumber(totalActualMinutes / 60),
        PlannedHours: roundNumber(totalShiftHours),
        AverageHourlyRate: shifts.length
            ? roundNumber(totalHourlyValue / shifts.length)
            : 0
    };
}

function roundNumber(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}