import React from "react";

const statuses = {
  pending: { label: "Waiting for review", tone: "text-wait", mark: "half" },
  approved: { label: "Approved", tone: "text-ok", mark: "full" },
  rejected: { label: "Not approved", tone: "text-bad", mark: "empty" },
};

const marks = {
  full: "bg-current",
  half: "bg-[linear-gradient(90deg,currentColor_50%,transparent_50%)]",
  empty: "",
};

// The word carries the meaning. The dot and the colour only help the eye.
const StatusTag = ({ status, label, tone, mark, className = "" }) => {
  const known = statuses[status] || {
    label: status || "Unknown",
    tone: "text-muted",
    mark: "empty",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 text-sm font-normal ${tone || known.tone} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 shrink-0 rounded-full border border-current ${marks[mark || known.mark]}`}
      />
      {label || known.label}
    </span>
  );
};

export default StatusTag;
