import { instance } from "../axios";

export type OrderStatus = "open" | "pending" | "paid" | "cancelled";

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
  tax: number;
  total: number;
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
): Promise<{ id: number; code: string; status: OrderStatus }> => {
  const response = await instance.patch(`/v1/admin/orders/${orderId}/status`, {
    status,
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
