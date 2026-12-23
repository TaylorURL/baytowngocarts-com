const STAR =
  "M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7z";

/* A rating out of 5. */
const Stars = ({ value }) => (
  <span className="inline-flex gap-0.5">
    <span className="sr-only">{value} out of 5 stars</span>
    {[1, 2, 3, 4, 5].map((place) => (
      <svg
        key={place}
        viewBox="0 0 24 24"
        aria-hidden="true"
        strokeWidth="1.5"
        className={`h-5 w-5 stroke-current ${place <= value ? "fill-current" : "fill-none"}`}
      >
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

export default Stars;
