import { useState } from "react";
import Icon from "../ui/Icon.jsx";

/* A password box with its own show and hide button; `noun` is what the button's label calls it. */
const PasswordInput = ({ noun = "password", ...input }) => {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        {...input}
        type={shown ? "text" : "password"}
        required
        className="w-full rounded-md border-2 py-2.5 pl-4 pr-14"
      />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-label={`${shown ? "Hide" : "Show"} ${noun}`}
        aria-pressed={shown}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg-default)]"
      >
        <Icon name={shown ? "eye-off" : "eye"} className="h-5 w-5" />
      </button>
    </div>
  );
};

export default PasswordInput;
