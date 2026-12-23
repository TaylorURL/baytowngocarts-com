import Icon from "./Icon.jsx";

const STATUS_CONFIG = {
  completed: {
    className: "bg-green-50 text-green-700",
    label: "Paid",
    icon: "check-circle",
  },
  pending: {
    className: "bg-caution-100 text-caution-700",
    label: "Pending",
    icon: "clock",
  },
};

const FALLBACK_CONFIG = {
  className: "bg-race-100 text-race-700",
  label: null,
  icon: "alert-circle",
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] ?? FALLBACK_CONFIG;
  return (
    <span
      className={`inline-flex items-center rounded-md font-semibold px-2 py-0.5 text-sm gap-1.5 ${config.className}`}
    >
      <Icon name={config.icon} className="h-3.5 w-3.5" />
      {config.label ?? status}
    </span>
  );
};

export default StatusBadge;
