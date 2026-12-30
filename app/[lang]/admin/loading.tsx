import React from "react";

export default function AdminLoading() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 animate-pulse">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar skeleton */}
        <aside className="hidden lg:flex flex-col gap-3 w-[240px] shrink-0 bg-white rounded-2xl border border-black/[0.06] p-4 h-[520px]">
          <div className="h-7 w-32 rounded-lg bg-black/[0.08] mb-3" />
          {[...Array(7)].map((_, idx) => (
            <div key={idx} className="h-10 w-full rounded-xl bg-black/[0.05]" />
          ))}
        </aside>

        {/* Main admin area skeleton */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="h-8 w-48 rounded-lg bg-black/[0.08]" />
            <div className="h-10 w-32 rounded-xl bg-black/[0.06]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-black/[0.06] p-5 space-y-3"
              >
                <div className="h-4 w-24 rounded bg-black/[0.06]" />
                <div className="h-7 w-20 rounded bg-black/[0.08]" />
                <div className="h-3 w-16 rounded bg-black/[0.05]" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-black/[0.06] p-5 space-y-4">
            <div className="h-5 w-40 rounded bg-black/[0.08]" />
            {[...Array(5)].map((_, idx) => (
              <div
                key={idx}
                className="h-12 w-full rounded-xl bg-black/[0.04]"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
