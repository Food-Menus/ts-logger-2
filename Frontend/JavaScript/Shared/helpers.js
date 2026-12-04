export const $ = id => document.getElementById(id);

export function formData(form) {
  return Object.fromEntries(
    new FormData(form).entries()
  );
}

export function money(value) {
  return Number(value || 0).toFixed(2);
}

export function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

export function showMessage(target, message, type = "info") {
  const element =
    typeof target === "string" ? $(target) : target;

  if (!element) return;

  element.textContent = message;
  element.dataset.type = type;
}

export function toMinutes(time) {
  if (!time) return 0;

  const [hours, minutes] = String(time)
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
}

export function dateInRange(date, from, to) {
  return (!from || date >= from) &&
         (!to || date <= to);
}

export function makeId() {
  return crypto.randomUUID();
}
