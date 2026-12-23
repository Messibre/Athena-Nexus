import React from "react";
import { contacts } from "../../content/site";

const ReviewNote = ({ note, className = "" }) => (
  <div className={`max-w-text border-l border-edge pl-4 ${className}`}>
    {note ? (
      <>
        <p className="text-sm text-muted">The reviewer wrote</p>
        <p className="mt-1 whitespace-pre-line text-strong">{note}</p>
      </>
    ) : (
      <p>
        The reviewer did not leave a note.{" "}
        <a href={contacts.emailHref} className="link">
          Ask us
        </a>{" "}
        what to change.
      </p>
    )}
  </div>
);

export default ReviewNote;
