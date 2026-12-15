import React from "react";

export default function OrdersLoading() {
  return (
    <div className="2xl:px-0 xs:px-6 py-8 max-w-[1312px] mx-auto animate-pulse">
      <div className="mb-8 flex justify-center">
        <div className="h-9 w-56 rounded-lg bg-slate-200" />
      </div>
      <div className="bg-white rounded-[var(--radius-card)] overflow-hidden shadow-sm">
        <div className="h-14 bg-indigo-200/70" />
        <div className="divide-y divide-slate-100 p-4 space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="pt-4 first:pt-0 grid grid-cols-5 gap-4 items-center">
              <div className="h-5 w-28 rounded bg-slate-200" />
              <div className="h-5 w-24 mx-auto rounded bg-slate-100" />
              <div className="h-5 w-16 mx-auto rounded bg-slate-200" />
              <div className="h-7 w-24 mx-auto rounded-full bg-indigo-100" />
              <div className="h-5 w-14 mx-auto rounded bg-indigo-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
