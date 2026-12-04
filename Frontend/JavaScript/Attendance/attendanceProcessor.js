
import { CONFIG } from "../Shared/config.js";
import {
    readRecords,
    createRecord,
    updateRecord
} from "../Shared/api.js";

import { getDayName } from "./attendanceCalculator.js";

function reportProgress(onProgress, message, percent) {
    if (typeof onProgress === "function") {
        onProgress({
            message,
            percent: Math.min(100, Math.max(0, percent))
        });
    }
}

function suggestAttendanceTypes(records) {
    const sorted = [...records].sort(
        (a, b) =>
            new Date(a.Timestamp) - new Date(b.Timestamp)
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
                SuggestedType:
                    record.RawID === lastCandidate?.RawID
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
                (new Date(record.Timestamp) -
                    new Date(previous.Timestamp)) / 60000;

            if (gap > 720) {
                processSession();
            }
        }

        session.push(record);
    }

    processSession();

    return result;
}

// تجهيز سجلات الحضور الجديدة
export async function processPendingAttendance(onProgress) {

    reportProgress(
        onProgress,
        "المرحلة 1 من 5: جاري قراءة البصمات الأصلية...",
        5
    );

    const rawRecords = await readRecords(
        CONFIG.TABLES.RAW_ATTENDANCE
    );

    reportProgress(
        onProgress,
        "المرحلة 2 من 5: جاري قراءة سجلات الحضور السابقة...",
        15
    );

    const attendanceRecords = await readRecords(
        CONFIG.TABLES.ATTENDANCE
    );

    const existingRawIds = new Set(
        attendanceRecords.map(record =>
            String(record.RawID)
        )
    );

    const unprocessed = rawRecords.filter(record =>
        !existingRawIds.has(String(record.RawID))
    );

    if (!unprocessed.length) {
        reportProgress(
            onProgress,
            "لا توجد بصمات جديدة تحتاج إلى معالجة.",
            100
        );

        return {
            processed: 0,
            skippedUnknownEmployees: 0
        };
    }

    reportProgress(
        onProgress,
        "المرحلة 3 من 5: جاري التحقق من بيانات الموظفين...",
        25
    );

    const employees = await readRecords(
        CONFIG.TABLES.EMPLOYEES
    );

    const employeeIds = new Set(
        employees.map(employee =>
            String(employee.EmployeeID)
        )
    );

    const grouped = new Map();

    for (const record of unprocessed) {
        const employeeId = String(record.EmployeeID);

        if (!grouped.has(employeeId)) {
            grouped.set(employeeId, []);
        }

        grouped.get(employeeId).push(record);
    }

    reportProgress(
        onProgress,
        "المرحلة 4 من 5: جاري تجهيز سجلات المراجعة...",
        35
    );

    const suggestions = [];

    for (const records of grouped.values()) {
        suggestions.push(
            ...suggestAttendanceTypes(records)
        );
    }

    const validSuggestions = suggestions.filter(record =>
        employeeIds.has(String(record.EmployeeID))
    );

    const skippedUnknownEmployees =
        suggestions.length - validSuggestions.length;

    const now = new Date().toISOString();

    const prepared = validSuggestions.map(record => ({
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
        CreatedAt: now,
        UpdatedAt: now
    }));

    if (!prepared.length) {
        reportProgress(
            onProgress,
            "لا توجد سجلات صالحة للمعالجة. تحقق من أرقام الموظفين.",
            100
        );

        return {
            processed: 0,
            skippedUnknownEmployees
        };
    }

    // حفظ السجلات في دفعات
    const batchSize = 200;
    let saved = 0;

    reportProgress(
        onProgress,
        `المرحلة 5 من 5: جاري حفظ ${prepared.length} سجل...`,
        45
    );

    for (
        let index = 0;
        index < prepared.length;
        index += batchSize
    ) {
        const batch = prepared.slice(
            index,
            index + batchSize
        );

        await createRecord(
            CONFIG.TABLES.ATTENDANCE,
            batch
        );

        saved += batch.length;

        const percent =
            45 + Math.floor(
                (saved / prepared.length) * 50
            );

        reportProgress(
            onProgress,
            `جاري حفظ سجلات المراجعة: ${saved} من ${prepared.length}`,
            percent
        );
    }

    reportProgress(
        onProgress,
        "اكتملت معالجة البصمات وحفظ سجلات المراجعة بنجاح.",
        100
    );

    return {
        processed: saved,
        skippedUnknownEmployees
    };
}

// تحديث مراجعة بصمة
export async function updateAttendanceReview(
    punchId,
    type,
    notes = ""
) {
    const allowed = Object.values(
        CONFIG.ATTENDANCE_TYPES
    );

    if (!allowed.includes(type)) {
        throw new Error("نوع البصمة غير صحيح");
    }

    const records = await readRecords(
        CONFIG.TABLES.ATTENDANCE
    );

    const record = records.find(
        item => String(item.PunchID) === String(punchId)
    );

    if (!record) {
        throw new Error("سجل البصمة غير موجود");
    }

    const nextStatus =
        type === CONFIG.ATTENDANCE_TYPES.IGNORED
            ? CONFIG.STATUS.REVIEWED
            : CONFIG.STATUS.APPROVED;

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
