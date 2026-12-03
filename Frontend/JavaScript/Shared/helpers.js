export const $ = id => document.getElementById(id);

export function formData(form) {
  return Object.fromEntries(new FormData(form));
}

export function money(value) {
  return Number(value || 0).toFixed(2);
}

export function minutesBetween(start, end) {
  if (!start || !end) return 0;

  const toMinutes = time => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  let difference = toMinutes(end) - toMinutes(start);

  if (difference < 0) difference += 1440;

  return difference;
}

export function dateInRange(date, from, to) {
  return date >= from && date <= to;
}