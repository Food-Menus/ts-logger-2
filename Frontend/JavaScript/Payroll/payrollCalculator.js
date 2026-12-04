export function calculatePayroll(shifts, payments = []) {
    const totalShifts = shifts.reduce(
        (sum, shift) => sum + Number(shift.ShiftValue || 0),
        0
    );

    const totalAdditional = shifts.reduce(
        (sum, shift) => sum + Number(shift.AdditionalAmount || 0),
        0
    );

    const totalIncentives = shifts.reduce(
        (sum, shift) => sum + Number(shift.Incentives || 0),
        0
    );

    const totalLate = shifts.reduce(
        (sum, shift) => sum + Number(shift.LateDeduction || 0),
        0
    );

    const totalEarly = shifts.reduce(
        (sum, shift) => sum + Number(shift.EarlyLeaveDeduction || 0),
        0
    );

    const totalAdvances = shifts.reduce(
        (sum, shift) => sum + Number(shift.Advances || 0),
        0
    );

    const totalDeductions = shifts.reduce(
        (sum, shift) => sum + Number(shift.GeneralDeduction || 0),
        0
    );

    const totalPayments = payments.reduce(
        (sum, payment) => sum + Number(payment.Amount || 0),
        0
    );

    const netEntitlements = totalShifts +
        totalAdditional +
        totalIncentives -
        totalLate -
        totalEarly -
        totalAdvances -
        totalDeductions;

    return {
        TotalShifts: roundMoney(totalShifts),
        TotalAdditional: roundMoney(totalAdditional),
        TotalIncentives: roundMoney(totalIncentives),
        TotalLateDeduction: roundMoney(totalLate),
        TotalEarlyDeduction: roundMoney(totalEarly),
        TotalAdvances: roundMoney(totalAdvances),
        TotalGeneralDeduction: roundMoney(totalDeductions),
        NetEntitlements: roundMoney(netEntitlements),
        TotalPayments: roundMoney(totalPayments),
        RemainingAmount: roundMoney(netEntitlements - totalPayments)
    };
}

function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}