import weightsHref from "../../styles/barlow-weights.css?url";
import { whenSettled } from "../../utils/timing/IdleUtility.js";

/* Loads the Barlow weights the first screen doesn't use once the page has shown, to leave bandwidth for the hero.
   The link is marked optional, so the stylesheet recovery in index.html never reloads the page over it. */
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
