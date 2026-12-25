export type OrderStatus =
  | "open"
  | "pending"
  | "paid"
  | "confirmed"
  | "picked_up"
  | "returned"
  | "completed"
  | "cancelled";

export type DepositStatus =
  | "unpaid"
  | "held"
  | "partially_refunded"
  | "refunded"
  | "forfeited";

export type ContractStatus =
  | "draft"
  | "pending_signature"
  | "signed"
  | "void";

export type HandoverType = "pickup" | "return";

export type ExtraFeeType =
  | "late_return"
  | "excess_km"
  | "fuel_shortage"
  | "cleaning"
  | "damage"
  | "other";

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  open: ["paid", "cancelled"],
  pending: ["paid", "cancelled"],
  paid: ["confirmed", "cancelled"],
  confirmed: ["picked_up", "cancelled"],
  picked_up: ["returned"],
  returned: ["completed"],
  completed: [],
  cancelled: [],
};

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  "open",
  "pending",
  "paid",
  "confirmed",
  "picked_up",
  "returned",
  "completed",
  "cancelled",
];

export const LIFECYCLE_STEPS: OrderStatus[] = [
  "pending",
  "paid",
  "confirmed",
  "picked_up",
  "returned",
  "completed",
];

export const getOrderStatusLabel = (status: string, isVi: boolean): string => {
  const map: Record<string, { vi: string; en: string }> = {
    open: { vi: "Mới tạo", en: "Open" },
    pending: { vi: "Chờ thanh toán", en: "Pending" },
    paid: { vi: "Đã thanh toán", en: "Paid" },
    confirmed: { vi: "Đã xác nhận", en: "Confirmed" },
    picked_up: { vi: "Đã giao xe", en: "Picked Up" },
    returned: { vi: "Đã trả xe", en: "Returned" },
    completed: { vi: "Hoàn tất", en: "Completed" },
    cancelled: { vi: "Đã hủy", en: "Cancelled" },
  };
  const found = map[status];
  return found ? (isVi ? found.vi : found.en) : status;
};

export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  open: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  pending: "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA]",
  paid: "bg-[#E8F7F8] text-[#0E7C84] border-[#A7F3D0]",
  confirmed: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
  picked_up: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
  returned: "bg-[#F3E8FF] text-[#7E22CE] border-[#E9D5FF]",
  completed: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  cancelled: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};

export const getDepositStatusMeta = (
  status: string | null | undefined,
  isVi: boolean,
) => {
  const key = status || "unpaid";
  const map: Record<
    string,
    { label: string; badgeCls: string }
  > = {
    unpaid: {
      label: isVi ? "Chưa thu cọc" : "Unpaid",
      badgeCls: "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]",
    },
    held: {
      label: isVi ? "Đang giữ cọc" : "Held",
      badgeCls: "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA]",
    },
    partially_refunded: {
      label: isVi ? "Hoàn một phần" : "Partially Refunded",
      badgeCls: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    },
    refunded: {
      label: isVi ? "Đã hoàn cọc" : "Refunded",
      badgeCls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    },
    forfeited: {
      label: isVi ? "Khấu trừ toàn bộ" : "Forfeited",
      badgeCls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    },
  };
  return map[key] ?? map.unpaid;
};

export const getContractStatusMeta = (
  status: string | null | undefined,
  isVi: boolean,
) => {
  if (!status) {
    return {
      label: isVi ? "Chưa tạo HĐ" : "No Contract",
      badgeCls: "bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]",
    };
  }
  const map: Record<string, { label: string; badgeCls: string }> = {
    draft: {
      label: isVi ? "Bản nháp" : "Draft",
      badgeCls: "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]",
    },
    pending_signature: {
      label: isVi ? "Chờ khách ký" : "Pending Signature",
      badgeCls: "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA]",
    },
    signed: {
      label: isVi ? "Đã ký HĐ" : "Signed",
      badgeCls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    },
    void: {
      label: isVi ? "Đã hủy HĐ" : "Void",
      badgeCls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    },
  };
  return (
    map[status] ?? {
      label: status,
      badgeCls: "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]",
    }
  );
};

export const EXTRA_FEE_OPTIONS: {
  value: ExtraFeeType;
  vi: string;
  en: string;
}[] = [
  { value: "late_return", vi: "Trả xe trễ giờ", en: "Late Return" },
  { value: "excess_km", vi: "Vượt giới hạn km", en: "Excess Mileage" },
  { value: "fuel_shortage", vi: "Thiếu nhiên liệu", en: "Fuel Shortage" },
  { value: "cleaning", vi: "Phí vệ sinh", en: "Cleaning Fee" },
  { value: "damage", vi: "Hư hại / Trầy xước", en: "Damage / Scratches" },
  { value: "other", vi: "Phụ phí khác", en: "Other Fee" },
];

export const getExtraFeeLabel = (type: string, isVi: boolean): string => {
  const found = EXTRA_FEE_OPTIONS.find((opt) => opt.value === type);
  return found ? (isVi ? found.vi : found.en) : type;
};

export const getTransitionGuard = (
  order: {
    status: string;
    has_pickup_handover?: boolean;
    has_return_handover?: boolean;
    contract_status?: string | null;
  },
  nextStatus: OrderStatus,
  isVi: boolean,
): { allowed: boolean; reason?: string } => {
  if (nextStatus === "picked_up") {
    const missing: string[] = [];
    if (order.contract_status !== "signed") {
      missing.push(isVi ? "khách chưa ký hợp đồng" : "contract not signed");
    }
    if (!order.has_pickup_handover) {
      missing.push(
        isVi ? "chưa có biên bản giao xe" : "pickup handover missing",
      );
    }
    if (missing.length > 0) {
      return {
        allowed: false,
        reason: isVi
          ? `Không thể giao xe: ${missing.join(" và ")}`
          : `Cannot mark picked up: ${missing.join(" & ")}`,
      };
    }
  }
  if (nextStatus === "returned" && !order.has_return_handover) {
    return {
      allowed: false,
      reason: isVi
        ? "Cần lập biên bản trả xe (Check-out) trước"
        : "Return handover checklist required first",
    };
  }
  return { allowed: true };
};
