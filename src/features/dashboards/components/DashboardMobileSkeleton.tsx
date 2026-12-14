import Skeleton from "react-loading-skeleton";

export default function DashboardMobileSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/70 pb-8">
      {/* Hero Skeleton */}
      <div className="px-4 pt-8 pb-6 bg-slate-900 rounded-b-3xl">
        <div className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton width={80} height={12} baseColor="#1e293b" highlightColor="#334155" />
              <Skeleton width={120} height={18} baseColor="#1e293b" highlightColor="#334155" />
            </div>
            <Skeleton width={100} height={28} borderRadius={999} baseColor="#1e293b" highlightColor="#334155" />
          </div>

          <div>
            <Skeleton width={70} height={12} baseColor="#1e293b" highlightColor="#334155" />
            <Skeleton width={200} height={30} baseColor="#1e293b" highlightColor="#334155" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
            <Skeleton height={56} borderRadius={16} baseColor="#1e293b" highlightColor="#334155" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex flex-col gap-4 px-4 pt-4">
        <div className="flex flex-col gap-2">
          <Skeleton width={130} height={16} />
          <div className="flex gap-2.5 overflow-hidden">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="min-w-[170px] p-3.5 bg-white rounded-2xl border border-slate-200/80"
              >
                <div className="flex items-center gap-2">
                  <Skeleton width={32} height={32} borderRadius={12} />
                  <Skeleton width={70} height={14} />
                </div>
                <div className="mt-2 pt-2 border-t border-slate-100">
                  <Skeleton width={100} height={16} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex justify-between items-center">
            <Skeleton width={130} height={18} />
            <Skeleton width={120} height={30} borderRadius={12} />
          </div>
          <Skeleton className="mt-4" height={200} borderRadius={12} />
        </section>

        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          {Array.from({ length: 5 }).map((_, index) => (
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
