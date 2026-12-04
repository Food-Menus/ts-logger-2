function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function calculateAttendance(attendance, shift) {
  const lateMinutes = Math.max(
    0,
    toMinutes(attendance.CheckIn) -
    toMinutes(shift.StartTime) -
    Number(shift.GraceMinutes || 0)
  );

  const earlyMinutes = Math.max(
    0,
    toMinutes(shift.EndTime) -
    toMinutes(attendance.CheckOut)
  );

  return {
    lateMinutes,
    earlyMinutes,
    totalMinutes: lateMinutes + earlyMinutes
  };
}

export function calculateAttendanceDeduction(result, shift) {
  return (
    result.lateMinutes * Number(shift.LateRatePerMinute || 0) +
    result.earlyMinutes * Number(shift.EarlyRatePerMinute || 0)
  );
}