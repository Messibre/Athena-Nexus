import React from "react";

const EmptyState = ({
  title,
  children,
  action,
  headingLevel: Heading = "h2",
  className = "",
}) => (
  <div className={`max-w-text py-6 ${className}`}>
    <Heading className="text-xl font-light">{title}</Heading>
    {children && <div className="mt-2 text-ink">{children}</div>}
    {action && <div className="mt-4 flex flex-wrap gap-3">{action}</div>}
  </div>
);

export default EmptyState;
