import React from "react";

// A row of words to pick from. The picked one is underlined, like in the menu.
const Choices = ({ label, options, value, onChange, className = "" }) => (
  <div
    role="group"
    aria-label={label}
    className={`flex flex-wrap gap-x-8 ${className}`}
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`min-h-touch min-w-0 text-left text-xl transition-colors hover:text-strong ${
          option.value === value
            ? "text-strong underline decoration-accent decoration-2 underline-offset-8"
            : "text-muted"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default Choices;
