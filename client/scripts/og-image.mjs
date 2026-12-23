// Draws client/public/og.png. Playwright comes from this machine, not from the project:
// NODE_PATH=$(npm root -g) node scripts/og-image.mjs
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { load } from "./bundle.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const { placeTeams } = await load("src/components/story/dots.js");
const { members } = await load("src/content/story.js");
const { siteName } = await load("src/content/site.js");
const { previewImage } = await load("src/content/seo.js");

const font = await readFile(
  "node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2",
  "base64",
);

const [founders, ...others] = placeTeams(Math.ceil(members.now / 3));
const circles = (dots) =>
  dots.map(({ x, y }) => `<circle cx="${x}" cy="${y}" r="1.1"/>`).join("");

const page = `<!doctype html>
<style>
  @font-face { font-family: Lexend; font-weight: 100 900; src: url(data:font/woff2;base64,${font}); }
  body { margin: 0; width: ${previewImage.width}px; height: ${previewImage.height}px; position: relative; overflow: hidden; background: rgb(21 25 24); color: rgb(230 236 233); font-family: Lexend; font-weight: 300; }
  p, h1 { position: absolute; left: 72px; margin: 0; }
  .name { top: 60px; font-size: 38px; font-weight: 400; }
  h1 { top: 164px; font-size: 104px; font-weight: 250; line-height: 1.06; }
  .members { bottom: 56px; font-size: 38px; }
  svg { position: absolute; right: 36px; top: 47px; width: 536px; height: 536px; fill: rgb(184 196 191); }
  svg g { fill: rgb(233 184 114); }
</style>
<p class="name">${siteName}</p>
<h1>How do<br>we stay<br>consistent?</h1>
<p class="members">${members.label} members on Telegram</p>
<svg viewBox="0 0 100 100">${circles(others.flat())}<g>${circles(founders)}</g></svg>`;

const browser = await chromium.launch();
const tab = await browser.newPage({
  viewport: { width: previewImage.width, height: previewImage.height },
});
await tab.setContent(page);
await tab.evaluate(() => document.fonts.ready);
await tab.screenshot({ path: `public${previewImage.path}` });
await browser.close();
