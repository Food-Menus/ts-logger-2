import { CONFIG } from "./config.js";

async function request(action, sheet, data = {}) {
  try {
    const response = await fetch(CONFIG.API_URL, {
      method: "POST",
      body: JSON.stringify({
        action,
        sheet,
        ...data
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    if (!result.success) {
      throw new Error(result.error || "API request failed");
    }

    return result.data;

  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

export const api = {
  create: (sheet, records) =>
    request("create", sheet, { records }),

  read: (sheet, filters = {}) =>
    request("read", sheet, { filters }),

  update: (sheet, id, data) =>
    request("update", sheet, { id, data }),

  delete: (sheet, id) =>
    request("delete", sheet, { id })
};
