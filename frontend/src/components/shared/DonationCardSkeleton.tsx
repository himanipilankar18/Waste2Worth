import { Skeleton } from "@/components/ui/skeleton";

const DonationCardSkeleton = () => {
  return (
    <div className="bg-[#171A1C] border border-[#262C35] rounded-xl shadow-md flex flex-col overflow-hidden h-full">
      {/* Image skeleton */}
      <Skeleton className="w-full h-40 rounded-t-xl" />

      <div className="flex flex-col justify-between h-full p-3">
        {/* Title skeleton */}
        <Skeleton className="h-5 w-3/4 mb-2" />

        {/* Chips row skeleton */}
        <div className="flex gap-2 flex-wrap mb-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>

        {/* City skeleton */}
        <Skeleton className="h-4 w-24 mb-3" />

        {/* Button skeleton */}
        <Skeleton className="h-9 w-full rounded-xl mt-auto" />
      </div>
    </div>
  );
};

export default DonationCardSkeleton;

