// Contact details and the site address. This is the only place to change them.

const DEFAULT_SITE_URL = "https://athena-nexus.vercel.app";

export const siteUrl = (
  process.env.REACT_APP_SITE_URL || DEFAULT_SITE_URL
).replace(/\/+$/, "");

export const siteName = "Athena Nexus";
export const motto = "Discipline is the motivation";

export const contacts = {
  email: "AthenaNexsusHub@gmail.com",
  emailHref: "mailto:AthenaNexsusHub@gmail.com",
  telegram: "https://t.me/+lykUjnKsSHc5ZDk0",
  linkedin: "https://www.linkedin.com/company/athena-nexus-page",
};
