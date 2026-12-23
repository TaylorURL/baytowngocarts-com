/* One product as a ruled row: name and price on top, detail and controls under them. */
const OrderLine = ({ name, detail, price, children }) => (
  <li className="border-t border-[var(--border-default)] py-5">
    <div className="flex items-baseline justify-between gap-4">
      <h3 className="text-2xl leading-tight">{name}</h3>
      <p className="font-display text-2xl leading-none tabular-nums">{price}</p>
    </div>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p className="min-w-[10rem] flex-1 leading-snug text-[var(--fg-muted)]">
        {detail}
      </p>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  </li>
);

export default OrderLine;
