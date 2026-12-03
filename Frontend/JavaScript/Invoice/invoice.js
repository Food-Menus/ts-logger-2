import { api } from "../Shared/api.js";
import { calculateInvoice } from "./invoiceCalculator.js";

export async function getInvoice(employeeId) {
  const [employees, adjustments, payments] = await Promise.all([
    api.read("EMPLOYEES", { EmployeeID: employeeId }),
    api.read("ADJUSTMENTS", { EmployeeID: employeeId }),
    api.read("PAYMENTS", { EmployeeID: employeeId })
  ]);

  if (!employees.length) {
    throw new Error("Employee not found");
  }

  return calculateInvoice(
    employees[0],
    adjustments,
    payments
  );
}