/* Writes each indexed route's markup and head into its own document, so first paint
   and crawlers don't wait on the bundle. Run by `npm run build` after both bundles exist. */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Beasties from "beasties";

const DIST = "dist";
const MANAGED = "data-route-meta";
const CONTAINER_STAMP = " data-beasties-container";

/* Inlines the rules each page's markup needs, and loads the full sheet without blocking paint.
   Rules keyed on data- and aria- attributes and the font faces always ride along: those states only appear after load. */
const inline = new Beasties({
  path: DIST,
  publicPath: "/",
  preload: "media",
  pruneSource: false,
  inlineFonts: true,
  preloadFonts: false,
  allowRules: [/\[(data|aria)-/],
  reduceInlineStyles: false,
  mergeStylesheets: false,
  logLevel: "silent",
});
const VIEWPORT =
  '<meta content="width=device-width, initial-scale=1.0" name="viewport" />';

const { render, PRERENDER_PATHS } = await import("../dist-ssr/EntryServer.js");
const shell = readFileSync(join(DIST, "index.html"), "utf8");

const escape = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
};

/* `<style>` text is never entity-decoded, so an escaped apostrophe would mismatch the
   hydrating render and throw the whole prerender away. Unescape it here. */
const rawText = (markup) =>
  markup.replace(
    /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g,
    (whole, open, body, close) =>
      open +
      body.replace(/&(?:amp|lt|gt|quot|#x27);/g, (e) => ENTITIES[e]) +
      close,
  );

/* Recovers a failed entry import with one reload per boot. Retrying the import can't work:
   the failure is cached per URL. The mark lives in sessionStorage and in history state, for when storage is blocked. */
const bootScript = (src) =>
  [
    `const boot=${JSON.stringify(src)},MARK="speedway146:boot-refresh",NOTICE=${JSON.stringify(NOTICE_ID)};`,
    `const stored=()=>{try{return sessionStorage.getItem(MARK)}catch{return undefined}};`,
    `const held=()=>{try{return(history.state||{})[MARK]||null}catch{return undefined}};`,
    `const reloaded=()=>{try{return performance.getEntriesByType("navigation")[0].type==="reload"}catch{return true}};`,
    `const spent=()=>{const s=stored();if(s!==undefined)return s===boot;const h=held();return h===undefined?reloaded():h===boot};`,
    `const hold=()=>{try{history.replaceState(Object.assign({},history.state,{[MARK]:boot}),"");return held()===boot}catch{return false}};`,
    `const spend=()=>{let ok=hold();try{sessionStorage.setItem(MARK,boot);ok=true}catch{}return ok};`,
    `const release=()=>{try{if(stored()===boot)sessionStorage.removeItem(MARK)}catch{}try{if(held()===boot){const s=Object.assign({},history.state);delete s[MARK];history.replaceState(s,"")}}catch{}};`,
    `const stall=()=>{try{const n=document.getElementById(NOTICE);if(!n)return;const b=n.querySelector("button");if(b)b.addEventListener("click",()=>{b.disabled=true;location.reload()});n.style.display="flex";if(b)b.focus({preventScroll:true})}catch{}};`,
    `addEventListener("speedway146:page-incomplete",stall);`,
    `if(window.__speedway146Incomplete)stall();`,
    `requestAnimationFrame(()=>requestAnimationFrame(()=>{import(boot).then(release,(error)=>{if(spent()||(!spend()&&reloaded())){stall();throw error}location.reload()})}));`,
  ].join("");

/* Notice shown when the reload is already spent: the page looks finished but has no script.
   Its button reloads only on a press, so nothing loops; the rejection is still reported. */
const NOTICE_ID = "boot-incomplete";

const NOTICE_STYLE = [
  "display:none",
  "position:fixed",
  "left:0",
  "right:0",
  "bottom:0",
  "z-index:2147483647",
  "flex-wrap:wrap",
  "gap:0.75rem 1rem",
  "align-items:center",
  "justify-content:center",
  "padding:1rem 1.25rem",
  "background:var(--color-asphalt-900,#0e0f12)",
  "border-top:2px solid var(--color-race-500,#e11d2a)",
  "color:var(--color-asphalt-50,#f4f5f8)",
  "font:400 1rem/1.45 Barlow,system-ui,-apple-system,Segoe UI,sans-serif",
  "text-align:center",
].join(";");

const NOTICE_BUTTON_STYLE = [
  "flex:none",
  "padding:0.625rem 1.25rem",
  "border:0",
  "border-radius:0.25rem",
  "background:var(--color-race-500,#e11d2a)",
  "color:#fff",
  "font:600 0.875rem/1 Barlow,system-ui,-apple-system,Segoe UI,sans-serif",
  "letter-spacing:0.08em",
  "text-transform:uppercase",
  "cursor:pointer",
].join(";");

const notice = [
  `<div id="${NOTICE_ID}" role="alert" style="${NOTICE_STYLE}">`,
  `<span>This page did not finish loading.</span>`,
  `<button type="button" style="${NOTICE_BUTTON_STYLE}">Try Again</button>`,
  `</div>`,
].join("");

/* Replacements are functions throughout: in a plain string `$$` and `$&` are codes, and prices hold `$`. */
function offerRetry(html) {
  if (!html.includes("</body>"))
    throw new Error("the shell has no closing body for the notice");
  return html.replace("</body>", () => `  ${notice}\n  </body>`);
}

/* Starts the bundle one frame after first paint: a deferred module script can run
   before a slow phone paints, holding the finished page blank. */
function paintFirst(html) {
  const entry = html.match(
    /^[ \t]*<script type="module" crossorigin src="([^"]+)"><\/script>\n/m,
  );
  if (!entry) throw new Error("the shell carries no module entry");
  const [tag, src] = entry;
  const preload = `    <link rel="modulepreload" fetchpriority="low" crossorigin href="${src}" />\n`;
  const boot = `    <script type="module">${bootScript(src)}</script>\n`;
  /* Scripts load at low priority, so the hero photo comes down ahead of them. */
  return html
    .replaceAll(
      '<link rel="modulepreload" crossorigin',
      () => '<link rel="modulepreload" fetchpriority="low" crossorigin',
    )
    .replace(tag, () => `${preload}${boot}`);
}

const renderTag = (tag) => {
  const name = tag.rel ? "link" : "meta";
  const attrs = Object.entries(tag)
    .map(([key, value]) => `${key}="${escape(value)}"`)
    .join(" ");
  return `    <${name} ${MANAGED} ${attrs} />`;
};

const patternFor = (tag) =>
  tag.rel
    ? new RegExp(`[ \\t]*<link[^>]*rel="${tag.rel}"[^>]*>\\n?`, "g")
    : tag.property
      ? new RegExp(`[ \\t]*<meta[^>]*property="${tag.property}"[^>]*>\\n?`, "g")
      : new RegExp(`[ \\t]*<meta[^>]*name="${tag.name}"[^>]*>\\n?`, "g");

/* A route's head tag replaces the shell's tag with the same identity, so no page ships two canonicals. */
function applyHead(html, head) {
  let out = html.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escape(head.title)}</title>`,
  );
  for (const tag of head.tags) out = out.replace(patternFor(tag), "");
  out = out.replace(
    /[ \t]*<link[^>]*rel="preload"[^>]*as="image"[^>]*fetchpriority="high"[^>]*\/?>\n?/g,
    "",
  );
  const graph = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": head.graph,
  }).replace(/</g, "\\u003c");
  const block = [
    ...head.tags.map(renderTag),
    `    <script type="application/ld+json" ${MANAGED}>${graph}</script>`,
  ].join("\n");
  out = out.replace("</head>", () => `${block}\n  </head>`);
  /* Placed right under the viewport tag: a preload higher up measures 100vw against the
     980px fallback, and one lower waits on render-blocking files. */
  if (!head.heroes.length) return out;
  if (!out.includes(VIEWPORT))
    throw new Error(
      "the shell has no viewport meta for the hero preload to follow",
    );
  const heroes = head.heroes
    .map(
      ({ href, imagesrcset, imagesizes, media }) =>
        `    <link rel="preload" as="image" type="image/webp" fetchpriority="high" href="${escape(href)}" imagesrcset="${escape(imagesrcset)}" imagesizes="${escape(imagesizes)}"${media ? ` media="${escape(media)}"` : ""} ${MANAGED} />`,
    )
    .join("\n");
  return out.replace(VIEWPORT, () => `${VIEWPORT}\n${heroes}`);
}

/* The shell serves only the cart, sign-in, account and staff pages. It asks not to be indexed and
   drops the home page's address, which would name those pages as copies of home. */
function privateShell(html) {
  const robots = { name: "robots", content: "noindex" };
  return html
    .replace(patternFor({ rel: "canonical" }), "")
    .replace(patternFor({ property: "og:url" }), "")
    .replace("</head>", () => `${renderTag(robots)}\n  </head>`);
}

/* Unprerendered paths get the bare shell; the home page's markup would mismatch their tree. */
writeFileSync(join(DIST, "app.html"), privateShell(shell));
process.stdout.write("  fallback shell -> dist/app.html\n");

/* A 404 document too, so an unknown path returns a 404 status with the site's chrome. */
for (const path of [...PRERENDER_PATHS, "/404"]) {
  const { html: markup, head } = await render(path);
  if (!head)
    throw new Error(
      `${path} rendered no head; every prerendered route needs a RouteMeta`,
    );
  if (!markup.trim()) throw new Error(`${path} rendered no markup`);
  const rendered = paintFirst(offerRetry(applyHead(shell, head))).replace(
    '<div id="root"></div>',
    () => `<div id="root">${rawText(markup)}</div>`,
  );
  const document = (await inline.process(rendered)).replace(
    CONTAINER_STAMP,
    "",
  );
  const file = path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`;
  writeFileSync(join(DIST, file), document);
  process.stdout.write(
    `  ${path} -> dist/${file}  ${(document.length / 1024).toFixed(1)}KB\n`,
  );
}
