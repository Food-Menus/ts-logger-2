import { calculateAdjustments } from "../Adjustments/financialCalculator.js";

export function calculatePayroll(employee, records) {
  const result = calculateAdjustments(records);

  const salary = Number(employee.Salary || 0);

  return {
    salary,
    additions: result.additions,
    deductions: result.deductions,
    netSalary: salary + result.total
  };
}

export function calculateGroupPayroll(employees, adjustments) {
  return employees.map(employee => {
    const records = adjustments.filter(
      record => String(record.EmployeeID) === String(employee.EmployeeID)
    );

    return {
      EmployeeID: employee.EmployeeID,
      EmployeeName: employee.EmployeeName,
      ...calculatePayroll(employee, records)
    };
  });
}