import React from "react";
import { Link } from "react-router-dom";

const AdminNav = ({ sections, current, waiting }) => (
  <nav
    aria-label="Admin sections"
    className="lg:sticky lg:top-[4.25rem] lg:w-56 lg:shrink-0 lg:self-start lg:pt-10"
  >
    <ul className="flex flex-wrap gap-x-6 border-b border-line py-2 lg:flex-col lg:border-0 lg:py-0">
      {sections.map(({ tab, label }) => {
        const active = tab === current;
        return (
          <li key={tab}>
            <Link
              to={`?tab=${tab}`}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-touch items-center gap-2 transition-colors hover:text-strong ${active ? "text-strong" : "text-ink"}`}
            >
              <span
                className={
                  active
                    ? "underline decoration-accent decoration-2 underline-offset-8"
                    : undefined
                }
              >
                {label}
              </span>
              {waiting[tab] > 0 && (
                <span className="text-sm text-muted">
                  {waiting[tab]}
                  <span className="sr-only"> waiting</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default AdminNav;
