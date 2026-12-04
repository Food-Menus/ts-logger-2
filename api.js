import { CONFIG } from "./config.js";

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
            throw new Error(result.message || "حدث خطأ في العملية");
        }

        return result.data ?? result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

export function createRecord(table, data) {
    return request({
        action: "create",
        table,
        data
    });
}

export function readRecords(table, filters = {}) {
    return request({
        action: "read",
        table,
        filters
    });
}

export function updateRecord(table, key, value, data) {
    return request({
        action: "update",
        table,
        key,
        value,
        data
    });
}

export function deleteRecord(table, key, value) {
    return request({
        action: "delete",
        table,
        key,
        value
    });
}
