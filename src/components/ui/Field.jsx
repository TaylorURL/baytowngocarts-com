import { cloneElement } from "react";

/* An error can land above the screen on a long form; one already in view stays put. */
const reveal = (node) => node?.scrollIntoView({ block: "nearest" });

/* A labelled field. Give it one input, select or textarea, or a function that takes the wiring
   when the control sits inside something else, such as a password box with its own button. */
const Field = ({ id, label, hint, error, children }) => {
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const wiring = {
    id,
    "aria-describedby":
      [errorId, hintId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? true : undefined,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-base font-semibold">
        {label}
      </label>
      {typeof children === "function"
        ? children(wiring)
        : cloneElement(children, wiring)}
      {/* The alert is heard as the error appears, the description on coming back to the field.
          A form that also moves focus there makes it heard twice. */}
      {error && (
        <p
          id={errorId}
          ref={reveal}
          role="alert"
          className="mt-1.5 text-base font-semibold text-[var(--fg-error)]"
        >
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="mt-1.5 text-base text-[var(--fg-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
};

export default Field;
