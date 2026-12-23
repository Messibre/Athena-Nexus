const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

// Weeks saved long ago may have no deadline, so every helper accepts a missing date.
export const formatDate = (value) =>
  toDate(value)?.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }) || "";

export const formatDateTime = (value) =>
  toDate(value)?.toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }) || "";

export const isPast = (value) => {
  const date = toDate(value);
  return Boolean(date) && date.getTime() < Date.now();
};

const count = (number, unit) => `${number} ${unit}${number === 1 ? "" : "s"}`;

export const timeLeft = (deadline) => {
  const date = toDate(deadline);
  if (!date) return "No deadline";

  const minutes = Math.floor((date.getTime() - Date.now()) / 60000);
  if (minutes < 0) return "Closed";
  if (minutes < 60) return `${count(Math.max(minutes, 1), "minute")} left`;

  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${count(hours, "hour")} left`;
  return `${count(Math.floor(hours / 24), "day")} left`;
};
