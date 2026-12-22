import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button, Notice } from "./ui";

const CONSENT_KEY = "cookieConsent.v1";

const hasConsent = () => {
  try {
    return Boolean(localStorage.getItem(CONSENT_KEY));
  } catch {
    return true;
  }
};

// The one place for messages that float over a page. They stack, so they can
// never cover each other, and "sticky" gives them their own space at the end of
// the page, so they never cover the footer. The landing page has no cookie message.
const AppNotices = () => {
  const { pathname } = useLocation();
  const [error, setError] = useState(null);
  const [consented, setConsented] = useState(hasConsent);

  useEffect(() => {
    const onAppError = (event) =>
      setError({
        title: event.detail?.title || "Something went wrong",
        message: event.detail?.message || "Please try again.",
      });
    window.addEventListener("app:error", onAppError);
    return () => window.removeEventListener("app:error", onAppError);
  }, []);

  useEffect(() => setError(null), [pathname]);

  const accept = () => {
    try {
      localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      // The message comes back next time when storage is blocked.
    }
    setConsented(true);
  };

  const showCookies = !consented && pathname !== "/";
  const boxRef = useRef(null);

  // Other bars at the bottom, and the browser when it scrolls to a focused
  // field, use this height to stay clear of the messages.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        "--notices",
        `${boxRef.current?.offsetHeight || 0}px`,
      );
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [error, showCookies]);

  if (!error && !showCookies) return null;

  return (
    <div
      ref={boxRef}
      className="pointer-events-none sticky bottom-0 z-[90] p-3 sm:p-5"
    >
      <div className="pointer-events-auto mx-auto flex max-w-xl flex-col gap-3">
        {error && (
          <Notice
            tone="bad"
            title={error.title}
            onClose={() => setError(null)}
          >
            {error.message}
          </Notice>
        )}
        {showCookies && (
          <section
            aria-label="Cookies"
            className="flex items-center justify-between gap-4 rounded border border-edge bg-raised p-3 text-sm sm:p-4 sm:text-base"
          >
            <p>
              We only use cookies to keep you logged in and safe. See our{" "}
              <Link to="/privacy" className="link">
                privacy
              </Link>{" "}
              and{" "}
              <Link to="/terms" className="link">
                terms
              </Link>{" "}
              pages.
            </p>
            <Button onClick={accept} className="shrink-0">
              Accept
            </Button>
          </section>
        )}
      </div>
    </div>
  );
};

export default AppNotices;
