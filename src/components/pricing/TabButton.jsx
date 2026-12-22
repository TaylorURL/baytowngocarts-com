const TabButton = ({ id, label, panelId, isActive, onSelect }) => (
  <button
    type="button"
    role="tab"
    id={id}
    aria-selected={isActive}
    aria-controls={isActive ? panelId : undefined}
    onClick={onSelect}
    className="min-h-14 flex-1 whitespace-nowrap border-b-4 border-transparent px-1 text-base font-semibold text-[var(--fg-muted)] hover:text-chalk aria-selected:border-race-600 aria-selected:text-chalk sm:flex-none sm:px-6 sm:text-lg"
  >
    {label}
  </button>
);

export default TabButton;
