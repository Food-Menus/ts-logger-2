export function validateEmployee(employee) {
    const errors = [];

    if (!employee.EmployeeID) {
        errors.push("رقم الموظف مطلوب");
    }

    if (!employee.EmployeeName) {
        errors.push("اسم الموظف مطلوب");
    }

    if (
        employee.HourlyRate === "" ||
        employee.HourlyRate === null ||
        !Number.isFinite(Number(employee.HourlyRate)) ||
        Number(employee.HourlyRate) <= 0
    ) {
        errors.push("أجر الساعة يجب أن يكون رقمًا أكبر من صفر");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}