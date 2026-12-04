import { calculateAdjustments } from "../Adjustments/financialCalculator.js";

export function calculateInvoice(employee, records, payments = []) {
  const result = calculateAdjustments(records);

  const salary = Number(employee.Salary || 0);

  const total = salary + result.total;

  const paid = payments.reduce(
    (sum, payment) => sum + Number(payment.Amount || 0),
    0
  );

  return {
    salary,
    additions: result.additions,
    deductions: result.deductions,
    total,
    paid,
    remaining: total - paid
  };
}