import { api } from "../Shared/api.js";
import {
  calculateAttendance,
  calculateAttendanceDeduction
} from "./attendanceLogic.js";

const SHEET = "ATTENDANCE";

export const attendance = {
  getAll: () => api.read(SHEET),

  add: data => api.create(SHEET, data),

  update: (id, data) => api.update(SHEET, id, data),

  delete: id => api.delete(SHEET, id),

  addManual: data => api.create(SHEET, data),

  async applyDeductions(records, shift) {
    const results = records.map(record => {
      const calculation = calculateAttendance(record, shift);

      return {
        ...record,
        LateMinutes: calculation.lateMinutes,
        EarlyMinutes: calculation.earlyMinutes,
        Deduction: calculateAttendanceDeduction(calculation, shift)
      };
    });

    return results;
  }
};