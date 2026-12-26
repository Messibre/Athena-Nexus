import React, { forwardRef, useId } from "react";

// A labelled input, textarea or select. The hint and the error sit next to the
// field and are linked to it, so screen readers say them too.
const Field = forwardRef(function Field(
  {
    label,
    as: Control = "input",
    hint,
    error,
    optional = false,
    hideLabel = false,
    className = "",
    controlClassName = "",
    id,
    children,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy = [hint && hintId, error && errorId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <label
        htmlFor={controlId}
        className={
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-base font-normal text-strong"
        }
      >
        {label}
        {optional && <span className="font-light text-muted"> (optional)</span>}
      </label>
      <Control
        ref={ref}
        id={controlId}
        className={`control ${Control === "textarea" ? "min-h-[7rem] resize-y" : "h-12"} ${controlClassName}`}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
        {...props}
      >
        {children}
      </Control>
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
});

export default Field;
