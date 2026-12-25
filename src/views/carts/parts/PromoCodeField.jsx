import { useEffect, useRef, useState } from "react";
import Button from "../../../components/ui/Button.jsx";

export default function PromoCodeField({
  promoCode,
  promo,
  onApply,
  onRemove,
}) {
  const [draft, setDraft] = useState("");
  /* A code that was just entered and isn't coming off is read out once. OrderStatus reads out one that is. */
  const [refusal, setRefusal] = useState("");
  const isAwaited = useRef(false);
  const submit = (e) => {
    e.preventDefault();
    if (draft.trim()) {
      isAwaited.current = true;
      setRefusal("");
      onApply(draft);
    }
    setDraft("");
  };
  useEffect(() => {
    if (!isAwaited.current || !promo.message || promo.status === "checking")
      return;
    isAwaited.current = false;
    if (promo.status !== "valid") setRefusal(promo.message);
  }, [promo.status, promo.message]);
  const announcement = (
    <p role="alert" className="sr-only">
      {refusal}
    </p>
  );
  if (promoCode) {
    const tone =
      promo.status === "valid"
        ? "text-green-700"
        : promo.status === "checking"
          ? "text-[var(--fg-muted)]"
          : "text-race-700";
    return (
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Code {promoCode}</p>
          {promo.message && <p className={tone}>{promo.message}</p>}
        </div>
        <button
          type="button"
          onClick={() => {
            setRefusal("");
            onRemove();
          }}
          className="-mt-2 min-h-11 pl-3 font-semibold underline underline-offset-4"
        >
          Remove
        </button>
        {announcement}
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap gap-x-2 gap-y-1.5">
      <label htmlFor="promo-code" className="w-full font-semibold">
        Promo code
      </label>
      <input
        id="promo-code"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        autoComplete="off"
        className="min-w-0 flex-1 rounded-md border-2 px-3 uppercase"
      />
      <Button type="submit" variant="secondary" size="sm">
        Apply
      </Button>
      {announcement}
    </form>
  );
}
