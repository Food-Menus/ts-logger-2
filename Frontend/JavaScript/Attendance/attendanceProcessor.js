import { CONFIG } from "../Shared/config.js";
import { readRecords, createRecord } from "../Shared/api.js";
import { getDayName } from "./attendanceCalculator.js";

function suggestAttendanceTypes(records) {
    const sorted = [...records].sort(
        (a, b) => new Date(a.Timestamp) - new Date(b.Timestamp)
    );

    const result = [];
    let session = [];

    function processSession() {
        if (!session.length) return;

        const first = session[0];
        const firstTime = new Date(first.Timestamp);

        result.push({
            ...first,
            SuggestedType: CONFIG.ATTENDANCE_TYPES.IN
        });

        const candidates = session.slice(1).filter(record => {
            const minutes =
                (new Date(record.Timestamp) - firstTime) / 60000;

            return minutes >= 240 && minutes <= 720;
        });

        const lastCandidate = candidates[candidates.length - 1];

        for (const record of session.slice(1)) {
            result.push({
                ...record,
                SuggestedType: record.RawID === lastCandidate?.RawID
                    ? CONFIG.ATTENDANCE_TYPES.OUT
                    : ""
            });
        }

        session = [];
    }

    for (const record of sorted) {
        if (!record.EmployeeID || !record.Timestamp) continue;

        const previous = session[session.length - 1];

        if (previous) {
            const gap =
                (new Date(record.Timestamp) - new Date(previous.Timestamp)) / 60000;

            if (gap > 720) processSession();
        }

        session.push(record);
    }

    processSession();

    return result;
}

export async function processPendingAttendance() {
    const [rawRecords, attendanceRecords] = await Promise.all([
        readRecords(CONFIG.TABLES.RAW_ATTENDANCE),
        readRecords(CONFIG.TABLES.ATTENDANCE)
    ]);

    const existingRawIds = new Set(
        attendanceRecords.map(record => String(record.RawID))
    );

    const unprocessed = rawRecords.filter(
        record => !existingRawIds.has(String(record.RawID))
    );

    const grouped = new Map();

    for (const record of unprocessed) {
        if (!grouped.has(record.EmployeeID)) {
            grouped.set(record.EmployeeID, []);
        }

        grouped.get(record.EmployeeID).push(record);
    }

    const suggestions = [];

    for (const records of grouped.values()) {
        suggestions.push(...suggestAttendanceTypes(records));
    }

    const employees = await readRecords(CONFIG.TABLES.EMPLOYEES);
    const employeeIds = new Set(
        employees.map(employee => String(employee.EmployeeID))
    );

    const prepared = suggestions
        .filter(record => employeeIds.has(String(record.EmployeeID)))
        .map(record => ({
            PunchID: crypto.randomUUID(),
            EmployeeID: record.EmployeeID,
            EmployeeName: record.EmployeeName,
            AttendanceDate: record.Timestamp.slice(0, 10),
            AttendanceTime: record.Timestamp,
            DayName: getDayName(record.Timestamp),
            AttendanceType: "",
            SuggestedType: record.SuggestedType,
            RawID: record.RawID,
            ShiftID: "",
            ReviewStatus: CONFIG.STATUS.PENDING,
            TimeSource: "CSV",
            Notes: "",
            CreatedAt: new Date().toISOString(),
            UpdatedAt: new Date().toISOString()
        }));

    for (const record of prepared) {
        await createRecord(CONFIG.TABLES.ATTENDANCE, record);
    }

    return {
        processed: prepared.length,
        skippedUnknownEmployees: suggestions.length -
            suggestions.filter(record =>
                employeeIds.has(String(record.EmployeeID))
            ).length
    };
}

export async function updateAttendanceReview(punchId, type, notes = "") {
    const allowed = Object.values(CONFIG.ATTENDANCE_TYPES);

    if (!allowed.includes(type)) {
        throw new Error("نوع البصمة غير صحيح");
    }

    const records = await readRecords(CONFIG.TABLES.ATTENDANCE);
    const record = records.find(item => item.PunchID === punchId);

    if (!record) throw new Error("سجل البصمة غير موجود");

    const nextStatus = type === CONFIG.ATTENDANCE_TYPES.IGNORED
        ? CONFIG.STATUS.REVIEWED
        : CONFIG.STATUS.APPROVED;

    const { updateRecord } = await import("../Shared/api.js");

    await updateRecord(
        CONFIG.TABLES.ATTENDANCE,
        "PunchID",
        punchId,
        {
            AttendanceType: type,
            ReviewStatus: nextStatus,
            Notes: notes,
            UpdatedAt: new Date().toISOString()
        }
    );
}