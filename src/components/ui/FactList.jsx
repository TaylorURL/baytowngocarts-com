/* Ruled label and value rows. Each item is { label, value }. */
const FactList = ({ items, className = "" }) => (
  <dl className={className}>
    {items.map(({ label, value }) => (
      <div
        key={label}
        className="grid grid-cols-[8.5rem_1fr] gap-4 border-t border-[var(--border-default)] py-3 lg:py-4 sm:grid-cols-[11rem_1fr]"
      >
        <dt className="font-semibold">{label}</dt>
        <dd className="text-[var(--fg-muted)]">{value}</dd>
      </div>
    ))}
  </dl>
);

export default FactList;
