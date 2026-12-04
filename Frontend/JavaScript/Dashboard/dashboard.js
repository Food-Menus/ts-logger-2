import { CONFIG } from "../Shared/config.js";
import { readRecords } from "../Shared/api.js";

async function getDashboardData() {
    const [
        employees,
        attendance,
        shifts,
        payments
    ] = await Promise.all([
        readRecords(CONFIG.TABLES.EMPLOYEES),
        readRecords(CONFIG.TABLES.ATTENDANCE),
        readRecords(CONFIG.TABLES.SHIFTS),
        readRecords(CONFIG.TABLES.PAYMENTS)
    ]);

    return {
        employees,
        attendance,
        shifts,
        payments
    };
}

function renderDashboard(data) {
    const elements = {
        employees: document.querySelector("#totalEmployees"),
        attendance: document.querySelector("#totalAttendance"),
        shifts: document.querySelector("#totalShifts"),
        payments: document.querySelector("#totalPayments")
    };

    if (elements.employees) elements.employees.textContent = data.employees.length;
    if (elements.attendance) elements.attendance.textContent = data.attendance.length;
    if (elements.shifts) elements.shifts.textContent = data.shifts.length;
    if (elements.payments) elements.payments.textContent = data.payments.length;
}

export async function initializeDashboard() {
    try {
        const data = await getDashboardData();
        renderDashboard(data);
    } catch (error) {
        console.error(error);
    }
}