import { Pagination } from "./common";

export interface RootStatePayment {
  ordersSummary: OrdersSummary;
  listOrder: DataListOrders;
  isLoadingListOrder: boolean;
  orderDetail?: DataOrderDetail;
  isLoadingOrderDetail: boolean;
  errorRentalSummary?: ErrorRentalSummary;
}

export interface AddonItem {
  id: number;
  code: string;
  name: string;
  description?: string;
  price_per_day: number;
  is_active?: boolean;
  days?: number;
  total?: number;
}

export interface VietQrPaymentData {
  order_id: number;
  order_code: string;
  status: string;
  bank_code: string;
  account_number: string;
  account_name: string;
  amount: number;
  amount_usd: number;
  currency: string;
  transfer_content: string;
  qr_image_url: string;
}

export interface ExtendOrderResponse {
  order_id: number;
  old_dropoff_date: string;
  new_dropoff_date: string;
  extra_days: number;
  extra_amount: number;
  new_total: number;
}

export interface OrderChatMessage {
  id: number;
  order_id: number;
  sender_id: number;
  sender_role: "user" | "admin";
  sender_name: string;
  sender_avatar?: string | null;
  content: string;
  created_at: string;
}

export interface AppliedCampaign {
  id: number;
  name: string;
  badge_text?: string | null;
  discount_type: "percent" | "fixed";
  discount_value: number;
  total_discount: number;
}

export interface DailyPriceBreakdown {
  date: string;
  car_id?: number;
  car_name?: string;
  base_price: number;
  final_price: number;
  discount_amount: number;
  campaign_id?: number | null;
  campaign_name?: string | null;
}

export interface OrdersSummary {
  items: DataOrderSummary[];
  coupons: Coupone;
  addons?: AddonItem[];
  addons_total?: number;
  points_discount?: number;
  campaign_discount?: number;
  applied_campaigns?: AppliedCampaign[];
  daily_breakdown?: DailyPriceBreakdown[];
  deposit_amount?: number;
  tax: number;
  subtotal: number;
  total: number;
}

export interface DataOrderSummary {
  id: number;
  name: string;
  thumbnail_url: string;
  price: number;
  sale_price: number;
  avg_rating: number
}

export interface Coupone {
  code: string;
  type: string;
  amount: number;
  Quantity: number;
}

export interface DataListOrders {
  items: ListOrders[]
  pagination: Pagination
}

export interface ListOrders {
  id: string;
  code: string;
  total: number;
  sale_price: number;
  payment_method_name: string;
  status: string;
  created_at: string;
}

export interface DataOrderDetail {
  id: number;
  code: string;
  customer_name: string;
  phone_number: string;
  address: string;
  city: string;
  payment_method_name: string;
  payment_method_id?: number;
  status: string;
  subtotal: number;
  addons?: AddonItem[];
  addons_total?: number;
  coupon_discount: number;
  campaign_discount?: number;
  points_discount?: number;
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
  items: OrderDetail[];
}

export interface OrderDetail {
  id: number;
  name: string;
  thumbnail: string;
  price: number;
  sale_price: number;
  pickup_location: string;
  pickup_date: string;
  dropoff_location: string;
  dropoff_date: string;
}

export interface ErrorRentalSummary {
  error_id: string;
  message: string;
  title: string;
}

export interface PaymentInfo {
  customer_name: string;
  phone_number: string;
  address: string;
  city: string;
  pickup_location_id: string;
  pickup_date: string;
  dropoff_location_id: string;
  dropoff_date: string;
}