// The text around the pages: head tags, sitemap, robots.txt and llms.txt.
// Every title, description and address comes from src/content.
import { indexedPaths, previewImage, seoFor } from "../src/content/seo";
import { contacts, siteName, siteUrl } from "../src/content/site";
import { founders, members, summary } from "../src/content/story";

const escapeText = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const meta = (attribute, name, content) =>
  `<meta ${attribute}="${name}" content="${escapeText(content)}"/>`;

const addressOf = (path) => `${siteUrl}${path}`;

// One file serves all gallery weeks, and one serves all wrong addresses.
const hasOneAddress = (path) => !/[:*]/.test(path);

const aboutUs = () => {
  const home = addressOf("/");
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${home}#organization`,
        name: siteName,
        url: home,
        description: summary,
        logo: addressOf("/icon-512.png"),
        email: contacts.email,
        founder: founders.map(({ name, studies }) => ({
          "@type": "Person",
          name,
          description: `${studies} student`,
        })),
        sameAs: [contacts.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        name: siteName,
        url: home,
        inLanguage: "en",
        publisher: { "@id": `${home}#organization` },
      },
    ],
  };
  // "<" could end the script early, so it is written as a JSON escape.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
};

export const headFor = (path, { font, verification } = {}) => {
  const { title, description, index } = seoFor(path);
  const image = addressOf(previewImage.path);

  return [
    `<title>${escapeText(title)}</title>`,
    meta("name", "description", description),
    meta(
      "name",
      "robots",
      index ? "index,follow,max-image-preview:large" : "noindex",
    ),
    hasOneAddress(path) &&
      `<link rel="canonical" href="${escapeText(addressOf(path))}"/>`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", siteName),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    hasOneAddress(path) && meta("property", "og:url", addressOf(path)),
    meta("property", "og:image", image),
    meta("property", "og:image:type", "image/png"),
    meta("property", "og:image:width", previewImage.width),
    meta("property", "og:image:height", previewImage.height),
    meta("property", "og:image:alt", previewImage.alt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", image),
    meta("name", "twitter:image:alt", previewImage.alt),
    verification && meta("name", "google-site-verification", verification),
    font &&
      `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin/>`,
    path === "/" && aboutUs(),
  ]
    .filter(Boolean)
    .join("");
};

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexedPaths
  .map((path) => `  <url><loc>${escapeText(addressOf(path))}</loc></url>`)
  .join("\n")}
</urlset>
`;

// Pages that must stay out of search say so themselves. They are not listed
// here, because a crawler that cannot open a page never sees its "noindex".
// The API stays open here on purpose. A crawler that runs our pages needs it, and
// vercel.json marks its answers as noindex.
export const robots = () => `User-agent: *
Allow: /

Sitemap: ${addressOf("/sitemap.xml")}
`;

export const llms = () => `# ${siteName}

> ${summary}

It began one night with three students and one question: how do we stay consistent? ${members.sentence}

## Pages

${indexedPaths
  .map((path) => {
    const { title, description } = seoFor(path);
    return `- [${title.split(" | ")[0]}](${addressOf(path)}): ${description}`;
  })
  .join("\n")}

## Contact

- Email: ${contacts.email}
- LinkedIn: ${contacts.linkedin}
`;
