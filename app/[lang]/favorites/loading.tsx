import React from "react";

export default function FavoritesLoading() {
  return (
    <div className="max-w-[1312px] mx-auto py-8 px-4 sm:px-6 1xl:px-0 animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <div className="h-5 w-20 rounded bg-slate-200" />
        <div className="h-5 w-16 rounded bg-slate-200" />
      </div>
      <div className="mb-8 flex justify-center">
        <div className="h-8 w-44 rounded-lg bg-slate-200" />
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
              <div className="h-8 w-24 rounded-[var(--radius-btn)] bg-indigo-200/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
