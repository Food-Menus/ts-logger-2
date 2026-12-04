export function generateId(prefix = "ID") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getElement(selector) {
    return document.querySelector(selector);
}

export function getElements(selector) {
    return [...document.querySelectorAll(selector)];
}

export function getValue(selector) {
    return getElement(selector)?.value?.trim() ?? "";
}

export function setValue(selector, value) {
    const element = getElement(selector);
    if (element) element.value = value ?? "";
}

export function formatDate(date) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(value);
}

export function formatTime(date) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    }).format(value);
}

export function formatMoney(value) {
    return new Intl.NumberFormat("ar-EG", {
        style: "currency",
        currency: "EGP"
    }).format(Number(value) || 0);
}

export function showMessage(message, type = "info") {
    alert(message);
    console[type === "error" ? "error" : "log"](message);
}

export function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

export function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
}

export function isValidDate(value) {
    return !Number.isNaN(new Date(value).getTime());
}
