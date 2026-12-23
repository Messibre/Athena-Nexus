import React, { useEffect, useId, useRef, useState } from "react";
import { Button, Notice, PageHeader } from "../ui";

// A work tool needs its first row on the first screen, so this header is lower.
export const SectionHeader = (props) => (
  <PageHeader className="!gap-4 !pb-6 !pt-6 lg:!pt-10" {...props} />
);

// Stays in view while you scroll, because the row you changed may be far down.
export const DoneNotice = ({ children, onClose }) => {
  const ref = useRef(null);

  useEffect(() => {
    // After a delete the button that had the focus is gone.
    if (children && document.activeElement === document.body) {
      ref.current.focus({ preventScroll: true });
    }
  }, [children]);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="sticky top-20 z-10 focus:outline-none"
    >
      {children && (
        <Notice tone="ok" title={children} onClose={onClose} className="mb-6" />
      )}
    </div>
  );
};

const STEP = 30;

// Draws long lists in steps, so a year of submissions does not slow the page.
export const RowList = ({ items, children, extra = 0, listRef, label }) => {
  const [limit, setLimit] = useState(STEP);
  const shown = limit + extra;
  const left = items.length - shown;

  return (
    <>
      <ul ref={listRef} aria-label={label} className="border-b border-line">
        {items.slice(0, shown).map(children)}
      </ul>
      {left > 0 && (
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => setLimit(limit + STEP)}
        >
          Show {Math.min(STEP, left)} more of {left}
        </Button>
      )}
    </>
  );
};

export const rowClass = "border-t border-line py-5";

// Lines up with the text above it when its row is pulled out by the same 12px.
export const RowButton = (props) => (
  <Button variant="quiet" className="!px-3" {...props} />
);

// Edit and Delete for one record. The name is read out, so the buttons differ.
export const RowActions = ({ name, onEdit, onDelete, children }) => (
  <div className="-mx-3 flex flex-wrap items-center lg:justify-end">
    {children}
    <RowButton onClick={onEdit}>
      Edit<span className="sr-only"> {name}</span>
    </RowButton>
    <RowButton onClick={onDelete}>
      Delete<span className="sr-only"> {name}</span>
    </RowButton>
  </div>
);

export const CheckField = ({ label, hint, checked, disabled, onChange }) => {
  const hintId = useId();

  return (
    <div className="flex items-start gap-3">
      <input
        type="checkbox"
        id={`${hintId}-box`}
        checked={checked}
        disabled={disabled}
        aria-describedby={hintId}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-6 w-6 shrink-0 accent-strong"
      />
      <div className="min-w-0">
        <label
          htmlFor={`${hintId}-box`}
          className="block font-normal text-strong"
        >
          {label}
        </label>
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      </div>
    </div>
  );
};
