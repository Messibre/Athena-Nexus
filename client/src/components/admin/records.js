// Old accounts, weeks and submissions can miss any field, so every helper accepts that.

export const idOf = (ref) => ref?._id || ref || "";

export const plural = (count, one, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

export const weekName = (week) => {
  if (!week?.week_number) return "Week no longer exists";
  const number = `Week ${week.week_number}`;
  return week.title ? `${number}: ${week.title}` : number;
};

export const teamName = (user) =>
  user?.displayName || user?.username || "Team no longer exists";

export const levelName = (level) =>
  level?.title
    ? `Level ${level.levelNumber}: ${level.title}`
    : "Level no longer exists";

export const timeOf = (value) => new Date(value || 0).getTime() || 0;

export const matches = (search, ...texts) => {
  const words = search.trim().toLowerCase().split(/\s+/);
  const text = texts.filter(Boolean).join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
};

// Server messages often have no full stop, and more text can follow them.
export const errorText = (error) => {
  const text = typeof error === "string" ? error : "Something went wrong";
  return /[.!?]$/.test(text) ? text : `${text}.`;
};

// Lists are edited as text with one item per line. Text nobody touched gives
// back the stored list itself, so saving another field never changes it.
const listOf = (value) =>
  Array.isArray(value) ? value : [value].filter(Boolean);

export const toLines = (list) => listOf(list).join("\n");

export const fromLines = (text, stored) =>
  text === toLines(stored)
    ? listOf(stored)
    : text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

// Date fields work in the local time of this device, the server stores moments.
// A date nobody touched is sent back exactly as it was stored.
export const toDateField = (value) => {
  const date = new Date(value || NaN);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

export const fromDateField = (text, stored) => {
  if (text === toDateField(stored)) return stored || null;
  return text ? new Date(text).toISOString() : null;
};
