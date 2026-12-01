export function formatDisplayDate(dateString, fallback = "") {
  if (!dateString) return fallback;

  const [year, month, day] = dateString.split("-");

  return `${day}.${month}.${year}`;
}

export function formatDisplayTime(timeString) {
  return timeString ? timeString.slice(0, 5) : "";
}

export function formatDateForDB(date) {
  if (!date) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatPickerTime(date) {
  if (!date) return null;

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function formatTimeForDB(date) {
  const time = formatPickerTime(date);

  return time ? `${time}:00` : null;
}

export function parseDate(dateString) {
  if (!dateString) return new Date();

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day);
}

export function parseTime(timeString) {
  if (!timeString) return null;

  const [hours, minutes] = timeString.split(":").map(Number);

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date;
}
