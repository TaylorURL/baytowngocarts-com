import { openingAt } from "../../utils/dates/OpeningUtility.js";
import useHydrated from "../rendering/useHydrated.js";

/* Null while the prerendered page is taking over, since the build can't know the visitor's hour. */
const useOpening = () => (useHydrated() ? openingAt(new Date()) : null);

export default useOpening;
