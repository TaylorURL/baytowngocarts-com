import { Suspense, lazy, useEffect, useState } from "react";
import ErrorBoundary from "../shell/ErrorBoundary.jsx";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";
import { whenStill } from "../../utils/timing/IdleUtility.js";
import { countFormatter } from "../../utils/format/FormatUtility.js";

const Counter = lazy(withBuildRefresh(() => import("./CountUpMotion.jsx")));

/* The starting figure ships in the page, so the tile never shows a bare currency sign.
   The count starts once the page has arrived. */
const CountUp = (props) => {
  const {
    to,
    from = 0,
    direction = "up",
    separator = "",
    className = "",
  } = props;
  const [settled, setSettled] = useState(false);

  useEffect(() => whenStill(() => setSettled(true)), []);

  const held = (
    <span className={className}>
      {countFormatter(from, to, separator)(direction === "down" ? to : from)}
    </span>
  );

  if (!settled) return held;

  /* If the chunk fails, the figure already on screen stays instead of the app-wide error screen. */
  return (
    <ErrorBoundary fallback={held}>
      <Suspense fallback={held}>
        <Counter {...props} />
      </Suspense>
    </ErrorBoundary>
  );
};

export default CountUp;
