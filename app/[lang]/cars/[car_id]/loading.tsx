import React from "react";

export default function CarDetailLoading() {
  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-8 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Gallery skeleton */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="w-full h-[260px] sm:h-[360px] lg:h-[400px] bg-white rounded-[var(--radius-card)] shadow-sm" />
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="aspect-[16/10] w-full rounded-[var(--radius-inner)] bg-white shadow-sm"
              />
            ))}
          </div>
        </div>

        {/* Info card skeleton */}
        <div className="lg:col-span-5 p-6 sm:p-7 bg-white rounded-[var(--radius-card)] shadow-sm flex flex-col gap-5">
          <div className="space-y-3">
            <div className="h-5 w-20 rounded-full bg-indigo-100" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-100" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-[var(--radius-inner)] bg-slate-100"
              />
            ))}
          </div>
          <div className="mt-auto pt-5 border-t border-slate-100 flex justify-between items-center">
            <div className="h-8 w-28 rounded bg-slate-200" />
            <div className="h-10 w-32 rounded-[var(--radius-btn)] bg-indigo-200/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
