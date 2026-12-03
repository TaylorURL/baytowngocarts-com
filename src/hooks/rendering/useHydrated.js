import { useSyncExternalStore } from "react";

/* False during hydration, true right after. Anything read from the query, window or storage goes behind it,
   or the first render won't match the prerendered markup. A store read, so it flips with hydration. */

const subscribe = () => () => {};

const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

export default useHydrated;
