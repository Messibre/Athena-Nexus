import React from "react";

// Filled dots are done, outlined dots are still open. Used for teams and progress.
const Dots = ({ filled = 0, total = 3, label, size = 12, className = "" }) => {
  const count = Math.max(total, 0);

  return (
    <span
      className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          style={{ width: size, height: size }}
          className={`rounded-full border border-current ${index < filled ? "bg-current" : ""}`}
        />
      ))}
    </span>
  );
};

export default Dots;
