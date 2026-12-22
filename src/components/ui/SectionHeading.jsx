const SectionHeading = ({ id, title, children, className = "" }) => (
  <div className={className}>
    <h2 id={id} className="text-section">
      {title}
    </h2>
    {children && (
      <p className="mt-3 lg:mt-5 max-w-[36rem] text-lg leading-relaxed text-[var(--fg-muted)]">
        {children}
      </p>
    )}
  </div>
);

export default SectionHeading;
