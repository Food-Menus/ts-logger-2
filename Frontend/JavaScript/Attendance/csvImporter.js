
import { CONFIG } from "../Shared/config.js";
import { createRecord } from "../Shared/api.js";

// قراءة سطر CSV مع دعم علامات الاقتباس
function parseCSVLine(line) {
    const result = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"' && line[i + 1] === '"' && insideQuotes) {
            value += '"';
            i++;
        } else if (char === '"') {
            insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
            result.push(value.trim());
            value = "";
        } else {
            value += char;
        }
    }

    result.push(value.trim());

    return result;
}

// تحويل محتوى CSV إلى سجلات
export function parseCSV(text) {
    const lines = text
        .replace(/^\uFEFF/, "")
        .split(/\r?\n/)
        .filter(line => line.trim());

    if (lines.length < 2) {
        throw new Error("ملف CSV لا يحتوي على سجلات");
    }

    const headers = parseCSVLine(lines[0]);

    return lines.slice(1).map(line => {
        const values = parseCSVLine(line);

        return Object.fromEntries(
            headers.map((header, index) => [
                header,
                values[index] ?? ""
            ])
        );
    });
}

// تجهيز سجل البصمة الخام
function normalizeRawRecord(row) {
    const employeeId = row["رقم الموظف"] ?? row.EmployeeID ?? "";
    const employeeName = row["اسم الموظف"] ?? row.EmployeeName ?? "";
    const date = row["التاريخ"] ?? row.Date ?? "";
    const time = row["توقيت البصمة"] ?? row.Time ?? "";
    const movement = row["نوع الحركة"] ?? row.MovementType ?? "";
    const deviceId = row["IP الجهاز"] ?? row.DeviceID ?? "";

    if (!employeeId || !date || !time) {
        throw new Error(
            "يوجد سجل لا يحتوي على رقم موظف أو تاريخ أو وقت"
        );
    }

    const timestamp = new Date(`${date}T${time}`);

    if (Number.isNaN(timestamp.getTime())) {
        throw new Error(
            `تاريخ أو وقت غير صحيح للموظف ${employeeId}`
        );
    }

    return {
        RawID: crypto.randomUUID(),
        EmployeeID: String(employeeId).trim(),
        EmployeeName: String(employeeName).trim(),
        Timestamp: timestamp.toISOString(),
        MovementType: String(movement).trim(),
        DeviceID: String(deviceId).trim(),
        ImportedAt: new Date().toISOString()
    };
}

// استيراد جميع البصمات في طلب واحد
export async function importCSVFile(file) {
    if (!file || !file.name.toLowerCase().endsWith(".csv")) {
        throw new Error("اختر ملف CSV صحيح");
    }

    const text = await file.text();
    const rows = parseCSV(text);

    if (!rows.length) {
        throw new Error("ملف CSV لا يحتوي على سجلات");
    }

    const records = rows.map(normalizeRawRecord);

    const result = await createRecord(
        CONFIG.TABLES.RAW_ATTENDANCE,
        records
    );

    return {
        total: records.length,
        imported: result.inserted,
        skippedDuplicates: result.skippedDuplicates,
        records
    };
}
