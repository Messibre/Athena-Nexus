import React from "react";

// A heading beside its text. On a phone the text sits under the heading.
const TextSection = ({ title, children }) => (
  <section className="grid gap-4 border-t border-line py-10 lg:grid-cols-[17rem_1fr] lg:gap-12 lg:py-14">
    <h2 className="text-xl font-light">{title}</h2>
    <div className="min-w-0 max-w-text space-y-4">{children}</div>
  </section>
);

export default TextSection;
