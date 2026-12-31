import { useEffect, useRef, useState } from "react";
import { formatDollars } from "../../../utils/format/FormatUtility.js";
import Button from "../../../components/ui/Button.jsx";
import OrderStatus from "../../../components/pricing/OrderStatus.jsx";

/* Docked to the bottom while something is picked. Its measured height goes out as --docked-reserve,
   which the footer uses as padding. Measured because it changes with width. */
const SelectionBar = ({
  lines,
  typedName,
  round,
  totalItems,
  totalPrice,
  onAdd,
  onCheckout,
}) => {
  const barRef = useRef(null);
  const [barHeight, setBarHeight] = useState(0);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const measure = () => setBarHeight(bar.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const isOpen = totalItems > 0;
  const itemCount = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
  const reserve = isOpen ? barHeight : 0;
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--docked-reserve", `${reserve}px`);
    return () => root.style.removeProperty("--docked-reserve");
  }, [reserve]);

  /* Its content pads off the home indicator; its background reaches the screen edge. */
  return (
    <>
      <OrderStatus
        key={round}
        order={{
          lines,
          typedName,
          itemCount,
          total: formatDollars(totalPrice),
        }}
      />
      <div
        ref={barRef}
        data-theme="light"
        className={`fixed bottom-0 left-0 right-0 z-docked border-t-4 border-race-600 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 transition-[transform,visibility] duration-base ${isOpen ? "translate-y-0" : "invisible translate-y-full"}`}
      >
        <div className="page-wrap flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-2xl tabular-nums">
            {itemCount} ·{" "}
            <span className="font-display">{formatDollars(totalPrice)}</span>
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={onAdd}
              className="flex-1"
            >
              Add to cart
            </Button>
            <Button size="sm" onClick={onCheckout} className="flex-1">
              Checkout
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SelectionBar;
