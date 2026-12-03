import { novemberPromoOver } from "../../constants/promos/NovemberPromoConstants.js";
import useHydrated from "../rendering/useHydrated.js";

/* Agrees with the prerendered page during hydration, then reads the real date, so a December visitor
   sees the band for one frame at most. Structured data carries its own validThrough for crawlers. */
const useNovemberPromo = () => !useHydrated() || !novemberPromoOver();

export default useNovemberPromo;
