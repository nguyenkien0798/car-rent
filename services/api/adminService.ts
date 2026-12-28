import { instance } from "../axios";
import type { OrderStatus } from "@/utils/orderLifecycle";

export type { OrderStatus };

export interface AdminOrderItem {
  car_id: number;
  car_name: string;
  pickup_date: string;
  dropoff_date: string;
  daily_price: number;
}

export interface AdminOrder {
  id: number;
  code: string;
  user_id: number;
  customer_name: string;
  phone_number: string;
  status: OrderStatus;
  payment_method: string;
  subtotal: number;
  coupon_discount: number;
  campaign_discount?: number;
  tax: number;
  total: number;
  deposit_amount?: number;
  deposit_status?: string;
  extra_fees_total?: number;
  contract_status?: string | null;
  has_pickup_handover?: boolean;
  has_return_handover?: boolean;
  confirmed_at?: string | null;
  picked_up_at?: string | null;
  returned_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  items: AdminOrderItem[];
}

export interface AdminOrdersResponse {
  items: AdminOrder[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface AdminOrdersQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus | "";
  search?: string;
}

export const getAdminOrders = async (
  params: AdminOrdersQuery = {},
): Promise<AdminOrdersResponse> => {
  const response = await instance.get("/v1/admin/orders", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      status: params.status || undefined,
      search: params.search?.trim() || undefined,
    },
  });
  return response.data.data;
};

export const updateAdminOrderStatus = async (
  orderId: number,
  status: OrderStatus,
  note?: string,
): Promise<{ id: number; code: string; status: OrderStatus }> => {
  const response = await instance.patch(`/v1/admin/orders/${orderId}/status`, {
    status,
    ...(note?.trim() ? { note: note.trim() } : {}),
  });
  return response.data.data;
};

export interface AdminStatsSummary {
  total_cars: number;
  total_users: number;
  total_orders: number;
  orders_this_month: number;
  revenue_total: number;
  revenue_this_month: number;
  utilization_rate: number;
}

export interface AdminMonthlyRevenue {
  month: number;
  revenue: number;
  orders: number;
}

export interface AdminTopCar {
  car_id: number;
  car_name: string;
  brand: string;
  total_orders: number;
  revenue: number;
}

export interface AdminStatsResponse {
  summary: AdminStatsSummary;
  orders_by_status: Record<OrderStatus, number>;
  monthly_revenue: AdminMonthlyRevenue[];
  top_cars: AdminTopCar[];
}

export const getAdminStats = async (
  year?: number,
): Promise<AdminStatsResponse> => {
  const response = await instance.get("/v1/admin/stats", {
    params: year ? { year } : undefined,
  });
  return response.data.data;
};

export type CouponDiscountType = "percent" | "fixed";

export interface AdminCoupon {
  id: number;
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  min_order_amount?: number | null;
  max_discount?: number | null;
  usage_limit?: number | null;
  used_count?: number;
  expires_at?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface AdminCouponsResponse {
  items: AdminCoupon[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface AdminCouponsQuery {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: "true" | "false" | "";
}

export interface AdminCouponPayload {
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  min_order_amount?: number | null;
  max_discount?: number | null;
  usage_limit?: number | null;
  expires_at?: string | null;
  is_active?: boolean;
}

export const getAdminCoupons = async (
  params: AdminCouponsQuery = {},
): Promise<AdminCouponsResponse> => {
  const response = await instance.get("/v1/admin/coupons", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search?.trim() || undefined,
      is_active: params.is_active || undefined,
    },
  });
  return response.data.data;
};

export const createAdminCoupon = async (
  payload: AdminCouponPayload,
): Promise<AdminCoupon> => {
  const response = await instance.post("/v1/admin/coupons", payload);
  return response.data.data;
};

export const updateAdminCoupon = async (
  id: number,
  payload: Partial<AdminCouponPayload>,
): Promise<AdminCoupon> => {
  const response = await instance.patch(`/v1/admin/coupons/${id}`, payload);
  return response.data.data;
};

export const deleteAdminCoupon = async (id: number): Promise<void> => {
  await instance.delete(`/v1/admin/coupons/${id}`);
};

/* ---------------- Admin Users ---------------- */

export interface AdminUserItem {
  id: number;
  email: string;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
  role: "user" | "admin";
  is_active: boolean;
  kyc_status?: "none" | "pending" | "approved" | "rejected";
  license_number?: string | null;
  license_image_url?: string | null;
  kyc_note?: string | null;
  created_at?: string;
}

export interface AdminUsersResponse {
  items: AdminUserItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface AdminUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: "user" | "admin" | "";
  is_active?: "true" | "false" | "";
}

export const getAdminUsers = async (
  params: AdminUsersQuery = {},
): Promise<AdminUsersResponse> => {
  const response = await instance.get("/v1/admin/users", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      search: params.search?.trim() || undefined,
      role: params.role || undefined,
      is_active: params.is_active || undefined,
    },
  });
  return response.data.data;
};

export const updateAdminUser = async (
  userId: number,
  payload: { role?: "user" | "admin"; is_active?: boolean },
): Promise<AdminUserItem> => {
  const response = await instance.patch(`/v1/admin/users/${userId}`, payload);
  return response.data.data;
};

/* ---------------- Admin Reviews ---------------- */

export interface AdminReviewItem {
  id: number;
  car_id: number;
  car_name: string;
  user_id?: number;
  user_name: string;
  user_email?: string;
  user_job?: string;
  rating: number;
  content: string;
  created_at: string;
}

export interface AdminReviewsResponse {
  items: AdminReviewItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface AdminReviewsQuery {
  page?: number;
  limit?: number;
  car_id?: number | string;
  rating?: number | string;
  search?: string;
}

export const getAdminReviews = async (
  params: AdminReviewsQuery = {},
): Promise<AdminReviewsResponse> => {
  const response = await instance.get("/v1/admin/reviews", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      car_id: params.car_id || undefined,
      rating: params.rating || undefined,
      search: params.search?.trim() || undefined,
    },
  });
  return response.data.data;
};

export const deleteAdminReview = async (reviewId: number): Promise<void> => {
  await instance.delete(`/v1/admin/reviews/${reviewId}`);
};

/* ---------------- Admin KYC ---------------- */

export interface AdminKycQuery {
  page?: number;
  limit?: number;
  kyc_status?: "pending" | "approved" | "rejected" | "";
}

export const getAdminKycList = async (
  params: AdminKycQuery = {},
): Promise<AdminUsersResponse> => {
  const response = await instance.get("/v1/admin/kyc", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      kyc_status: params.kyc_status || undefined,
    },
  });
  return response.data.data;
};

export const reviewAdminKyc = async (
  userId: number,
  payload: { status: "approved" | "rejected"; note?: string },
): Promise<AdminUserItem> => {
  const response = await instance.patch(`/v1/admin/kyc/${userId}`, payload);
  return response.data.data;
};
