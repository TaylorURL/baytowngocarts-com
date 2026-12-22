import { useEffect, useRef, useState } from "react";

/* Quick taps inside this window are read out once, as where they ended. */
const SETTLE_MS = 500;

const quantityIn = (order, name) =>
  order.lines.find((line) => line.name === name)?.quantity;

const discountSentence = (before, now) => {
  if (before === now) return null;
  return now ? `${now} applied.` : `${before} removed.`;
};

/* `touched` maps each changed line to whether its count was typed: the field already reads out a typed count. */
const describe = (order, touched, discountBefore) => {
  const changes = [...touched].map(([name, wasTyped]) => {
    const quantity = quantityIn(order, name);
    if (quantity === undefined) return `${name} removed.`;
    return wasTyped ? null : `${name}: ${quantity}.`;
  });
  const rest = order.lines.length
    ? [
        `${order.itemCount}, ${order.total}.`,
        discountSentence(discountBefore, order.discount),
      ]
    : ["Your cart is empty."];
  return [...changes, ...rest].filter(Boolean).join(" ");
};

/* Reads each change to an order out once. `order` is { lines: [{ name, quantity }], itemCount, total,
   discount, typedName }, worded as on screen, or null while it is still loading. The first order is the
   page as it loaded, so it stays silent. */
const OrderStatus = ({ order }) => {
  const memory = useRef(null);
  const [message, setMessage] = useState("");
  const key = JSON.stringify(order ?? null);

  useEffect(() => {
    const now = JSON.parse(key);
    if (!now) return undefined;
    if (!memory.current) {
      memory.current = { seen: now, spoken: now, touched: new Map() };
      return undefined;
    }
    const { seen, spoken, touched } = memory.current;
    [...seen.lines, ...now.lines].forEach(({ name }) => {
      if (quantityIn(seen, name) !== quantityIn(now, name)) {
        touched.set(name, now.typedName === name);
      }
    });
    memory.current.seen = now;
    if (!touched.size && spoken.discount === now.discount) return undefined;

    /* Emptied first, so the same words twice in a row are still a change. */
    setMessage("");
    const timer = setTimeout(() => {
      setMessage(describe(now, touched, spoken.discount));
      memory.current = { seen: now, spoken: now, touched: new Map() };
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [key]);

  return (
    <p role="status" className="sr-only">
      {message}
    </p>
  );
};

export default OrderStatus;
