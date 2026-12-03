import { api } from "../Shared/api.js";
import { dateInRange } from "../Shared/helpers.js";
import { calculateGroupPayroll } from "./payrollCalculator.js";

export async function getPayroll(from, to) {
  const [employees, adjustments] = await Promise.all([
    api.read("EMPLOYEES"),
    api.read("ADJUSTMENTS")
  ]);

  const periodRecords = adjustments.filter(record =>
    dateInRange(String(record.Date).slice(0, 10), from, to)
  );

  return calculateGroupPayroll(employees, periodRecords);
}