import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui";

const STORAGE_KEY = "athena_seen_welcome_v2";

const steps = [
  { to: "/challenges", link: "Read this week's challenge", then: "and check the deadline." },
  { to: "/gallery", link: "Look at the gallery", then: "to see what other teams built." },
  { to: "/submit", link: "Submit your project", then: "when it is ready. We review it." },
  { to: "/milestones", link: "Try the milestones", then: "to learn one topic step by step." },
];

export const shouldShowWelcome = () => {
  try {
    return !localStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
};

// Sits in the dashboard of a new team. It never covers the page.
const WelcomeGuide = () => {
  const [visible, setVisible] = useState(shouldShowWelcome);
  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // The guide comes back next time when storage is blocked.
    }
    setVisible(false);
  };

  return (
    <section
      aria-labelledby="welcome-title"
      className="rounded border border-line bg-raised p-5 sm:p-6"
    >
      <h2 id="welcome-title" className="text-xl font-light">
        New here? Start like this
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 marker:text-muted">
        {steps.map(({ to, link, then }) => (
          <li key={to}>
            <Link to={to} className="link">
              {link}
            </Link>{" "}
            {then}
          </li>
        ))}
      </ol>
      <Button variant="secondary" className="mt-5" onClick={dismiss}>
        Got it, hide this
      </Button>
    </section>
  );
};

export default WelcomeGuide;
