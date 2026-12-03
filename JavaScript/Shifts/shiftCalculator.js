import { minutesBetween } from "../Shared/helpers.js";

export function calculateShift(attendance, shift) {
  const toMinutes = time => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  return {
    workedMinutes: minutesBetween(
      attendance.CheckIn,
      attendance.CheckOut
    ),

    lateMinutes: Math.max(
      0,
      toMinutes(attendance.CheckIn) -
      toMinutes(shift.StartTime) -
      Number(shift.GraceMinutes || 0)
    ),

    earlyMinutes: Math.max(
      0,
      toMinutes(shift.EndTime) -
      toMinutes(attendance.CheckOut)
    )
  };
}