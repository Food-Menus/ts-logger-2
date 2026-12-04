import { CONFIG } from "../Shared/config.js";
import {
    createRecord,
    readRecords,
    updateRecord,
    deleteRecord
} from "../Shared/api.js";

import { validateEmployee } from "./employeeValidation.js";
import { searchEmployees } from "./employeeSearch.js";
import { escapeHTML, formatMoney } from "../Shared/helpers.js";

let employees = [];

export async function loadEmployees() {
    employees = await readRecords(CONFIG.TABLES.EMPLOYEES);
    renderEmployees(employees);
    return employees;
}

export async function addEmployee(employee) {
    const validation = validateEmployee(employee);

    if (!validation.valid) {
        throw new Error(validation.errors.join("\n"));
    }

    const exists = employees.some(item =>
        String(item.EmployeeID) === String(employee.EmployeeID)
    );

    if (exists) {
        throw new Error("رقم الموظف موجود بالفعل");
    }

    await createRecord(CONFIG.TABLES.EMPLOYEES, {
        EmployeeID: String(employee.EmployeeID).trim(),
        EmployeeName: String(employee.EmployeeName).trim(),
        HourlyRate: Number(employee.HourlyRate)
    });

    return loadEmployees();
}

export async function editEmployee(employeeId, updatedData) {
    const validation = validateEmployee(updatedData);

    if (!validation.valid) {
        throw new Error(validation.errors.join("\n"));
    }

    await updateRecord(
        CONFIG.TABLES.EMPLOYEES,
        "EmployeeID",
        employeeId,
        {
            EmployeeName: updatedData.EmployeeName,
            HourlyRate: Number(updatedData.HourlyRate)
        }
    );

    return loadEmployees();
}

export async function removeEmployee(employeeId) {
    const employeeHasShifts = await readRecords(CONFIG.TABLES.SHIFTS, {
        EmployeeID: employeeId
    });

    if (employeeHasShifts.length) {
        throw new Error("لا يمكن حذف موظف لديه سجلات ورديات. قم بإيقافه بدلًا من حذفه.");
    }

    await deleteRecord(
        CONFIG.TABLES.EMPLOYEES,
        "EmployeeID",
        employeeId
    );

    return loadEmployees();
}

export function filterEmployees(query) {
    const result = searchEmployees(employees, query);
    renderEmployees(result);
    return result;
}

function renderEmployees(data) {
    const container = document.querySelector("#employeesTable");
    if (!container) return;

    container.innerHTML = data.map(employee => `
        <tr>
            <td>${escapeHTML(employee.EmployeeID)}</td>
            <td>${escapeHTML(employee.EmployeeName)}</td>
            <td>${formatMoney(employee.HourlyRate)}</td>
        </tr>
    `).join("");
}