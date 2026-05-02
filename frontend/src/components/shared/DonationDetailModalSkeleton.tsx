import { Skeleton } from "@/components/ui/skeleton";

const DonationDetailModalSkeleton = () => {
  return (
    <div className="max-w-5xl w-[95vw] p-0 overflow-hidden rounded-xl bg-[#111315] border border-[#262C35] shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
        {/* Left side - Image skeleton */}
        <div className="bg-[#171A1C] flex flex-col">
          <Skeleton className="w-full min-h-[500px] rounded-none" />
        </div>

        {/* Right side - Details skeleton */}
        <div className="bg-[#171A1C] p-6 flex flex-col">
          <div className="space-y-4 flex-1">
            {/* Title skeleton */}
            <Skeleton className="h-8 w-3/4 mb-2" />
            
            {/* Badges skeleton */}
            <div className="flex gap-2 flex-wrap mb-4">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>

            {/* Details skeletons */}
            <div className="space-y-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-6 w-32" />
            </div>

            <div className="space-y-1">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-40" />
            </div>

            <div className="space-y-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-6 w-full" />
            </div>

            <div className="space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>

          {/* Action buttons skeleton */}
          <div className="mt-6 pt-4 border-t border-[#262C35] space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-10 flex-1 rounded-lg" />
              <Skeleton className="h-10 flex-1 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationDetailModalSkeleton;

