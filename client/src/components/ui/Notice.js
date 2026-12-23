import React from "react";
import { X } from "lucide-react";

const tones = {
  info: "border-edge",
  ok: "border-ok",
  wait: "border-wait",
  bad: "border-bad",
};

const titleTones = {
  info: "text-strong",
  ok: "text-ok",
  wait: "text-wait",
  bad: "text-bad",
};

const Notice = ({
  tone = "info",
  title,
  children,
  action,
  onClose,
  className = "",
}) => (
  <div
    role={tone === "bad" ? "alert" : "status"}
    className={`flex items-start gap-3 rounded border bg-raised px-4 py-3 ${tones[tone]} ${className}`}
  >
    <div className="min-w-0 flex-1 text-base">
      {title && (
        <p className={`font-normal ${titleTones[tone]}`}>{title}</p>
      )}
      {children && <div className="text-ink">{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
    {onClose && (
      <button
        type="button"
        onClick={onClose}
        aria-label="Close message"
        className="-my-1.5 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded text-muted transition-colors hover:text-strong"
      >
        <X size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
    )}
  </div>
);

export default Notice;
