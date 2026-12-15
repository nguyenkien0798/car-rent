import React from "react";

export default function CategoryLoading() {
  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-6 sm:py-8 animate-pulse">
      <div className="flex items-start gap-6 lg:gap-7">
        {/* Sidebar skeleton */}
        <aside className="hidden mh:block w-[260px] xl:w-[280px] shrink-0 bg-white rounded-[var(--radius-card)] shadow-sm p-6 space-y-6">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="h-3.5 w-20 rounded bg-slate-200" />
              <div className="h-4 w-3/4 rounded bg-slate-100" />
              <div className="h-4 w-2/3 rounded bg-slate-100" />
              <div className="h-4 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </aside>

        {/* Main content skeleton */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="w-full h-[140px] bg-white rounded-[var(--radius-card)] shadow-sm mb-6" />
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="p-5 bg-white rounded-[var(--radius-card)] space-y-4 shadow-sm"
              >
                <div className="h-5 w-2/3 rounded bg-slate-200" />
                <div className="h-[135px] w-full rounded-[var(--radius-inner)] bg-slate-100" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-6 w-20 rounded bg-slate-200" />
                  <div className="h-8 w-24 rounded-[var(--radius-btn)] bg-indigo-200/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
