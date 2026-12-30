import React from "react";

export default function LoginLoading() {
  return (
    <div className="py-[32px] px-4">
      <div className="xs:w-[350px] xm:w-[410px] sm:w-[600px] lg:w-[650px] mx-auto p-8 bg-white rounded-[20px] shadow-cardCar animate-pulse space-y-6">
        <div className="h-10 w-44 mx-auto rounded-lg bg-black/[0.08]" />
        <div className="lg:w-[500px] mx-auto px-[24px] space-y-5">
          <div className="space-y-2">
            <div className="h-4 w-20 rounded bg-black/[0.06]" />
            <div className="h-12 w-full rounded-lg bg-black/[0.05]" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 rounded bg-black/[0.06]" />
            <div className="h-12 w-full rounded-lg bg-black/[0.05]" />
          </div>
          <div className="flex justify-end">
            <div className="h-4 w-28 rounded bg-black/[0.05]" />
          </div>
          <div className="h-[var(--btn-height-lg)] w-full rounded-[var(--radius-btn)] bg-black/[0.08]" />
          <div className="h-4 w-56 mx-auto rounded bg-black/[0.05]" />
        </div>
      </div>
    </div>
  );
}
