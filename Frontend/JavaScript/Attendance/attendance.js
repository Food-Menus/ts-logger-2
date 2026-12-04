import { CONFIG } from "../Shared/config.js";
import { readRecords } from "../Shared/api.js";
import { importCSVFile } from "./csvImporter.js";
import {
    processPendingAttendance,
    updateAttendanceReview
} from "./attendanceProcessor.js";
import { escapeHTML } from "../Shared/helpers.js";

let rawAttendanceRecords = [];
let attendanceRecords = [];

function safeValue(value) {
    return escapeHTML(String(value ?? ""));
}

function formatTimestamp(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString("ar-EG", {
        timeZone: CONFIG.TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

// قراءة وعرض البصمات الأصلية
export async function loadRawAttendance() {
    rawAttendanceRecords = await readRecords(
        CONFIG.TABLES.RAW_ATTENDANCE
    );

    rawAttendanceRecords.sort((a, b) => {
        return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    renderRawAttendance(rawAttendanceRecords);

    return rawAttendanceRecords;
}

// قراءة وعرض سجلات المراجعة
export async function loadAttendance() {
    attendanceRecords = await readRecords(
        CONFIG.TABLES.ATTENDANCE
    );

    attendanceRecords.sort((a, b) => {
        return new Date(b.AttendanceTime) -
            new Date(a.AttendanceTime);
    });

    renderAttendance(attendanceRecords);

    return attendanceRecords;
}

// استيراد ملف CSV
export async function uploadAttendanceCSV(file) {
    return await importCSVFile(file);
}

// معالجة البصمات الجديدة
export async function processAttendance() {
    const result = await processPendingAttendance();

    await loadAttendance();

    return result;
}

// مراجعة بصمة
export async function reviewAttendance(
    punchId,
    type,
    notes = ""
) {
    await updateAttendanceReview(punchId, type, notes);

    return loadAttendance();
}

// البحث في سجلات المراجعة
export function filterAttendance(employeeId = "", date = "") {
    const filtered = attendanceRecords.filter(record => {
        const employeeMatch =
            !employeeId ||
            String(record.EmployeeID) === String(employeeId);

        const dateMatch =
            !date ||
            record.AttendanceDate === date;

        return employeeMatch && dateMatch;
    });

    renderAttendance(filtered);

    return filtered;
}

// عرض البصمات الأصلية
function renderRawAttendance(records) {
    const container = document.querySelector(
        "#rawAttendanceTable"
    );

    if (!container) return;

    if (!records.length) {
        container.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    لا توجد بصمات مستوردة
                </td>
            </tr>
        `;
        return;
    }

    container.innerHTML = records.map(record => `
        <tr>
            <td>${safeValue(record.EmployeeID)}</td>
            <td>${safeValue(record.EmployeeName)}</td>
            <td>${safeValue(formatTimestamp(record.Timestamp))}</td>
            <td>${safeValue(record.MovementType)}</td>
            <td>${safeValue(record.DeviceID)}</td>
            <td>${safeValue(formatTimestamp(record.ImportedAt))}</td>
        </tr>
    `).join("");
}

// عرض سجلات المراجعة
function renderAttendance(records) {
    const container = document.querySelector(
        "#attendanceTable"
    );

    if (!container) return;

    if (!records.length) {
        container.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    لا توجد سجلات للمراجعة
                </td>
            </tr>
        `;
        return;
    }

    container.innerHTML = records.map(record => `
        <tr>
            <td>${safeValue(record.EmployeeID)}</td>
            <td>${safeValue(record.EmployeeName)}</td>
            <td>${safeValue(record.AttendanceDate)}</td>
            <td>${safeValue(formatTimestamp(record.AttendanceTime))}</td>
            <td>${safeValue(record.SuggestedType)}</td>
            <td>${safeValue(record.AttendanceType)}</td>
            <td>${safeValue(record.ReviewStatus)}</td>
        </tr>
    `).join("");
}
