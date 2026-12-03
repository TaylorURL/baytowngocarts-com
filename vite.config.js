import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { SOFTWARE_RENDERER } from "./src/services/rendering/SoftwareRendererService.js";

const { version } = JSON.parse(readFileSync("./package.json", "utf8"));
/* Set at build so the copyright year matches between the prerendered page and hydration.
   Read in Baytown's time zone: CI runs in UTC, which changes year six hours early. */
const buildYear = Number(
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
  }).format(new Date()),
);

/* An inline head script that marks machines drawing in software (like PageSpeed's), before first paint,
   so the stylesheet can drop the costly background layers. Uses the same pattern as SoftwareRendererService. */
function softwareRendererProbe() {
  const probe = `(function(){try{var c=document.createElement("canvas");var g=c.getContext("webgl")||c.getContext("experimental-webgl");if(!g)return;var i=g.getExtension("WEBGL_debug_renderer_info");var r=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER);if(${SOFTWARE_RENDERER.toString()}.test(String(r||"")))document.documentElement.setAttribute("data-gpu","software");var l=g.getExtension("WEBGL_lose_context");if(l)l.loseContext()}catch(e){}})()`;
  return {
    name: "software-renderer-probe",
    transformIndexHtml(html) {
      return html.replace(
        /(<meta[^>]*name="viewport"[^>]*>\n)/,
        `$1    <script>${probe}</script>\n`,
      );
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  define: {
    __BUILD_VERSION__: JSON.stringify(version),
    __BUILD_YEAR__: JSON.stringify(buildYear),
  },
  plugins: [react(), softwareRendererProbe()],
  build: {
    /* Every browser the site sees supports these; an older default ships needless polyfills. */
    target: ["chrome107", "edge107", "firefox104", "safari16"],
    rollupOptions: {
      output: isSsrBuild
        ? {}
        : {
            /* Libraries change less often than app code, so a deploy only re-downloads what changed. */
            manualChunks: {
              /* Name the JSX runtime here, or whichever group reaches it first claims it.
                 Leave the animation library out: as a group it could claim the runtime and load with the entry. */
              react: [
                "react",
                "react-dom",
                "react-router-dom",
                "react/jsx-runtime",
              ],
              supabase: ["@supabase/supabase-js"],
              gl: ["ogl"],
            },
          },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
}));
