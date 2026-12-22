/* Prices as ruled rows. Each row is { key, label, detail, price }. */
const PriceTable = ({ caption, columns, rows }) => (
  <table className="w-full border-collapse text-left">
    <caption className="sr-only">{caption}</caption>
    <thead>
      <tr className="text-sm text-[var(--fg-muted)]">
        {columns.map((column, index) => (
          <th
            key={column}
            scope="col"
            className={`pb-3 font-semibold ${index ? "text-right" : ""}`}
          >
            {column}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(({ key, label, detail, price }) => (
        <tr key={key} className="border-t border-[var(--border-default)]">
          <th
            scope="row"
            className="whitespace-nowrap py-3 pr-3 text-lg font-semibold"
          >
            {label}
          </th>
          <td className="py-3 text-right tabular-nums text-[var(--fg-muted)]">
            {detail}
          </td>
          <td className="w-28 py-3 text-right font-display text-2xl leading-none sm:w-36">
            {price}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export default PriceTable;
