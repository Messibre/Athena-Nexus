import React from "react";

// Space is kept while content loads, so the page does not jump.
const Loading = ({ label = "Loading", className = "min-h-[40vh]" }) => (
  <div
    role="status"
    className={`flex items-center justify-center gap-3 text-muted ${className}`}
  >
    <span aria-hidden="true" className="inline-flex gap-1.5">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="h-2.5 w-2.5 animate-pulse rounded-full bg-current"
          style={{ animationDelay: `${index * 200}ms` }}
        />
      ))}
    </span>
    <span>{label}</span>
  </div>
);

export default Loading;
