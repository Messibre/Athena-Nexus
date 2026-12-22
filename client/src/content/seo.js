import { siteName } from "./site";

export const previewImage = {
  path: "/og.png",
  width: 1200,
  height: 630,
  alt: "Athena Nexus. How do we stay consistent? It began with three students and grew to more than 190 members.",
};

// index: false means search engines must not list the page.
const pages = {
  "/": {
    title: "Athena Nexus | How do we stay consistent?",
    description:
      "It began one night with three students and one question. Today more than 190 of us build together, in teams of three, one coding challenge a week.",
  },
  "/about": {
    title: "About us | Athena Nexus",
    description:
      "How three students and a Telegram group became Athena Nexus, a community where teams of three take a weekly coding challenge.",
  },
  "/challenges": {
    title: "Weekly challenges | Athena Nexus",
    description:
      "See this week's coding challenge, its deadline and the challenges from past weeks. Every team is three people.",
  },
  "/milestones": {
    title: "Milestones | Athena Nexus",
    description:
      "Learn step by step. Pick a topic, move through its levels and send in your work for review.",
  },
  "/gallery": {
    title: "Project gallery | Athena Nexus",
    description:
      "Projects built by Athena Nexus teams. Every one was reviewed before it appeared here.",
  },
  "/privacy": {
    title: "Privacy | Athena Nexus",
    description:
      "What Athena Nexus stores about you, why we store it and how to ask us about it.",
  },
  "/terms": {
    title: "Terms | Athena Nexus",
    description: "The rules for using Athena Nexus, in plain words.",
  },
  "/login": {
    title: "Log in | Athena Nexus",
    description: "Log in to your team account.",
    index: false,
  },
  "/signup": {
    title: "Register your team | Athena Nexus",
    description: "Register a team of three and take the weekly challenge.",
    index: false,
  },
  "/dashboard": { title: "Dashboard | Athena Nexus", index: false },
  "/submit": { title: "Submit a project | Athena Nexus", index: false },
  "/settings": { title: "Settings | Athena Nexus", index: false },
  "/admin": { title: "Admin | Athena Nexus", index: false },
};

const galleryWeek = {
  title: "Projects from one week | Athena Nexus",
  description: "The projects our teams built for one weekly challenge.",
  // A made-up week id would also load, so these pages stay out of search.
  index: false,
};

const notFound = {
  title: "Page not found | Athena Nexus",
  description: "This page does not exist.",
  index: false,
};

export const indexedPaths = Object.keys(pages).filter(
  (path) => pages[path].index !== false,
);

export const seoFor = (pathname) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = /^\/gallery\/[^/]+$/.test(path)
    ? galleryWeek
    : pages[path] || notFound;
  return {
    description: `${siteName} team account.`,
    index: true,
    ...page,
    path,
    known: page !== notFound,
  };
};
