export function calculateShift(data) {
    const checkIn = new Date(data.ActualCheckIn);
    const checkOut = new Date(data.ActualCheckOut);
    const plannedIn = new Date(data.PlannedCheckIn);

    const shiftHours = Number(data.ShiftHours);
    const hourlyRate = Number(data.HourlyRate);

    if (
        Number.isNaN(checkIn.getTime()) ||
        Number.isNaN(checkOut.getTime()) ||
        Number.isNaN(plannedIn.getTime())
    ) {
        throw new Error("تاريخ أو وقت الوردية غير صحيح");
    }

    if (checkOut <= checkIn) {
        throw new Error("وقت الانصراف يجب أن يكون بعد الحضور");
    }

    if (shiftHours <= 0 || shiftHours > 24 || hourlyRate <= 0) {
        throw new Error("عدد ساعات الوردية أو أجر الساعة غير صحيح");
    }

    const plannedOut = new Date(
        plannedIn.getTime() + shiftHours * 60 * 60000
    );

    const actualDurationMinutes = Math.round(
        (checkOut - checkIn) / 60000
    );

    const lateMinutes = Math.max(
        0,
        Math.round((checkIn - plannedIn) / 60000)
    );

    const earlyLeaveMinutes = Math.max(
        0,
        Math.round((plannedOut - checkOut) / 60000)
    );

    const shiftValue = shiftHours * hourlyRate;
    const minuteValue = hourlyRate / 60;

    const lateDeduction = lateMinutes * minuteValue * 2;
    const earlyLeaveDeduction = earlyLeaveMinutes * minuteValue * 2;

    const totalAmount = shiftValue -
        lateDeduction -
        earlyLeaveDeduction;

    return {
        PlannedCheckOut: plannedOut.toISOString(),
        ActualDurationMinutes: actualDurationMinutes,
        LateMinutes: lateMinutes,
        EarlyLeaveMinutes: earlyLeaveMinutes,
        ShiftValue: roundMoney(shiftValue),
        LateDeduction: roundMoney(lateDeduction),
        EarlyLeaveDeduction: roundMoney(earlyLeaveDeduction),
        TotalAmount: roundMoney(totalAmount)
    };
}

function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
}