import useOpening from "../../hooks/hours/useOpening.js";

/* Tonight's state once the page is live; the standing days until then, in the same box. */
const OpenState = ({ className = "" }) => {
  const opening = useOpening();
  return (
    <p
      className={`flex items-center gap-2.5 text-base font-semibold ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 flex-none rounded-full ${opening?.isOpen ? "bg-green-500" : "bg-race-500"}`}
      />
      {opening ? opening.text : "Open Friday to Sunday"}
    </p>
  );
};

export default OpenState;
