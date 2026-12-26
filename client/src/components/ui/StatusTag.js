import React from "react";

const statuses = {
  pending: { label: "Waiting for review", tone: "text-wait" },
  approved: { label: "Approved", tone: "text-ok" },
  rejected: { label: "Not approved", tone: "text-bad" },
};

const StatusTag = ({ status, label, tone, className = "" }) => {
  const known = statuses[status] || {
    label: status || "Unknown",
    tone: "text-muted",
  };

  return (
    <span
      className={`inline-block text-sm font-normal ${tone || known.tone} ${className}`}
    >
      {label || known.label}
    </span>
  );
};

export default StatusTag;
