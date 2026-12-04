import { CONFIG } from "../Shared/config.js";
import { readRecords } from "../Shared/api.js";
import { importCSVFile } from "./csvImporter.js";
import {
    processPendingAttendance,
    updateAttendanceReview
} from "./attendanceProcessor.js";
import { escapeHTML } from "../Shared/helpers.js";

let attendanceRecords = [];

export async function loadAttendance() {
    attendanceRecords = await readRecords(CONFIG.TABLES.ATTENDANCE);
    renderAttendance(attendanceRecords);
    return attendanceRecords;
}

export async function uploadAttendanceCSV(file) {
    const result = await importCSVFile(file);
    return result;
}

export async function processAttendance() {
    const result = await processPendingAttendance();
    await loadAttendance();
    return result;
}

export async function reviewAttendance(punchId, type, notes = "") {
    await updateAttendanceReview(punchId, type, notes);
    return loadAttendance();
}

export function filterAttendance(employeeId = "", date = "") {
    const filtered = attendanceRecords.filter(record => {
        const employeeMatch = !employeeId ||
            String(record.EmployeeID) === String(employeeId);

        const dateMatch = !date || record.AttendanceDate === date;

        return employeeMatch && dateMatch;
    });

    renderAttendance(filtered);
    return filtered;
}

function renderAttendance(records) {
    const container = document.querySelector("#attendanceTable");
    if (!container) return;

    container.innerHTML = records.map(record => `
        <tr>
            <td>${escapeHTML(record.EmployeeID)}</td>
            <td>${escapeHTML(record.EmployeeName)}</td>
            <td>${escapeHTML(record.AttendanceDate)}</td>
            <td>${escapeHTML(record.AttendanceTime)}</td>
            <td>${escapeHTML(record.SuggestedType)}</td>
            <td>${escapeHTML(record.AttendanceType)}</td>
            <td>${escapeHTML(record.ReviewStatus)}</td>
        </tr>
    `).join("");
}