/* Placeholders on the same box as the content, so nothing moves when it loads.
   Blocks are hidden from screen readers; the region announces the wait once. */

export const Skeleton = ({ className = "" }) => (
  <span
    aria-hidden="true"
    className={`skeleton block rounded-sm placeholder-pulse ${className}`}
  />
);

export const SkeletonRegion = ({ label, children, className = "" }) => (
  <div role="status" aria-busy="true" aria-live="polite" className={className}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

/* Same box as StatCard. */
export const StatCardSkeleton = () => (
  <div className="bg-white rounded-lg p-6 shadow-track border border-asphalt-200">
    <div className="flex items-center gap-4">
      <Skeleton className="h-12 w-12 rounded-md" />
      <div className="flex-1">
        <Skeleton className="h-3 w-24 mb-2" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  </div>
);

export const ListPanelSkeleton = ({ rows = 5 }) => (
  <div className="bg-white rounded-lg p-6 shadow-track border border-asphalt-200">
    <Skeleton className="h-5 w-40 mb-4" />
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-5 w-full" />
      ))}
    </div>
  </div>
);
