import React from "react";

export default function Loading() {
  return (
    <div className="animate-pulse">
      {/* Hero + Booking Bar Skeleton */}
      <div className="bg-[#FFFDF9] pb-10">
        <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pt-8 pb-14">
            <div className="lg:col-span-5 space-y-4">
              <div className="h-10 w-4/5 rounded-lg bg-slate-200" />
              <div className="h-10 w-3/5 rounded-lg bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-5/6 rounded bg-slate-100" />
              <div className="h-5 w-24 rounded bg-teal-100 mt-4" />
            </div>
            <div className="lg:col-span-7 flex justify-end">
              <div className="w-full sm:w-[86%] h-[220px] sm:h-[320px] rounded-[28px] bg-orange-200/70" />
            </div>
          </div>

          <div className="-mt-10 bg-white rounded-[var(--radius-card)] shadow-sm border border-[#F3E5D8] p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 space-y-3">
                <div className="h-10 rounded-[var(--radius-input)] bg-slate-100" />
                <div className="h-10 rounded-[var(--radius-input)] bg-slate-100" />
              </div>
              <div className="lg:col-span-4 space-y-3">
                <div className="h-10 rounded-[var(--radius-input)] bg-slate-100" />
                <div className="h-10 rounded-[var(--radius-input)] bg-slate-100" />
              </div>
              <div className="lg:col-span-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-14 rounded-[var(--radius-input)] bg-orange-100/80" />
                  <div className="h-14 rounded-[var(--radius-input)] bg-slate-100" />
                </div>
                <div className="h-10 rounded-[var(--radius-btn)] bg-teal-200/80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section skeleton */}
      <div className="max-w-[1312px] mx-auto py-8 px-4 sm:px-6 1xl:px-0">
        <div className="app-section-box p-4 sm:p-6">
          <div className="flex justify-between items-center mb-5">
            <div className="h-6 w-40 rounded-md bg-orange-200/60" />
            <div className="h-5 w-20 rounded-md bg-teal-100" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="p-5 bg-white rounded-[var(--radius-card)] space-y-4 shadow-sm"
              >
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-[135px] w-full rounded-[var(--radius-inner)] bg-slate-100" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-6 w-20 rounded bg-slate-200" />
                  <div className="h-8 w-24 rounded-[var(--radius-btn)] bg-orange-200/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
