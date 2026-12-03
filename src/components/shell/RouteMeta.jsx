import { useEffect } from "react";
import { routeHead, tagSelector } from "../../utils/seo/HeadUtility.js";
import { recordHead } from "../../utils/seo/HeadSinkUtility.js";

const MANAGED = "data-route-meta";

function setTag(tag) {
  const selector = tagSelector(tag);
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag.rel ? "link" : "meta");
    el.setAttribute(MANAGED, "");
    document.head.appendChild(el);
  }
  Object.entries(tag).forEach(([key, value]) => el.setAttribute(key, value));
}

function setJsonLd(graph) {
  let script = document.head.querySelector(`script[${MANAGED}]`);
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute(MANAGED, "");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });
}

/* Keeps the head right after client-side navigation; the build prerenders the same head into each page. */
const RouteMeta = ({ metadata, schema }) => {
  const head = routeHead(metadata, schema);
  recordHead(head);

  useEffect(() => {
    document.title = head.title;
    head.tags.forEach(setTag);
    setJsonLd(head.graph);
    // The head depends only on these two.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metadata, schema]);

  return null;
};

export default RouteMeta;
