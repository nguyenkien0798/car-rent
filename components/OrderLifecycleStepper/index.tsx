"use client";

import React from "react";
import CheckIcon from "@mui/icons-material/Check";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import dayjs from "dayjs";
import {
  LIFECYCLE_STEPS,
  OrderStatus,
  getContractStatusMeta,
  getDepositStatusMeta,
  getOrderStatusLabel,
} from "@/utils/orderLifecycle";

export interface OrderLifecycleStepperProps {
  status: string;
  isVi: boolean;
  createdAt?: string | null;
  confirmedAt?: string | null;
  pickedUpAt?: string | null;
  returnedAt?: string | null;
  completedAt?: string | null;
  contractStatus?: string | null;
  hasPickupHandover?: boolean;
  hasReturnHandover?: boolean;
  depositStatus?: string | null;
  depositAmount?: number | null;
}

const STEP_INDEX: Record<string, number> = {
  open: 0,
  pending: 0,
  paid: 1,
  confirmed: 2,
  picked_up: 3,
  returned: 4,
  completed: 5,
};

const formatStepTime = (val?: string | null) => {
  if (!val) return null;
  const parsed = dayjs(val);
  return parsed.isValid() ? parsed.format("DD/MM HH:mm") : val;
};

export default function OrderLifecycleStepper({
  status,
  isVi,
  createdAt,
  confirmedAt,
  pickedUpAt,
  returnedAt,
  completedAt,
  contractStatus,
  hasPickupHandover,
  hasReturnHandover,
  depositStatus,
  depositAmount,
}: OrderLifecycleStepperProps) {
  const isCancelled = status === "cancelled";
  const currentIdx = STEP_INDEX[status] ?? 0;

  const stepTimestamps: Partial<Record<OrderStatus, string | null>> = {
    pending: formatStepTime(createdAt),
    confirmed: formatStepTime(confirmedAt),
    picked_up: formatStepTime(pickedUpAt),
    returned: formatStepTime(returnedAt),
    completed: formatStepTime(completedAt),
  };

  const contractMeta = getContractStatusMeta(contractStatus, isVi);
  const depositMeta = getDepositStatusMeta(depositStatus, isVi);

  return (
    <div className="mt-6 p-4 sm:p-5 rounded-[var(--radius-card)] bg-[#FAF8F5] border border-[#F3EAE2]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-[14px] font-bold text-[#2B2D33]">
          {isVi ? "Tiến trình đơn thuê xe" : "Rental Progress"}
        </p>

        {/* Quick Status Badges: Contract / Handover / Deposit */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border ${contractMeta.badgeCls}`}
          >
            <DescriptionOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>{contractMeta.label}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border ${
              hasPickupHandover && hasReturnHandover
                ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                : hasPickupHandover
                  ? "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                  : "bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]"
            }`}
          >
            <FactCheckOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>
              {hasPickupHandover && hasReturnHandover
                ? isVi
                  ? "Đủ biên bản Giao & Trả"
                  : "Pickup & Return Done"
                : hasPickupHandover
                  ? isVi
                    ? "Đã lập biên bản giao xe"
                    : "Pickup Done"
                  : isVi
                    ? "Chưa lập biên bản"
                    : "No Handover Yet"}
            </span>
          </span>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border ${depositMeta.badgeCls}`}
          >
            <AccountBalanceWalletOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>
              {depositMeta.label}
              {(depositAmount ?? 0) > 0
                ? ` ($${Number(depositAmount).toLocaleString()})`
                : ""}
            </span>
          </span>
        </div>
      </div>

      {isCancelled ? (
        <div className="flex items-center gap-3 p-3.5 rounded-[var(--radius-inner)] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
          <CancelOutlinedIcon sx={{ fontSize: "22px" }} />
          <div>
            <p className="text-[13.5px] font-bold">
              {isVi ? "Đơn thuê xe đã bị hủy" : "This rental order was cancelled"}
            </p>
            <p className="text-[12px] text-[#991B1B]">
              {isVi
                ? "Nếu bạn đã thanh toán hoặc đặt cọc, vui lòng liên hệ hỗ trợ để kiểm tra hoàn tiền."
                : "If you already paid or placed a deposit, please contact support regarding refunds."}
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto no-scrollbar pb-1">
          <div className="min-w-[600px] grid grid-cols-6 gap-2 relative">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const isDone = idx < currentIdx || status === "completed";
              const isCurrent = idx === currentIdx && status !== "completed";
              const timeStr = stepTimestamps[step];
              const stepLabel =
                idx === 0 && status === "open"
                  ? getOrderStatusLabel("open", isVi)
                  : getOrderStatusLabel(step, isVi);

              return (
                <div
                  key={step}
                  className="flex flex-col items-center text-center relative"
                >
                  {/* Connector line */}
                  {idx < LIFECYCLE_STEPS.length - 1 && (
                    <div
                      className={`hidden sm:block absolute top-[15px] left-[55%] w-[90%] h-[2px] z-0 ${
                        idx < currentIdx ? "bg-[#139BA4]" : "bg-zinc-200"
                      }`}
                    />
                  )}

                  {/* Circle */}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold border-2 transition-all ${
                      isDone
                        ? "bg-[#139BA4] border-[#139BA4] text-white"
                        : isCurrent
                          ? "bg-[#EA6A1F] border-[#EA6A1F] text-white shadow-[0_0_0_4px_rgba(234,106,31,0.18)]"
                          : "bg-white border-zinc-300 text-zinc-400"
                    }`}
                  >
                    {isDone ? (
                      <CheckIcon sx={{ fontSize: "16px" }} />
                    ) : (
                      idx + 1
                    )}
                  </div>

                  {/* Label */}
                  <p
                    className={`mt-2 text-[12px] leading-tight ${
                      isCurrent
                        ? "font-extrabold text-[#EA6A1F]"
                        : isDone
                          ? "font-bold text-[#0E7C84]"
                          : "font-medium text-[#6B7280]"
                    }`}
                  >
                    {stepLabel}
                  </p>

                  {/* Timestamp */}
                  {timeStr && (
                    <p className="mt-0.5 text-[10.5px] text-[#6B7280]">
                      {timeStr}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
