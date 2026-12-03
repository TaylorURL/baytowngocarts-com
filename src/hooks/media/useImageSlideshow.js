import { useEffect, useState } from "react";
import { whenStill } from "../../utils/timing/IdleUtility.js";
/* Starts rotating once the page has arrived, so it doesn't repaint the hero mid-load.
   Returns [current index, setter]. */
const useImageSlideshow = (images, intervalMs) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    if (!intervalMs || images.length <= 1) return;
    let interval;
    const cancel = whenStill(() => {
      interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, intervalMs);
    }, intervalMs);
    return () => {
      cancel();
      clearInterval(interval);
    };
  }, [images.length, intervalMs]);
  return [currentIndex, setCurrentIndex];
};
export default useImageSlideshow;
