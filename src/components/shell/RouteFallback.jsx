import Band from "../ui/Band.jsx";
import { Skeleton, SkeletonRegion } from "../ui/Skeleton.jsx";

/* The box PageHero opens with, so nothing on screen moves when the page's chunk arrives. */
const RouteFallback = () => (
  <SkeletonRegion label="Loading page">
    <Band className="">
      <div className="page-wrap py-10 lg:py-14">
        <Skeleton className="mb-4 h-6 w-32" />
        <Skeleton className="h-[clamp(2.75rem,6.2vw,5.5rem)] w-full max-w-xl" />
        <Skeleton className="mt-4 h-7 w-full max-w-md" />
      </div>
    </Band>
    <div className="page-wrap min-h-dvh py-16">
      <Skeleton className="h-10 w-full max-w-sm" />
      <Skeleton className="mt-6 h-6 w-full max-w-md" />
    </div>
  </SkeletonRegion>
);

export default RouteFallback;
