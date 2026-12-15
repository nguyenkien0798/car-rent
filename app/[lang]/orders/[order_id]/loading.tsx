import React from "react";

export default function OrderDetailLoading() {
  return (
    <div className="max-w-[1312px] mx-auto py-[32px] animate-pulse">
      <div className="xs:m-6 1xl:m-0 p-6 bg-white rounded-[var(--radius-card)] shadow-sm">
        <div className="h-5 w-20 rounded bg-slate-200" />
        <div className="my-8 flex flex-col items-center gap-2">
          <div className="h-8 w-56 rounded bg-slate-200" />
          <div className="h-5 w-24 rounded bg-slate-100" />
        </div>
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-[140px] h-[110px] rounded-[var(--radius-inner)] bg-slate-100" />
            <div className="space-y-2">
              <div className="h-6 w-44 rounded bg-slate-200" />
              <div className="h-5 w-20 rounded bg-slate-100" />
            </div>
          </div>
          <div className="flex gap-12">
            <div className="space-y-3">
              <div className="h-5 w-24 rounded bg-slate-200" />
              <div className="h-4 w-36 rounded bg-slate-100" />
            </div>
            <div className="space-y-3">
              <div className="h-5 w-24 rounded bg-slate-200" />
              <div className="h-4 w-36 rounded bg-slate-100" />
            </div>
          </div>
        </div>
        <div className="my-8 h-[1px] bg-slate-100" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-5 w-32 rounded bg-slate-100" />
              <div className="h-5 w-44 rounded bg-slate-200" />
            </div>
          ))}
        </div>
        <div className="my-8 h-[1px] bg-slate-100" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-5 w-32 rounded bg-slate-100" />
              <div className="h-5 w-24 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
