import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function TransactionMobileSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* Monochrome Header Skeleton */}
      <div className="bg-slate-900 px-4 pt-2 pb-6 rounded-b-3xl">
        <div className="flex flex-col gap-4">
          <Skeleton height={48} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
          </div>
        </div>
      </div>

      {/* Search & Filter Skeleton */}
      <div className="px-4 pt-4 flex flex-col gap-2.5">
        <Skeleton height={40} borderRadius={12} />
        <div className="flex gap-2 overflow-hidden">
          <Skeleton width={100} height={34} borderRadius={12} />
          <Skeleton width={120} height={34} borderRadius={12} />
          <Skeleton width={120} height={34} borderRadius={12} />
        </div>
      </div>

      {/* List Skeleton */}
      <div className="px-4 pt-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="border-b border-slate-100 p-3.5">
              <div className="flex items-center gap-3">
                <Skeleton width={40} height={40} borderRadius={12} />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <Skeleton width={130} height={15} />
                    <Skeleton width={80} height={15} />
                  </div>
                  <Skeleton className="mt-1" width={90} height={12} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
