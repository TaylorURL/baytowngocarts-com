"use client";

import { Suspense, forwardRef, lazy, useEffect, useState } from "react";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";
import { whenStill } from "../../utils/timing/IdleUtility.js";

const Rotation = lazy(
  withBuildRefresh(() => import("./RotatingTextMotion.jsx")),
);

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/* Shows the phrase already in the document until the page has arrived and the browser is idle,
   so the animation doesn't repaint the largest type during first paint. */
const RotatingText = forwardRef((props, ref) => {
  const { texts, mainClassName } = props;
  const [settled, setSettled] = useState(false);

  useEffect(() => whenStill(() => setSettled(true)), []);

  const held = (
    <span
      className={cn(
        "flex flex-wrap whitespace-pre-wrap relative",
        mainClassName,
      )}
    >
      {texts[0]}
    </span>
  );

  if (!settled) return held;

  return (
    <Suspense fallback={held}>
      <Rotation ref={ref} {...props} />
    </Suspense>
  );
});

RotatingText.displayName = "RotatingText";
export default RotatingText;
