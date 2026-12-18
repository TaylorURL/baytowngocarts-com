import weightsHref from "../../styles/barlow-weights.css?url";
import { whenSettled } from "../../utils/timing/IdleUtility.js";

/* Loads the Barlow weights the first screen doesn't use after the page has shown, so they don't take
   bandwidth from the hero. Attached as a marked link, not imported, so the stylesheet recovery in index.html asks for it
   again on its spread clock without ever reloading the page or showing the notice over it. */
export function startFontWeights() {
  whenSettled(() => {
    try {
      const head = document.head || document.documentElement;
      if (!head) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.setAttribute("data-optional", "");
      link.href = weightsHref;
      head.appendChild(link);
    } catch {
      // If the link can't be attached, the text stays in weight 400.
    }
  });
}
