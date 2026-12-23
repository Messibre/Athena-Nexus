import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { seoFor } from "../content/seo";
import { siteUrl } from "../content/site";

const setAttribute = (selector, attribute, value) =>
  document.head.querySelector(selector)?.setAttribute(attribute, value);

// The build writes the right tags into every page. This keeps them right when
// the visitor moves to another page without a reload.
const SeoManager = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description, index, path } = seoFor(pathname);
    const url = `${siteUrl}${path}`;

    document.title = title;
    setAttribute('meta[name="description"]', "content", description);
    setAttribute(
      'meta[name="robots"]',
      "content",
      index ? "index,follow,max-image-preview:large" : "noindex",
    );
    setAttribute('link[rel="canonical"]', "href", url);
    setAttribute('meta[property="og:title"]', "content", title);
    setAttribute('meta[property="og:description"]', "content", description);
    setAttribute('meta[property="og:url"]', "content", url);
    setAttribute('meta[name="twitter:title"]', "content", title);
    setAttribute('meta[name="twitter:description"]', "content", description);
  }, [pathname]);

  return null;
};

export default SeoManager;
