import React from "react";

// People type links by hand, so "https://" may be missing, or it is no link at all.
const toWebLink = (value) => {
  const text = String(value || "").trim();
  const address = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const { protocol, hostname } = new URL(address);
    const isWeb = protocol === "https:" || protocol === "http:";
    return isWeb && hostname.includes(".") ? address : null;
  } catch {
    return null;
  }
};

export const readableLink = (value) =>
  String(value || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/$/, "");

// "about" is read by screen readers only. It tells links with the same text apart.
const OutLink = ({ href, about, className = "", children }) => {
  const address = toWebLink(href);
  if (!address) return <span className={className}>{readableLink(href)}</span>;

  return (
    <a
      href={address}
      target="_blank"
      rel="noopener noreferrer"
      className={`link ${className}`}
    >
      {children || readableLink(href)}
      <span className="sr-only">
        {about && ` ${about}`} (opens in a new tab)
      </span>
    </a>
  );
};

export default OutLink;
