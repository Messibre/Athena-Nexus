import React from "react";
import Dots from "./Dots";

const EmptyState = ({
  title,
  children,
  action,
  headingLevel: Heading = "h2",
  className = "",
}) => (
  <div className={`max-w-text py-10 ${className}`}>
    <Dots className="mb-5 text-edge" />
    <Heading className="text-xl font-light">{title}</Heading>
    {children && <div className="mt-2 text-ink">{children}</div>}
    {action && <div className="mt-6 flex flex-wrap gap-3">{action}</div>}
  </div>
);

export default EmptyState;
