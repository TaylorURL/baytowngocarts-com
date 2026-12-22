import { BRAND } from "../../constants/brand/BrandConstants.js";
import {
  SPLIT_HERO_SIZES,
  TALL_HERO_SIZES,
  TALL_MEDIA,
  WIDE_MEDIA,
  photoSize,
  srcSet,
} from "../images/ImageUtility.js";
import {
  SHARE_IMAGE,
  SITE_URL,
  breadcrumbSchema,
  localBusinessSchema,
  websiteSchema,
} from "./SchemaUtility.js";

/* The hero preloads use the same srcset, sizes and media as the elements, so the browser fetches one file.
   @returns {{href: string, imagesrcset: string, imagesizes: string, media: string|null}[]} */
function heroPreloads({
  heroImage,
  heroImageTall,
  heroSizes = SPLIT_HERO_SIZES,
}) {
  if (!heroImage) return [];
  const preload = (src, media, sizes) => ({
    href: src,
    imagesrcset: srcSet(src, photoSize(src).width),
    imagesizes: sizes,
    media,
  });
  return heroImageTall
    ? [
        preload(heroImageTall, TALL_MEDIA, TALL_HERO_SIZES),
        preload(heroImage, WIDE_MEDIA, heroSizes),
      ]
    : [preload(heroImage, null, heroSizes)];
}

/* One route's head as data, used both by RouteMeta and the prerender, so crawlers and browsers match.
   @returns {{title: string, tags: object[], graph: object[], heroes: object[]}} */
export function routeHead(metadata, schema) {
  const { title, description, canonical, robots, openGraph } = metadata;
  const url = `${SITE_URL}${canonical}`;
  const card = openGraph?.image || SHARE_IMAGE;

  return {
    title,
    /* Preloaded so the hero photo starts loading before the bundle runs. */
    heroes: heroPreloads(metadata),
    tags: [
      { name: "description", content: description },
      { name: "robots", content: robots || "index, follow" },
      { rel: "canonical", href: url },
      { property: "og:title", content: openGraph?.title || title },
      {
        property: "og:description",
        content: openGraph?.description || description,
      },
      { property: "og:url", content: url },
      { property: "og:type", content: openGraph?.type || "website" },
      { property: "og:image", content: card },
      { property: "og:site_name", content: BRAND.name },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: card },
    ],
    graph: [
      websiteSchema(),
      localBusinessSchema(),
      breadcrumbSchema(metadata.crumbs),
      ...(schema || []),
    ].filter(Boolean),
  };
}

/* The selector RouteMeta reuses a tag by, and the prerender writes under. */
export function tagSelector(tag) {
  if (tag.rel) return `link[rel="${tag.rel}"]`;
  if (tag.property) return `meta[property="${tag.property}"]`;
  return `meta[name="${tag.name}"]`;
}
