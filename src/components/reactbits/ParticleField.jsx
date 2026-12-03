import { Suspense, lazy, useState, useEffect } from "react";
import ErrorBoundary from "../shell/ErrorBoundary.jsx";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";
import { whenStill } from "../../utils/timing/IdleUtility.js";

const Particles = lazy(withBuildRefresh(() => import("./Particles.jsx")));

/* Decoration waits until the page has arrived and the browser is idle, so it never competes
   with the hero's first paint. The empty layer waits too. */
const ParticleField = ({ layer, ...props }) => {
  const [settled, setSettled] = useState(false);
  useEffect(() => whenStill(() => setSettled(true)), []);
  if (!settled) return null;
  /* If the chunk fails, the layer stays empty instead of the app-wide error screen. */
  return (
    <div className={layer} aria-hidden="true">
      <ErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <Particles {...props} />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};

export default ParticleField;
