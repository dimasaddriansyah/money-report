import Skeleton from "react-loading-skeleton";

export default function BudgetMobileSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* Hero Skeleton */}
      <div className="bg-slate-900 px-4 pt-8 pb-6 rounded-b-3xl">
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton width={90} height={16} baseColor="#1e293b" highlightColor="#334155" />
              <Skeleton width={150} height={12} baseColor="#1e293b" highlightColor="#334155" />
            </div>
            <Skeleton width={95} height={32} borderRadius={12} baseColor="#1e293b" highlightColor="#334155" />
          </div>

          <Skeleton height={48} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />

          <div className="flex justify-between items-center pt-1">
            <div>
              <Skeleton width={110} height={12} baseColor="#1e293b" highlightColor="#334155" />
              <Skeleton width={170} height={28} baseColor="#1e293b" highlightColor="#334155" />
            </div>
            <Skeleton width={70} height={30} borderRadius={12} baseColor="#1e293b" highlightColor="#334155" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex flex-col gap-4 px-4 pt-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <Skeleton width={140} height={16} />
          <div className="mt-3 space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton width={36} height={36} borderRadius={12} />
                  <div>
                    <Skeleton width={110} height={14} />
                    <Skeleton width={70} height={11} />
                  </div>
                </div>
                <Skeleton width={80} height={15} />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Skeleton width={40} height={40} borderRadius={12} />
                  <div>
                    <Skeleton width={120} height={14} />
                    <Skeleton width={80} height={11} />
                  </div>
                </div>
                <Skeleton width={45} height={20} borderRadius={6} />
              </div>
              <Skeleton height={8} borderRadius={999} />
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                <Skeleton height={26} />
                <Skeleton height={26} />
                <Skeleton height={26} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
