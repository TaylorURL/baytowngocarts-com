import useOpening from "../../hooks/hours/useOpening.js";

/* Tonight's state once the page is live; the standing days until then. The box holds
   two lines on a phone, so the longer holiday line moves nothing when it arrives. */
const OpenState = ({ className = "" }) => {
  const opening = useOpening();
  return (
    <p
      className={`flex min-h-12 gap-2.5 text-base font-semibold sm:min-h-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`mt-[0.45rem] h-2.5 w-2.5 flex-none rounded-full ${opening?.isOpen ? "bg-green-500" : "bg-race-500"}`}
      />
      {opening ? opening.text : "Open Friday to Sunday"}
    </p>
  );
};

export default OpenState;
