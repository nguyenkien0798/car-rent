import { instance } from "../axios";

export type SosIssueType =
  | "flat_tire"
  | "dead_battery"
  | "accident"
  | "engine_failure"
  | "out_of_fuel"
  | "other";

export type SosStatus = "open" | "dispatched" | "resolved";

export interface SosRequestItem {
  id: number;
  order_id: number;
  order_code?: string;
  user_id?: number;
  car_id?: number;
  car_name?: string;
  customer_name?: string;
  customer_email?: string;
  issue_type: SosIssueType;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  contact_name?: string | null;
  phone_number?: string | null;
  photo_url?: string | null;
  status: SosStatus;
  admin_note?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CreateSosPayload {
  issue_type: SosIssueType;
  description?: string;
  latitude?: number | null;
  longitude?: number | null;
  address?: string;
  contact_name?: string;
  phone_number?: string;
  file?: File | null;
}

export interface AdminSosListResponse {
  items: SosRequestItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export const SOS_ISSUE_OPTIONS: {
  value: SosIssueType;
  vi: string;
  en: string;
}[] = [
  { value: "flat_tire", vi: "Thủng lốp", en: "Flat Tire" },
  { value: "dead_battery", vi: "Hết ắc quy", en: "Dead Battery" },
  { value: "accident", vi: "Tai nạn / Va chạm", en: "Accident / Collision" },
  { value: "engine_failure", vi: "Hỏng động cơ", en: "Engine Failure" },
  { value: "out_of_fuel", vi: "Hết nhiên liệu", en: "Out of Fuel" },
  { value: "other", vi: "Sự cố khác", en: "Other Issue" },
];

export const getSosIssueLabel = (type: string, isVi: boolean): string => {
  const found = SOS_ISSUE_OPTIONS.find((item) => item.value === type);
  if (!found) return type;
  return isVi ? found.vi : found.en;
};

export const getSosStatusMeta = (status: SosStatus, isVi: boolean) => {
  const map: Record<SosStatus, { label: string; badgeCls: string }> = {
    open: {
      label: isVi ? "Đang tiếp nhận" : "Open",
      badgeCls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    },
    dispatched: {
      label: isVi ? "Đội cứu hộ đang tới" : "Dispatched",
      badgeCls: "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA]",
    },
    resolved: {
      label: isVi ? "Đã hoàn tất hỗ trợ" : "Resolved",
      badgeCls: "bg-[#E8F7F8] text-[#0E7C84] border-[#A7F3D0]",
    },
  };
  return map[status] ?? map.open;
};

export const createOrderSos = async (
  orderId: number | string,
  payload: CreateSosPayload,
): Promise<SosRequestItem> => {
  const formData = new FormData();
  formData.append("issue_type", payload.issue_type);
  if (payload.description?.trim()) {
    formData.append("description", payload.description.trim());
  }
  if (payload.latitude != null) {
    formData.append("latitude", String(payload.latitude));
  }
  if (payload.longitude != null) {
    formData.append("longitude", String(payload.longitude));
  }
  if (payload.address?.trim()) {
    formData.append("address", payload.address.trim());
  }
  if (payload.contact_name?.trim()) {
    formData.append("contact_name", payload.contact_name.trim());
  }
  if (payload.phone_number?.trim()) {
    formData.append("phone_number", payload.phone_number.trim());
  }
  if (payload.file) {
    formData.append("file", payload.file);
  }

  const response = await instance.post(`/v1/orders/${orderId}/sos`, formData);
  return response.data.data;
};

export const getOrderSosList = async (
  orderId: number | string,
): Promise<SosRequestItem[]> => {
  const response = await instance.get(`/v1/orders/${orderId}/sos`);
  const data = response.data?.data;
  return Array.isArray(data) ? data : (data?.items ?? []);
};

export const getMySosList = async (params?: {
  page?: number;
  limit?: number;
  status?: SosStatus | "";
}): Promise<AdminSosListResponse> => {
  const response = await instance.get("/v1/sos/my", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      status: params?.status || undefined,
    },
  });
  const data = response.data?.data;
  if (Array.isArray(data)) {
    return {
      items: data,
      pagination: { total: data.length, limit: data.length, offset: 0 },
    };
  }
  return {
    items: data?.items ?? [],
    pagination: data?.pagination ?? { total: 0, limit: 20, offset: 0 },
  };
};

export const getAdminSosList = async (params?: {
  page?: number;
  limit?: number;
  status?: SosStatus | "";
}): Promise<AdminSosListResponse> => {
  const response = await instance.get("/v1/admin/sos", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      status: params?.status || undefined,
    },
  });
  return response.data.data;
};

export const updateAdminSosStatus = async (
  sosId: number,
  payload: { status: SosStatus; admin_note?: string },
): Promise<SosRequestItem> => {
  const response = await instance.patch(
    `/v1/admin/sos/${sosId}/status`,
    payload,
  );
  return response.data.data;
};
