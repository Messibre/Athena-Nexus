import React from "react";

const ReviewerNotes = ({ children, className = "" }) =>
  children ? (
    <div className={`border-l border-edge pl-4 ${className}`}>
      <p className="font-normal text-strong">The reviewer wrote</p>
      <p className="whitespace-pre-line">{children}</p>
    </div>
  ) : null;

export default ReviewerNotes;
