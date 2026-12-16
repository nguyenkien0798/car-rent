import React from "react";

export default function ProfileLoading() {
  return (
    <div className="max-w-[960px] mx-auto py-8 px-4 sm:px-6 space-y-6 animate-pulse">
      <div className="h-9 w-48 rounded-lg bg-slate-200" />
      <div className="p-6 sm:p-8 bg-white rounded-[var(--radius-card)] shadow-sm space-y-6">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-orange-100 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-6 w-48 rounded bg-slate-200" />
            <div className="h-4 w-56 rounded bg-slate-100" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-11 rounded-[var(--radius-input)] bg-slate-100" />
          <div className="h-11 rounded-[var(--radius-input)] bg-slate-100" />
          <div className="sm:col-span-2 h-11 rounded-[var(--radius-input)] bg-slate-100" />
        </div>
      </div>
      <div className="p-6 sm:p-8 bg-white rounded-[var(--radius-card)] shadow-sm space-y-5">
        <div className="h-6 w-40 rounded bg-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-11 rounded-[var(--radius-input)] bg-slate-100" />
          <div className="h-11 rounded-[var(--radius-input)] bg-slate-100" />
          <div className="h-11 rounded-[var(--radius-input)] bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
