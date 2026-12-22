import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import { AppContent } from "../src/App";
import { seoFor } from "../src/content/seo";
import { logout } from "../src/redux/slices/authSlice";
import store from "../src/redux/store/store";
import { fetchMe } from "../src/redux/thunks/authThunks";
import { routes } from "../src/routes";

export { headFor, llms, robots, sitemap } from "./documents";
export { previewImage } from "../src/content/seo";

const files = {
  "/": "index.html",
  "/gallery/:weekId": "site/gallery-week.html",
  "*": "404.html",
};

// Pages that stay out of search are personal or hold a form, so their HTML only
// says it is loading. A login form that is sent before the app has started
// would put the password into the address.
const isWaiting = (path) => path !== "*" && !seoFor(path).index;

const draw = (location, children) =>
  renderToStaticMarkup(
    <Provider store={store}>
      <StaticRouter location={location}>{children}</StaticRouter>
    </Provider>,
  );

const drawPage = async ({ path, Page }) => {
  const waiting = isWaiting(path);
  const location = path === "*" ? "/404" : path;

  store.dispatch(waiting ? fetchMe.pending("build") : logout());
  if (!waiting) await Page.preload();
  const body = draw(location, <AppContent />);

  // React hides an error inside Suspense. Drawn alone, the page throws it.
  if (!waiting && !body.includes("<h1")) {
    draw(
      location,
      <Routes>
        <Route path={path} element={<Page />} />
      </Routes>,
    );
  }

  return { path, waiting, body, file: files[path] || `site${path}.html` };
};

export const drawPages = async () => {
  const pages = [];
  for (const route of routes) pages.push(await drawPage(route));
  return pages;
};
