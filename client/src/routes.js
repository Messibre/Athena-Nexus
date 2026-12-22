import React, { lazy, useState } from "react";

const RELOADED_KEY = "athena-reloaded-for-update";

// After a release, a page that was open before it asks for files that are gone.
// Loading once more fetches the new version. The flag stops an endless loop.
const withReload = (load) => () =>
  load().then(
    (module) => {
      try {
        sessionStorage.removeItem(RELOADED_KEY);
      } catch {
        // Nothing to reset when storage is blocked.
      }
      return module;
    },
    (error) => {
      try {
        if (navigator.onLine && !sessionStorage.getItem(RELOADED_KEY)) {
          sessionStorage.setItem(RELOADED_KEY, "1");
          window.location.reload();
          return new Promise(() => {});
        }
      } catch {
        // Without storage we cannot tell if we reloaded already, so show the error.
      }
      throw error;
    },
  );

const page = (load) => {
  const loadPage = withReload(load);
  const Lazy = lazy(loadPage);
  let Loaded = null;

  // The choice is fixed on mount, so a page never remounts when its code arrives.
  const Page = () => {
    const [Component] = useState(() => Loaded || Lazy);
    return <Component />;
  };

  Page.preload = () =>
    loadPage().then((module) => {
      Loaded = module.default;
    });

  return Page;
};

// Every address of the site. vercel.json lists the same ones, and a test compares them.
export const routes = [
  { path: "/", Page: page(() => import("./pages/Home")) },
  { path: "/about", Page: page(() => import("./pages/About")) },
  { path: "/challenges", Page: page(() => import("./pages/Challenges")) },
  { path: "/milestones", Page: page(() => import("./pages/Milestones")) },
  { path: "/gallery", Page: page(() => import("./pages/Gallery")) },
  { path: "/gallery/:weekId", Page: page(() => import("./pages/Gallery")) },
  { path: "/privacy", Page: page(() => import("./pages/PrivacyPolicy")) },
  { path: "/terms", Page: page(() => import("./pages/TermsOfService")) },
  { path: "/login", Page: page(() => import("./pages/Login")) },
  { path: "/signup", Page: page(() => import("./pages/Signup")) },
  {
    path: "/dashboard",
    Page: page(() => import("./pages/Dashboard")),
    access: "team",
  },
  { path: "/submit", Page: page(() => import("./pages/Submit")) },
  {
    path: "/settings",
    Page: page(() => import("./pages/Settings")),
    access: "team",
  },
  {
    path: "/admin",
    Page: page(() => import("./pages/AdminPanel")),
    access: "admin",
  },
  { path: "*", Page: page(() => import("./pages/NotFound")) },
];
