// Runs after "react-scripts build". It draws every page once and writes the HTML
// into build/, so search engines, link previews and people without JavaScript
// can read it. In the browser the app starts on top of it as before.
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { load } from "./bundle.mjs";

const EMPTY_ROOT = '<div id="root"></div>';
const TEMPLATE_TITLE = /<title>[^<]*<\/title>/;
const LATIN_FONT = "static/media/lexend-latin-wght-normal.woff2";

const alwaysNeeded = [
  "<title>",
  '<meta name="description"',
  '<meta name="robots"',
  '<meta property="og:title"',
  '<meta property="og:description"',
  '<meta property="og:type"',
  '<meta property="og:site_name"',
  '<meta property="og:image"',
  '<meta name="twitter:card"',
  '<link rel="preload"',
  '<main id="main-content"',
];
const neededInSearch = ['<link rel="canonical"', '<meta property="og:url"'];

const problemsOf = ({ path: route, waiting, body, html }) => {
  const needed = html.includes('content="noindex"')
    ? alwaysNeeded
    : [...alwaysNeeded, ...neededInSearch];
  const headings = body.match(/<h1[\s>]/g)?.length || 0;
  const placeholder = html.match(
    /%[A-Z_]+%|\bundefined\b|\[object |content=""/,
  );

  return [
    ...needed.filter((tag) => !html.includes(tag)).map((tag) => `no ${tag}`),
    !waiting && headings !== 1 && `${headings} h1 headings instead of one`,
    waiting &&
      (headings > 0 || !body.includes('role="status"')) &&
      "it must show the loading state and nothing else",
    placeholder && `an unfilled value: ${placeholder[0]}`,
  ]
    .filter(Boolean)
    .map((problem) => `${route}: ${problem}`);
};

const run = async () => {
  // The working folder is client/, set by bundle.mjs.
  const template = await readFile("build/index.html", "utf8");
  if (!template.includes(EMPTY_ROOT) || !TEMPLATE_TITLE.test(template)) {
    throw new Error(
      "build/index.html is not a fresh build. Run react-scripts build first.",
    );
  }

  const { files } = JSON.parse(
    await readFile("build/asset-manifest.json", "utf8"),
  );
  if (!files[LATIN_FONT]) throw new Error(`${LATIN_FONT} is not in the build.`);

  // The app reads these on load. "accepted" keeps the cookie message out of the HTML.
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => (key === "cookieConsent.v1" ? "accepted" : null),
      setItem: () => {},
      removeItem: () => {},
    },
  });
  const site = await load("scripts/prerender-entry.js", files);
  await access(`build${site.previewImage.path}`);

  const pages = (await site.drawPages()).map((page) => {
    const head = site.headFor(page.path, {
      font: files[LATIN_FONT],
      verification: process.env.REACT_APP_GOOGLE_SITE_VERIFICATION,
    });
    const html = template
      .replace(TEMPLATE_TITLE, () => head)
      .replace(EMPTY_ROOT, () => `<div id="root">${page.body}</div>`);
    return { ...page, html };
  });

  const problems = pages.flatMap(problemsOf);
  if (problems.length) throw new Error(problems.join("\n"));

  await mkdir("build/site", { recursive: true });
  await Promise.all([
    ...pages.map(({ file, html }) => writeFile(path.join("build", file), html)),
    writeFile("build/sitemap.xml", site.sitemap()),
    writeFile("build/robots.txt", site.robots()),
    writeFile("build/llms.txt", site.llms()),
  ]);
  console.log(`Wrote the HTML of ${pages.length} pages into build/.`);
};

run().catch((error) => {
  console.error(`\nThe pages could not be written.\n${error.stack}`);
  process.exit(1);
});
