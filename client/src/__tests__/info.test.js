import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { act, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { headFor, llms, robots, sitemap } from "../../scripts/documents";
import SeoManager from "../components/SeoManager";
import { indexedPaths, seoFor } from "../content/seo";
import { contacts, siteUrl } from "../content/site";
import { founders } from "../content/story";
import About from "../pages/About";
import NotFound from "../pages/NotFound";
import PrivacyPolicy from "../pages/PrivacyPolicy";
import TermsOfService from "../pages/TermsOfService";

const show = (page, user = null) =>
  render(
    <Provider store={configureStore({ reducer: { auth: () => ({ user }) } })}>
      <MemoryRouter>{page}</MemoryRouter>
    </Provider>,
  );

const linksTo = (href) =>
  screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href") === href);

const parseHead = (path, options) =>
  new DOMParser().parseFromString(headFor(path, options), "text/html").head;

const content = (head, name) =>
  head
    .querySelector(`meta[name="${name}"], meta[property="${name}"]`)
    ?.getAttribute("content");

describe("about, privacy, terms and page not found", () => {
  test.each([
    ["about", <About />],
    ["privacy", <PrivacyPolicy />],
    ["terms", <TermsOfService />],
    ["page not found", <NotFound />],
  ])("%s has one main heading and a way to write to us", (_name, page) => {
    show(page);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: contacts.email })).toHaveAttribute(
      "href",
      contacts.emailHref,
    );
  });

  test("about names the founders and asks a visitor to register a team", () => {
    show(<About />);
    founders.forEach(({ name }) =>
      expect(screen.getByText(name)).toBeInTheDocument(),
    );
    expect(linksTo("/signup").length).toBeGreaterThan(0);
    expect(linksTo(contacts.telegram)).toHaveLength(1);
    expect(linksTo(contacts.linkedin)).toHaveLength(1);
  });

  test("about sends a logged in team to its dashboard", () => {
    show(<About />, { id: "u1", username: "ada" });
    expect(linksTo("/signup")).toHaveLength(0);
    expect(linksTo("/dashboard").length).toBeGreaterThan(0);
  });

  test("page not found leads back into the site", () => {
    show(<NotFound />);
    ["/", "/challenges", "/gallery", "/milestones", "/about"].forEach((path) =>
      expect(linksTo(path)).toHaveLength(1),
    );
  });
});

describe("head tags", () => {
  test("every page in search has its own title, description and full address", () => {
    const heads = indexedPaths.map((path) => parseHead(path));
    const all = (read) => new Set(heads.map(read));

    expect(all((head) => head.querySelector("title").textContent).size).toBe(
      indexedPaths.length,
    );
    expect(all((head) => content(head, "description")).size).toBe(
      indexedPaths.length,
    );
    heads.forEach((head, index) => {
      const url = `${siteUrl}${indexedPaths[index]}`;
      expect(head.querySelector('link[rel="canonical"]').href).toBe(url);
      expect(content(head, "og:url")).toBe(url);
      expect(content(head, "og:image")).toBe(`${siteUrl}/og.png`);
      expect(content(head, "robots")).toMatch(/^index/);
    });
  });

  test.each(["/login", "/dashboard", "/admin", "/gallery/:weekId", "*"])(
    "%s stays out of search",
    (path) => {
      expect(content(parseHead(path), "robots")).toBe("noindex");
    },
  );

  test("files that serve many addresses do not claim one", () => {
    ["/gallery/:weekId", "*"].forEach((path) => {
      const head = parseHead(path);
      expect(head.querySelector('link[rel="canonical"]')).toBeNull();
      expect(content(head, "og:url")).toBeUndefined();
    });
  });

  test("the verification tag is only there when it has a value", () => {
    const name = "google-site-verification";
    expect(content(parseHead("/", { verification: 'a"b' }), name)).toBe('a"b');
    expect(content(parseHead("/", { verification: "" }), name)).toBeUndefined();
  });

  test("only the landing page describes the organization", () => {
    const script = parseHead("/").querySelector(
      'script[type="application/ld+json"]',
    );
    const [organization, website] = JSON.parse(script.textContent)["@graph"];
    expect(organization).toMatchObject({
      "@type": "Organization",
      email: contacts.email,
      sameAs: [contacts.linkedin],
    });
    expect(organization.founder.map(({ name }) => name)).toEqual(
      founders.map(({ name }) => name),
    );
    expect(website["@type"]).toBe("WebSite");
    expect(script.textContent).not.toContain("<");
    expect(headFor("/about")).not.toContain("ld+json");
  });

  test("moving to another page gives the same tags as opening it", () => {
    let navigate;
    const Navigator = () => {
      navigate = useNavigate();
      return null;
    };
    document.head.innerHTML = headFor("/privacy");
    render(
      <MemoryRouter initialEntries={["/privacy"]}>
        <SeoManager />
        <Navigator />
      </MemoryRouter>,
    );

    ["/about", "/login", "/terms"].forEach((path) => {
      act(() => navigate(path));
      expect(document.head.innerHTML).toBe(parseHead(path).innerHTML);
    });
  });
});

describe("files for crawlers", () => {
  test("the sitemap lists every page in search and nothing else", () => {
    const xml = new DOMParser().parseFromString(sitemap(), "application/xml");
    expect(
      [...xml.getElementsByTagName("loc")].map((loc) => loc.textContent),
    ).toEqual(indexedPaths.map((path) => `${siteUrl}${path}`));
  });

  test("robots.txt closes the API but leaves noindex pages open to read", () => {
    const rules = robots().split("\n");
    expect(rules.filter((line) => line.startsWith("Disallow"))).toEqual([
      "Disallow: /api/",
    ]);
    expect(rules).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
  });

  test("llms.txt links every page in search", () => {
    indexedPaths.forEach((path) =>
      expect(llms()).toContain(
        `(${siteUrl}${path}): ${seoFor(path).description}`,
      ),
    );
  });
});
