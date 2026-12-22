/* Prices as ruled rows. Each row is { key, label, detail, price, action }. `columns` names every column;
   on phones a table with actions moves the detail under the label to leave the action its room. */
const PriceTable = ({ caption, columns, rows }) => {
  const hasActions = rows.some(({ action }) => action);
  const detailCell = hasActions ? "hidden sm:table-cell" : "";
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-[0.9375rem] text-[var(--fg-muted)]">
          {columns.map((column, index) => (
            <th
              key={column}
              scope="col"
              className={`pb-3 font-semibold ${index ? "text-right" : ""} ${index === 1 ? detailCell : ""}`}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, label, detail, price, action }) => (
          <tr key={key} className="border-t border-[var(--border-default)]">
            <th
              scope="row"
              className="py-2.5 pr-3 font-semibold sm:py-3 sm:text-lg"
            >
              {label}
              {hasActions && (
                <span className="block text-[0.9375rem] font-normal text-[var(--fg-muted)] sm:hidden">
                  {detail}
                </span>
              )}
            </th>
            <td
              className={`py-2.5 text-right text-[0.9375rem] tabular-nums sm:py-3 sm:text-base text-[var(--fg-muted)] ${detailCell}`}
            >
              {detail}
            </td>
            <td className="whitespace-nowrap py-2.5 pl-4 sm:py-3 text-right font-display text-2xl leading-none sm:pl-8">
              {price}
            </td>
            {hasActions && (
              <td className="w-px whitespace-nowrap py-2 pl-3 text-right sm:pl-8">
                {action}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default PriceTable;
