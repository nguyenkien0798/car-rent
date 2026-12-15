import React from "react";

export default function PaymentLoading() {
  return (
    <div className="max-w-[1312px] mx-auto py-8 px-4 sm:px-6 1xl:px-0 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Left forms skeleton */}
        <div className="lg:col-span-8 space-y-6">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="p-6 bg-white rounded-[var(--radius-card)] shadow-sm space-y-5"
            >
              <div className="flex justify-between">
                <div className="space-y-2">
                  <div className="h-6 w-40 rounded bg-slate-200" />
                  <div className="h-4 w-60 rounded bg-slate-100" />
                </div>
                <div className="h-4 w-20 rounded bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-12 rounded-[var(--radius-input)] bg-slate-100" />
                <div className="h-12 rounded-[var(--radius-input)] bg-slate-100" />
                <div className="h-12 rounded-[var(--radius-input)] bg-slate-100" />
                <div className="h-12 rounded-[var(--radius-input)] bg-slate-100" />
              </div>
            </div>
          ))}
        </div>

        {/* Right summary skeleton */}
        <div className="lg:col-span-4">
          <div className="p-6 bg-white rounded-[var(--radius-card)] shadow-sm space-y-5">
            <div className="space-y-2">
              <div className="h-6 w-40 rounded bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-100" />
            </div>
            <div className="flex items-center gap-4">
              <div className="w-[120px] h-[90px] rounded-[var(--radius-inner)] bg-slate-100 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-[1px] bg-slate-100" />
            <div className="space-y-3">
              <div className="flex justify-between">
                <div className="h-4 w-20 rounded bg-slate-100" />
                <div className="h-4 w-16 rounded bg-slate-200" />
              </div>
              <div className="flex justify-between">
                <div className="h-4 w-16 rounded bg-slate-100" />
                <div className="h-4 w-12 rounded bg-slate-200" />
              </div>
              <div className="h-12 w-full rounded-[var(--radius-input)] bg-slate-100" />
              <div className="flex justify-between pt-2">
                <div className="h-6 w-28 rounded bg-slate-200" />
                <div className="h-7 w-20 rounded bg-indigo-200/70" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
