import { Params, BodyParamsSummary } from "@/types/common";
import {
  AddonItem,
  ExtendOrderResponse,
  OrderChatMessage,
  VietQrPaymentData,
} from "@/types/payment";
import { get, post, instance } from "../axios";
import { customFetch } from "../http";
import { serialize } from "@/utils/helpers";

export const fetchDataOrderSummary = async (params: BodyParamsSummary) => {
  const response = await post(`/v1/orders/preview`, params);

  return response.data.data;
};

export const fetchListOrders = async (params: Params) => {
  const response = await get(`/v1/orders?${serialize(params)}`);

  return response.data.data;
};

export const fetchOrderDetail = async (params: string) => {
  const response = await get(`/v1/orders/${params}`);

  return response.data.data;
};

export const cancelOrderById = async (
  orderId: string | number,
): Promise<{ id: number; code: string; status: string }> => {
  const response = await instance.patch(`/v1/orders/${orderId}/cancel`);
  return response.data.data;
};
export const getAddons = async (): Promise<AddonItem[]> => {
  const response = await instance.get("/v1/addons");
  const data = response.data?.data;
  return Array.isArray(data) ? data : (data?.items ?? []);
};

export const getOrderVietQr = async (
  orderId: string | number,
): Promise<VietQrPaymentData> => {
  const response = await instance.get(`/v1/orders/${orderId}/vietqr`);
  return response.data.data;
};

export const extendOrder = async (
  orderId: string | number,
  newDropoffDate: string,
): Promise<ExtendOrderResponse> => {
  const response = await instance.post(`/v1/orders/${orderId}/extend`, {
    new_dropoff_date: newDropoffDate,
  });
  return response.data.data;
};

export const getOrderMessages = async (
  orderId: string | number,
  params?: { limit?: number; offset?: number },
): Promise<{
  items: OrderChatMessage[];
  pagination: { total: number; limit: number; offset: number };
}> => {
  const response = await instance.get(`/v1/orders/${orderId}/messages`, {
    params: {
      limit: params?.limit ?? 50,
      offset: params?.offset ?? 0,
    },
  });
  return response.data.data;
};

export const sendOrderMessage = async (
  orderId: string | number,
  content: string,
): Promise<OrderChatMessage> => {
  const response = await instance.post(`/v1/orders/${orderId}/messages`, {
    content: content.trim(),
  });
  return response.data.data;
};

export type CreateOrderPayload = {
  customer_name: string;
  phone_number: string;
  address: string;
  city: string;
  coupon_code?: string;
  payment_method_id: number;
  addon_ids?: number[];
  use_points?: number;
  items: {
    id: string;
    price: number;
    sale_price: number;
    pickup_location_id: string;
    pickup_date: string;
    dropoff_location_id: string;
    dropoff_date: string;
  }[];
};

export const createOrder = async (payload: CreateOrderPayload) => {
  const response = await post(`/v1/orders`, payload);

  return response.data;
};

type PaymentActionOptions = { accessToken?: string; lang?: string };

export const capturePayment = (
  orderID: string,
  { accessToken, lang }: PaymentActionOptions = {},
) =>
  customFetch<{ message: string }>(`/v1/orders/payments/${orderID}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
    lang,
    body: { orderID },
  });

export const cancelPayment = (
  orderID: string,
  { accessToken, lang }: PaymentActionOptions = {},
) =>
  customFetch(`/v1/orders/payments/${orderID}/cancel`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${accessToken}` },
    lang,
    body: { orderID },
  });


