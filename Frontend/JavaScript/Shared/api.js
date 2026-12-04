
import { CONFIG } from "./config.js";

// إرسال الطلب إلى Google Apps Script
async function request(payload) {
    try {
        const response = await fetch(CONFIG.API_URL, {
            method: "POST",
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(
                result.error || result.message || "حدث خطأ في العملية"
            );
        }

        return result.data ?? result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

// إضافة سجل
export function createRecord(table, data) {
    return request({
        action: "create",
        sheet: table,
        data
    });
}

// قراءة السجلات
export function readRecords(table, filters = {}) {
    return request({
        action: "read",
        sheet: table,
        filters
    });
}

// تعديل سجل
export function updateRecord(table, key, value, data) {
    return request({
        action: "update",
        sheet: table,
        id: value,
        data
    });
}

// حذف سجل
export function deleteRecord(table, key, value) {
    return request({
        action: "delete",
        sheet: table,
        id: value
    });
}
