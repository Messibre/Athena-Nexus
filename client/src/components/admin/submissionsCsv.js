// Spreadsheets run a cell that starts with one of these as a formula. Teams
// type the text in these cells, so a leading quote mark keeps it plain text.
const FORMULA_START = /^[=+\-@\t\r\n]/;

const cell = (value) => {
  const text = String(value ?? "");
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

const isoDate = (value) => {
  const date = new Date(value || NaN);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
};

const columns = [
  ["Week", (sub) => sub.week_id?.week_number || "N/A"],
  [
    "Group Name",
    (sub) => sub.user_id?.displayName || sub.user_id?.username || "N/A",
  ],
  ["GitHub Repo", (sub) => sub.github_repo_url],
  ["Live Demo", (sub) => sub.github_live_demo_url],
  ["Status", (sub) => sub.status],
  ["Description", (sub) => sub.description],
  ["Submitted At", (sub) => isoDate(sub.created_at)],
];

export const submissionsCsv = (submissions) =>
  [
    columns.map(([name]) => name).join(","),
    ...submissions.map((sub) =>
      columns.map(([, read]) => cell(read(sub))).join(","),
    ),
  ].join("\n");

export const downloadCsv = (fileName, text) => {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
