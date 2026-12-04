export function searchEmployees(employees, query) {
    const value = String(query ?? "").trim().toLowerCase();

    if (!value) return employees;

    return employees.filter(employee =>
        String(employee.EmployeeID).toLowerCase().includes(value) ||
        String(employee.EmployeeName).toLowerCase().includes(value)
    );
}

export function getEmployeeById(employees, employeeId) {
    return employees.find(employee =>
        String(employee.EmployeeID) === String(employeeId)
    ) ?? null;
}