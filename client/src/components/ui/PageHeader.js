import React from "react";

const PageHeader = ({ title, children, actions, className = "" }) => (
  <header
    className={`flex flex-col gap-6 pb-10 pt-10 sm:pt-16 md:flex-row md:items-end md:justify-between ${className}`}
  >
    <div className="min-w-0 max-w-text">
      <h1 className="text-3xl font-extralight">{title}</h1>
      {children && <div className="mt-3 text-lg text-ink">{children}</div>}
    </div>
    {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
  </header>
);

export default PageHeader;
