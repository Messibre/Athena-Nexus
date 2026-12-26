import React from "react";

const PageHeader = ({ title, children, actions, className = "" }) => (
  <header
    className={`flex flex-col gap-4 pb-6 pt-8 sm:pt-10 md:flex-row md:items-center md:justify-between ${className}`}
  >
    <div className="min-w-0 max-w-text">
      <h1 className="text-3xl font-light">{title}</h1>
      {children && <div className="mt-2">{children}</div>}
    </div>
    {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
  </header>
);

export default PageHeader;
