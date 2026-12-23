import React from "react";
import { Link } from "react-router-dom";
import { contacts, motto, siteName } from "../content/site";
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
    <div className="shell-wide grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_auto] md:gap-8 md:py-16">
      <div className="max-w-sm">
        <Link to="/" className="inline-flex items-center gap-3">
          <img
            src="/logo-96.png"
            alt=""
            width="48"
            height="48"
            loading="lazy"
            className="h-12 w-12 rounded-sm"
          />
          <span className="text-lg font-normal text-strong">{siteName}</span>
        </Link>
        <p className="mt-4">{summary}</p>
        <p className="mt-4 text-muted">{motto}.</p>
      </div>

      <nav aria-label="Footer">
        <ul className="grid grid-cols-2 gap-x-6">
          {pages.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className={itemClass}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ul>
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
          <a href={contacts.emailHref} className={`${itemClass} whitespace-nowrap`}>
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
