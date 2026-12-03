import { Suspense, lazy, useEffect, useRef, useState } from "react";
import ErrorBoundary from "../shell/ErrorBoundary.jsx";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";

const Animated = lazy(withBuildRefresh(() => import("./BlurTextMotion.jsx")));

/* Text already on screen keeps its glyphs; only text scrolled to later animates.
   So the animation library loads only when there is something to animate. */
const BlurText = (props) => {
  const { text = "", className = "", animateBy = "words" } = props;
  const [animates, setAnimates] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current?.getBoundingClientRect();
    if (box && box.top < window.innerHeight && box.bottom > 0) return;
    setAnimates(true);
  }, []);

  const elements = animateBy === "words" ? text.split(" ") : text.split("");
  const held = (
    <p ref={ref} className={`blur-text ${className} flex flex-wrap`}>
      {elements.map((segment, index) => (
        <span className="inline-block" key={index}>
          {segment === " " ? "\u00A0" : segment}
          {animateBy === "words" && index < elements.length - 1 && "\u00A0"}
        </span>
      ))}
    </p>
  );

  if (!animates) return held;

  /* If the chunk fails, the text stays as written instead of the app-wide error screen. */
  return (
    <ErrorBoundary fallback={held}>
      <Suspense fallback={held}>
        <Animated {...props} />
      </Suspense>
    </ErrorBoundary>
  );
};

export default BlurText;
