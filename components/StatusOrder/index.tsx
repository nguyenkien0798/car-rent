import { getDictionary } from "@/get-dictionary";
import React from "react";
import {
  ORDER_STATUS_BADGE,
  OrderStatus,
  getOrderStatusLabel,
} from "@/utils/orderLifecycle";

export default function StatusOrder({
  status,
  dictionary,
}: {
  status: string;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  const isVi = dictionary?.common?.statusPaid !== "Paid";
  const badgeCls =
    ORDER_STATUS_BADGE[status as OrderStatus] ??
    "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]";

  return (
    <div className="flex justify-center">
      <span
        className={`inline-flex items-center justify-center min-w-[130px] py-1.5 px-3.5 rounded-full border text-[13px] font-bold ${badgeCls}`}
      >
        {getOrderStatusLabel(status, isVi)}
      </span>
    </div>
  );
}
