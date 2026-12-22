import useHydrated from "../../hooks/rendering/useHydrated.js";
import Icon from "../ui/Icon.jsx";

const STEP =
  "flex h-11 w-10 shrink-0 items-center justify-center hover:bg-[var(--border-default)] min-[375px]:w-11";
const COUNT = "h-11 w-8 text-center text-lg font-semibold tabular-nums";

/* Minus, count and plus in one box. With `onChange` the count is a field to type in; without it, it only shows.
   The served page draws it disabled: until the script is running, a tap or a typed count would be lost. */
const QuantityStepper = ({
  quantity,
  productName,
  onDecrement,
  onIncrement,
  onChange,
}) => {
  const isReady = useHydrated();
  return (
    <div className="inline-flex rounded-md border-2 border-[var(--border-strong)]">
      <button
        type="button"
        onClick={onDecrement}
        disabled={!isReady || quantity === 0}
        aria-label={`Decrease ${productName} quantity`}
        className={STEP}
      >
        <Icon name="minus" className="h-5 w-5" />
      </button>
      {onChange ? (
        <input
          type="number"
          min="0"
          inputMode="numeric"
          aria-label={`${productName} quantity`}
          value={quantity}
          disabled={!isReady}
          onChange={onChange}
          className={`${COUNT} !w-8 !min-h-0 !border-0 !bg-transparent !p-0 !text-inherit [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
        />
      ) : (
        <span className={`${COUNT} leading-[2.75rem]`} aria-live="polite">
          {quantity}
        </span>
      )}
      <button
        type="button"
        onClick={onIncrement}
        disabled={!isReady}
        aria-label={`Increase ${productName} quantity`}
        className={STEP}
      >
        <Icon name="plus" className="h-5 w-5" />
      </button>
    </div>
  );
};

export default QuantityStepper;
