export function calculateAdjustments(adjustments) {
    return adjustments.reduce((totals, adjustment) => {
        const amount = Number(adjustment.Amount) || 0;

        switch (adjustment.Type) {
            case "BONUS":
                totals.Incentives += amount;
                break;

            case "DEDUCTION":
                totals.GeneralDeduction += amount;
                break;

            case "ADVANCE":
                totals.Advances += amount;
                break;
        }

        return totals;
    }, {
        Incentives: 0,
        GeneralDeduction: 0,
        Advances: 0
    });
}

export function calculateShiftTotal(shift, adjustments) {
    const totals = calculateAdjustments(adjustments);

    const incentives = Number(shift.BaseIncentives || 0) +
        totals.Incentives;

    const advances = Number(shift.BaseAdvances || 0) +
        totals.Advances;

    const generalDeduction =
        Number(shift.BaseGeneralDeduction || 0) +
        totals.GeneralDeduction;

    const totalAmount =
        Number(shift.ShiftValue || 0) +
        Number(shift.AdditionalAmount || 0) +
        incentives -
        Number(shift.LateDeduction || 0) -
        Number(shift.EarlyLeaveDeduction || 0) -
        advances -
        generalDeduction;

    return {
        Incentives: roundMoney(incentives),
        Advances: roundMoney(advances),
        GeneralDeduction: roundMoney(generalDeduction),
        TotalAmount: roundMoney(totalAmount)
    };
}

function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}