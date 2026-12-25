import { instance } from "../axios";
import type {
  ContractStatus,
  DepositStatus,
  ExtraFeeType,
  HandoverType,
} from "@/utils/orderLifecycle";

/* ---------------- E-Contract ---------------- */

export interface ContractSnapshotParty {
  name?: string;
  full_name?: string;
  company_name?: string;
  address?: string;
  phone?: string;
  phone_number?: string;
  email?: string;
  license_number?: string;
  tax_code?: string;
  representative?: string;
}

export interface ContractSnapshotItem {
  car_id?: number;
  car_name?: string;
  name?: string;
  brand?: string;
  pickup_location?: string;
  dropoff_location?: string;
  pickup_date?: string;
  dropoff_date?: string;
  daily_price?: number;
  price?: number;
  days?: number;
}

export interface ContractSnapshotPricing {
  subtotal?: number;
  addons_total?: number;
  coupon_discount?: number;
  points_discount?: number;
  tax?: number;
  total?: number;
  deposit_amount?: number;
}

export interface ContractSnapshotPolicies {
  daily_km_limit?: number;
  extra_km_rate?: number;
  late_return_hourly_rate?: number;
  fuel_unit_rate?: number;
  grace_period_minutes?: number;
}

export interface ContractSnapshotData {
  order_code?: string;
  party_a?: ContractSnapshotParty;
  lessor?: ContractSnapshotParty;
  party_b?: ContractSnapshotParty;
  lessee?: ContractSnapshotParty;
  customer?: ContractSnapshotParty;
  items?: ContractSnapshotItem[];
  cars?: ContractSnapshotItem[];
  pricing?: ContractSnapshotPricing;
  policies?: ContractSnapshotPolicies;
  terms?: string[];
  [key: string]: unknown;
}

export interface OrderContract {
  id: number;
  order_id: number;
  contract_number: string;
  status: ContractStatus;
  terms_version?: string;
  snapshot_data?: ContractSnapshotData | null;
  signature_image_url?: string | null;
  signed_by_user_id?: number | null;
  signed_at?: string | null;
  signed_ip?: string | null;
  signed_user_agent?: string | null;
  pdf_url?: string | null;
  document_hash?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const generateOrderContract = async (
  orderId: number | string,
): Promise<OrderContract> => {
  const response = await instance.post(`/v1/orders/${orderId}/contract/generate`);
  return response.data.data;
};

export const getOrderContract = async (
  orderId: number | string,
): Promise<OrderContract | null> => {
  const response = await instance.get(`/v1/orders/${orderId}/contract`);
  return response.data?.data ?? null;
};

export const signOrderContract = async (
  orderId: number | string,
  payload: { agreed: boolean; signature_base64: string },
): Promise<OrderContract> => {
  const response = await instance.post(
    `/v1/orders/${orderId}/contract/sign`,
    payload,
  );
  return response.data.data;
};

export const fetchOrderContractPdfBlob = async (
  orderId: number | string,
): Promise<Blob> => {
  const response = await instance.get(`/v1/orders/${orderId}/contract/pdf`, {
    responseType: "blob",
  });
  return response.data as Blob;
};

/* ---------------- Vehicle Handover Checklist ---------------- */

export interface HandoverPhotos {
  front?: string;
  back?: string;
  left?: string;
  right?: string;
  odometer?: string;
  extras?: string[];
}

export interface HandoverChecklistItems {
  spare_tire?: boolean;
  tools?: boolean;
  documents?: boolean;
  clean_interior?: boolean;
}

export interface OrderHandover {
  id: number;
  order_id: number;
  type: HandoverType;
  odometer_km: number;
  fuel_level: number;
  photos?: HandoverPhotos | null;
  damage_notes?: string | null;
  checklist?: HandoverChecklistItems | null;
  recorded_by?: number | null;
  recorded_by_name?: string | null;
  recorded_at?: string | null;
  customer_confirmed: boolean;
  customer_confirmed_at?: string | null;
  customer_note?: string | null;
  created_at?: string;
}

export interface HandoverSummary {
  distance_km?: number | null;
  fuel_diff?: number | null;
  late_hours?: number | null;
}

export interface OrderHandoversResponse {
  pickup: OrderHandover | null;
  return: OrderHandover | null;
  summary?: HandoverSummary | null;
}

export interface OrderExtraFee {
  id: number;
  order_id: number;
  fee_type: ExtraFeeType;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  is_auto?: boolean;
  evidence_url?: string | null;
  created_by?: number | null;
  created_at?: string;
}

export interface SubmitHandoverResponse {
  handover?: OrderHandover;
  auto_extra_fees?: OrderExtraFee[];
  [key: string]: unknown;
}

export const getOrderHandovers = async (
  orderId: number | string,
): Promise<OrderHandoversResponse> => {
  const response = await instance.get(`/v1/orders/${orderId}/handovers`);
  const data = response.data?.data;
  return {
    pickup: data?.pickup ?? null,
    return: data?.return ?? null,
    summary: data?.summary ?? null,
  };
};

export const submitAdminHandover = async (
  orderId: number | string,
  formData: FormData,
): Promise<SubmitHandoverResponse> => {
  const response = await instance.post(
    `/v1/admin/orders/${orderId}/handovers`,
    formData,
  );
  return response.data.data;
};

export const confirmOrderHandover = async (
  orderId: number | string,
  type: HandoverType,
  customerNote?: string,
): Promise<OrderHandover> => {
  const response = await instance.patch(
    `/v1/orders/${orderId}/handovers/${type}/confirm`,
    customerNote?.trim() ? { customer_note: customerNote.trim() } : {},
  );
  return response.data.data;
};

/* ---------------- Deposit & Extra Fees Settlement ---------------- */

export interface SettlementPolicies {
  daily_km_limit?: number;
  extra_km_rate?: number;
  late_return_hourly_rate?: number;
  fuel_unit_rate?: number;
}

export interface OrderSettlement {
  order_id?: number;
  deposit_amount: number;
  deposit_status: DepositStatus;
  deposit_paid_at?: string | null;
  deposit_refunded_amount?: number | null;
  deposit_refunded_at?: string | null;
  deposit_note?: string | null;
  policies?: SettlementPolicies | null;
  extra_fees: OrderExtraFee[];
  extra_fees_total: number;
  refundable_deposit: number;
  additional_due: number;
}

export const getOrderSettlement = async (
  orderId: number | string,
): Promise<OrderSettlement> => {
  const response = await instance.get(`/v1/orders/${orderId}/settlement`);
  return response.data.data;
};

export interface CreateExtraFeePayload {
  fee_type: ExtraFeeType;
  description: string;
  quantity: number;
  unit_price: number;
  amount?: number;
  evidence?: File | null;
  evidence_url?: string;
}

export const addAdminExtraFee = async (
  orderId: number | string,
  payload: CreateExtraFeePayload,
): Promise<OrderExtraFee> => {
  if (payload.evidence) {
    const formData = new FormData();
    formData.append("fee_type", payload.fee_type);
    formData.append("description", payload.description.trim());
    formData.append("quantity", String(payload.quantity));
    formData.append("unit_price", String(payload.unit_price));
    if (payload.amount != null) {
      formData.append("amount", String(payload.amount));
    }
    formData.append("evidence", payload.evidence);
    const response = await instance.post(
      `/v1/admin/orders/${orderId}/extra-fees`,
      formData,
    );
    return response.data.data;
  }

  const response = await instance.post(`/v1/admin/orders/${orderId}/extra-fees`, {
    fee_type: payload.fee_type,
    description: payload.description.trim(),
    quantity: payload.quantity,
    unit_price: payload.unit_price,
    ...(payload.amount != null ? { amount: payload.amount } : {}),
    ...(payload.evidence_url?.trim()
      ? { evidence_url: payload.evidence_url.trim() }
      : {}),
  });
  return response.data.data;
};

export const deleteAdminExtraFee = async (
  orderId: number | string,
  feeId: number,
): Promise<void> => {
  await instance.delete(`/v1/admin/orders/${orderId}/extra-fees/${feeId}`);
};

export interface UpdateDepositPayload {
  deposit_status: Exclude<DepositStatus, "unpaid">;
  refunded_amount?: number;
  note?: string;
  complete_order?: boolean;
}

export const updateAdminDeposit = async (
  orderId: number | string,
  payload: UpdateDepositPayload,
): Promise<OrderSettlement> => {
  const response = await instance.patch(
    `/v1/admin/orders/${orderId}/deposit`,
    payload,
  );
  return response.data.data;
};
