import React from "react";
import { contacts } from "../content/site";

const ReviewNote = ({ note, className = "" }) => (
  <div className={`max-w-text ${className}`}>
    {note ? (
      <>
        <p className="font-normal text-strong">Note from the reviewer</p>
        <p className="whitespace-pre-line">{note}</p>
      </>
    ) : (
      <a href={contacts.emailHref} className="link">
        Ask us what to change
      </a>
    )}
  </div>
);

export default ReviewNote;
