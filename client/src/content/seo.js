import { siteName } from "./site";
import { members, summary } from "./story";

export const previewImage = {
  path: "/og.png",
  width: 1200,
  height: 630,
  alt: `The question "How do we stay consistent?" next to a circle of dots. Three dots are bright. Athena Nexus, ${members.label} members on Telegram.`,
};

// index: false means search engines must not list the page.
const pages = {
  "/": {
    title: "Athena Nexus | How do we stay consistent?",
    description: `It began one night with three students and one question. ${members.sentence} Teams of three take a weekly coding challenge.`,
  },
  "/about": {
    title: "About us | Athena Nexus",
    description:
      "How three students and one Telegram group became Athena Nexus, how the weekly challenge works and how to reach us.",
  },
  "/challenges": {
    title: "Weekly challenges | Athena Nexus",
    description:
      "Read this week's coding challenge, its deadline and the challenges from past weeks. No account needed to look around.",
  },
  "/milestones": {
    title: "Milestones | Athena Nexus",
    description:
      "Learn one topic step by step. Pick a topic, work through its levels and send us your work for review.",
  },
  "/gallery": {
    title: "Project gallery | Athena Nexus",
    description:
      "Projects built by student teams at Athena Nexus. We reviewed every one of them before it appeared here.",
  },
  "/privacy": {
    title: "Privacy | Athena Nexus",
    description:
      "What Athena Nexus stores about you, who can see it and how to ask us about it.",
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
    description: summary,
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
  };
};
