/* Canvas and WebGL need colour strings, so effects read the palette from Theme.css at runtime. */

const cache = new Map();

/* The computed value of a custom property, or "" outside a browser. */
export function token(name) {
  if (cache.has(name)) return cache.get(name);
  if (typeof window === "undefined") return "";
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  cache.set(name, value);
  return value;
}

function tokens(...names) {
  return names.map(token);
}

/* ogl only reads hex colours, so these three tokens are plain hex in Theme.css. */
export function sparkPalette() {
  return tokens("--spark-primary", "--spark-secondary", "--spark-tertiary");
}
