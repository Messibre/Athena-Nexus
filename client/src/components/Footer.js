import React from "react";
import { Link } from "react-router-dom";
import { contacts, siteName } from "../content/site";
import { summary } from "../content/story";
import { openFeedback } from "./FeedbackDialog";

const pages = [
  { to: "/challenges", label: "Challenges" },
  { to: "/milestones", label: "Milestones" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
];

const itemClass =
  "inline-flex min-h-touch items-center text-ink underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:text-strong hover:decoration-edge";

const Footer = () => (
  <footer className="border-t border-line bg-page">
    <div className="shell grid gap-8 py-10 lg:grid-cols-[auto_auto] lg:justify-between lg:gap-x-16 xl:grid-cols-[minmax(0,1fr)_auto_auto]">
      <div className="max-w-sm lg:col-span-2 lg:max-w-none xl:col-span-1 xl:max-w-sm">
        <Link to="/" className="inline-flex items-center gap-3">
          <img
            src="/logo-96.png"
            alt=""
            width="40"
            height="40"
            loading="lazy"
            className="h-10 w-10 rounded-sm"
          />
          <span className="text-lg font-normal text-strong">{siteName}</span>
        </Link>
        <p className="mt-3">{summary}</p>
      </div>

      <nav aria-label="Footer" className="self-start">
        <ul className="grid grid-cols-2 self-start gap-x-10 sm:grid-cols-3">
          {pages.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className={itemClass}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ul className="grid self-start gap-x-10 sm:grid-cols-2">
        <li>
          <a
            href={contacts.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className={itemClass}
          >
            Telegram group
          </a>
        </li>
        <li>
          <a
            href={contacts.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={itemClass}
          >
            LinkedIn
          </a>
        </li>
        <li>
          <a
            href={contacts.emailHref}
            className={`${itemClass} whitespace-nowrap`}
          >
            {contacts.email}
          </a>
        </li>
        <li>
          <button type="button" onClick={openFeedback} className={itemClass}>
            Send feedback
          </button>
        </li>
      </ul>
    </div>
  </footer>
);

export default Footer;
