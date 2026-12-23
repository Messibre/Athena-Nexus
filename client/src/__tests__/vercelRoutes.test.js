import fs from "fs";
import path from "path";
import { indexedPaths, seoFor } from "../content/seo";
import { routes } from "../routes";

// A page that vercel.json does not know is answered with a 404 page. So every
// route of the app has to be in there too.

const config = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../../../vercel.json"), "utf8"),
);
const paths = routes.map((route) => route.path).filter((p) => p !== "*");
const named = (source) => source.match(/^\/:page\(([^)]+)\)/)?.[1].split("|");

test("vercel.json serves every route of the app", () => {
  const sources = config.rewrites.map((rewrite) => rewrite.source);
  const pages = sources.flatMap((source) => named(source) || []);

  expect(sources).toContain("/");
  expect(sources).toContain("/gallery/:weekId{/}?");
  expect([...pages].sort()).toEqual(
    paths
      .filter((p) => p !== "/" && p !== "/gallery/:weekId")
      .map((p) => p.slice(1))
      .sort(),
  );
});

test("the API comes first and the 404 page comes last", () => {
  expect(config.rewrites[0].source).toBe("/api/(.*)");
  expect(config.rewrites[config.rewrites.length - 1]).toEqual({
    source: "/(.*)",
    destination: "/client/404.html",
    statusCode: 404,
  });
});

test("account pages are kept out of search and public pages are not", () => {
  const header = config.headers.find(
    ({ source, headers }) =>
      named(source) && headers.some(({ key }) => key === "X-Robots-Tag"),
  );
  const hidden = named(header.source).map((page) => `/${page}`);

  hidden.forEach((page) => expect(seoFor(page).index).toBe(false));
  indexedPaths.forEach((page) => expect(hidden).not.toContain(page));
  expect(seoFor("/no-such-page").index).toBe(false);
  expect(seoFor("/gallery/abc").index).toBe(false);
});
