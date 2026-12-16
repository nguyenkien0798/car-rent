"use client";

import { getDictionary } from "@/get-dictionary";
import {
  getOrderDetail,
  resetOrderDetail,
  updateOrderStatus,
} from "@/redux/slice/payment";
import { RootState } from "@/redux/store";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import EventRepeatOutlinedIcon from "@mui/icons-material/EventRepeatOutlined";
import Link from "next/link";
import dayjs from "dayjs";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Skeleton,
} from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import NoData from "../../public/images/no-data.png";
import BrandLogo from "../common/BrandLogo";
import StatusOrder from "../StatusOrder";
import Notify from "../Notify";
import {
  cancelOrderById,
  extendOrder,
  getOrderVietQr,
} from "@/services/api/payment";
import { VietQrPaymentData } from "@/types/payment";
import VietQrCard from "../VietQrCard";
import OrderChatBox from "../OrderChatBox";
import OrderSosSection from "../OrderSosSection";

function OrderDetailSkeleton() {
  return (
    <div className="xs:m-6 1xl:m-0 p-6 bg-white rounded-[var(--radius-card)]">
      {/* Back */}
      <div className="w-fit flex items-center">
        <Skeleton variant="text" width={70} height={24} />
      </div>

      {/* Title Order */}
      <div className="mb-8 flex justify-center">
        <div className="flex flex-col items-center">
          <Skeleton variant="text" width={200} height={38} />
          <Skeleton variant="text" width={100} height={22} />
        </div>
      </div>

      {/* Info Order */}
      <div className="mt-4 flex lx:flex-row xs:flex-col lx:justify-between gap-6">
        <div className="flex xs:justify-between sm:justify-start items-center gap-8">
          <Skeleton
            variant="rounded"
            className="xs:w-[100px] sm:w-[140px] xs:h-[90px] sm:h-[135px]"
            width={140}
            height={110}
          />
          <div className="flex flex-col gap-2">
            <Skeleton variant="text" width={180} height={32} />
            <Skeleton variant="text" width={80} height={24} />
          </div>
        </div>

        <div className="flex xs:flex-col md:flex-row xs:justify-start md:justify-between lx:justify-start md:items-center xs:gap-8 md:gap-20">
          <div className="flex flex-col">
            <Skeleton variant="text" width={100} height={28} />
            <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16 mt-4">
              <div>
                <Skeleton variant="text" width={80} height={24} />
                <Skeleton variant="text" width={110} height={24} />
              </div>
              <div>
                <Skeleton variant="text" width={60} height={24} />
                <Skeleton variant="text" width={100} height={24} />
              </div>
            </div>
          </div>

          <div className="w-[1px] h-full bg-[#00000026]" />

          <div className="flex flex-col">
            <Skeleton variant="text" width={100} height={28} />
            <div className="flex xs:justify-between sm:justify-start xs:gap-14 sm:gap-16 mt-4">
              <div>
                <Skeleton variant="text" width={80} height={24} />
                <Skeleton variant="text" width={110} height={24} />
              </div>
              <div>
                <Skeleton variant="text" width={60} height={24} />
                <Skeleton variant="text" width={100} height={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="my-8 h-[1px] bg-[#00000026]" />

      <div>
        {[...Array(4)].map((_, index) => (
          <div key={index} className="mt-4 flex justify-between gap-4">
            <Skeleton variant="text" width={130} height={22} />
            <Skeleton variant="text" width={160} height={22} />
          </div>
        ))}
      </div>

      <div className="my-8 h-[1px] bg-[#00000026]" />

      <div>
        {[...Array(5)].map((_, index) => (
          <div key={index} className="mt-4 flex justify-between gap-4">
            <Skeleton variant="text" width={130} height={22} />
            <Skeleton variant="text" width={90} height={22} />
          </div>
        ))}
      </div>

      <div className="mt-10 mb-4 flex justify-center">
        <Skeleton variant="rounded" width={140} height={44} />
      </div>
    </div>
  );
}

export default function OrderDetail({
  dictionary,
  order_id,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  order_id: string;
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const routeParams = useParams<{ lang?: string }>();
  const lang = routeParams?.lang === "en" ? "en" : "vi";
  const isVi = lang === "vi";
  const { orderDetail, isLoadingOrderDetail } = useSelector(
    (state: RootState) => state.payment,
  );
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [vietQrData, setVietQrData] = useState<VietQrPaymentData | null>(null);
  const [extendOpen, setExtendOpen] = useState(false);
  const [newDropoffDate, setNewDropoffDate] = useState("");
  const [extendError, setExtendError] = useState("");
  const [isExtending, setIsExtending] = useState(false);

  useEffect(() => {
    dispatch(getOrderDetail(order_id));
    setIsInitialLoading(false);

    const handleRealtimeRefresh = () => {
      dispatch(getOrderDetail(order_id));
    };
    window.addEventListener("order:refresh", handleRealtimeRefresh);

    return () => {
      window.removeEventListener("order:refresh", handleRealtimeRefresh);
      dispatch(resetOrderDetail());
    };
  }, [order_id, dispatch]);

  const isVietQrPending =
    Boolean(orderDetail) &&
    orderDetail?.status === "pending" &&
    (orderDetail?.payment_method_id === 3 ||
      orderDetail?.payment_method_name?.toLowerCase().includes("vietqr"));

  useEffect(() => {
    if (!isVietQrPending || !orderDetail?.id) {
      setVietQrData(null);
      return;
    }
    let cancelled = false;
    getOrderVietQr(orderDetail.id)
      .then((res) => {
        if (!cancelled) setVietQrData(res);
      })
      .catch(() => {
        if (!cancelled) setVietQrData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isVietQrPending, orderDetail?.id]);

  const isLoading = isInitialLoading || isLoadingOrderDetail;
  const canCancel =
    orderDetail?.status === "open" || orderDetail?.status === "pending";
  const canExtend =
    orderDetail?.status === "paid" || orderDetail?.status === "pending";

  const currentDropoffRaw = orderDetail?.items?.[0]?.dropoff_date;
  const minExtendDate =
    currentDropoffRaw && dayjs(currentDropoffRaw).isValid()
      ? dayjs(currentDropoffRaw).add(1, "day").format("YYYY-MM-DD")
      : dayjs().add(1, "day").format("YYYY-MM-DD");

  const openExtendDialog = () => {
    setExtendError("");
    setNewDropoffDate(minExtendDate);
    setExtendOpen(true);
  };

  const handleConfirmExtend = async () => {
    if (!orderDetail || !newDropoffDate || isExtending) return;
    setIsExtending(true);
    setExtendError("");
    try {
      const res = await extendOrder(orderDetail.id, newDropoffDate);
      Notify({
        message: isVi
          ? `Gia hạn thêm ${res.extra_days} ngày thành công (+$${res.extra_amount})!`
          : `Extended by ${res.extra_days} day(s) (+$${res.extra_amount})!`,
        type: "success",
      });
      setExtendOpen(false);
      dispatch(getOrderDetail(order_id));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("notifications:refresh"));
      }
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setExtendError(
        apiMsg ||
          (isVi ? "Không thể gia hạn chuyến đi" : "Failed to extend rental"),
      );
    } finally {
      setIsExtending(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleConfirmCancel = async () => {
    if (!orderDetail || isCancelling) return;
    setIsCancelling(true);
    try {
      const result = await cancelOrderById(orderDetail.id);
      dispatch(
        updateOrderStatus({
          id: orderDetail.id,
          status: result?.status || "cancelled",
        }),
      );
      Notify({ message: dictionary.orders.cancelOrderSuccess, type: "success" });
      setConfirmCancelOpen(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("notifications:refresh"));
      }
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message: apiMsg || dictionary.orders.cancelOrderFailed,
        type: "error",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="max-w-[1312px] mx-auto py-[32px]">
      {isLoading ? (
        <OrderDetailSkeleton />
      ) : orderDetail ? (
        <div className="invoice-print-area xs:m-6 1xl:m-0 p-6 sm:p-8 app-card border border-[#F3E5D8] shadow-sm">
          {/* Top Bar: Back button (hidden when printing) */}
          <div className="no-print flex items-center justify-between mb-6">
            <button
              type="button"
              className="w-fit flex items-center text-[#596780] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
              onClick={() => router.back()}
            >
              <ArrowBackIosIcon sx={{ fontSize: "15px" }} />
              <span className="app-text font-medium">
                {dictionary.orders.back}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {canExtend && (
                <button
                  type="button"
                  onClick={openExtendDialog}
                  className="h-[var(--btn-height)] inline-flex items-center gap-1.5 px-4 text-[length:var(--font-size-btn)] font-semibold text-[#0E7C84] bg-[#E8F7F8] hover:bg-[#139BA4] hover:text-white border border-[#B2E6E9] rounded-[var(--radius-btn)] transition-colors cursor-pointer"
                >
                  <EventRepeatOutlinedIcon sx={{ fontSize: "17px" }} />
                  <span>{isVi ? "Gia hạn chuyến đi" : "Extend Rental"}</span>
                </button>
              )}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => setConfirmCancelOpen(true)}
                  className="h-[var(--btn-height)] inline-flex items-center gap-1.5 px-4 text-[length:var(--font-size-btn)] font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-[var(--radius-btn)] transition-colors cursor-pointer"
                >
                  <CancelOutlinedIcon sx={{ fontSize: "17px" }} />
                  <span>{dictionary.orders.cancelOrder}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handlePrintInvoice}
                className="app-btn-primary px-4 gap-1.5 cursor-pointer"
              >
                <PrintOutlinedIcon sx={{ fontSize: "17px" }} />
                <span>{dictionary.orders.download}</span>
              </button>
            </div>
          </div>

          {/* Printable Invoice Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-200">
            <div>
              <BrandLogo />
              <p className="mt-2 text-[13px] text-[#6B7280]">
                support@rentgo.vn &bull; +84 123 456 789
              </p>
            </div>

            <div className="sm:text-right">
              <p className="app-title font-extrabold uppercase text-[#2B2D33]">
                {dictionary.orders.orderDetail}
              </p>
              <p className="mt-1 app-subtitle text-[#596780] font-semibold">
                {dictionary.orders.code}: #{orderDetail.code || orderDetail.id}
              </p>
              {orderDetail.created_at && (
                <p className="mt-0.5 text-[13px] text-[#6B7280]">
                  {dictionary.orders.createdAt}: {orderDetail.created_at}
                </p>
              )}
              {orderDetail.status && (
                <div className="mt-2 flex sm:justify-end">
                  <StatusOrder
                    status={orderDetail.status}
                    dictionary={dictionary}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Info Order (Car Items) */}
          <div className="mt-6 space-y-6">
            {orderDetail?.items.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="p-4 bg-[#FAF8F5] rounded-[var(--radius-inner)] border border-[#F3EAE2] flex lx:flex-row xs:flex-col lx:justify-between gap-6"
              >
                <div className="flex xs:justify-between sm:justify-start items-center gap-6">
                  <img
                    className="xs:w-[100px] sm:w-[140px] xs:h-[84px] sm:h-[100px] object-contain bg-white rounded-[10px] p-2"
                    src={item.thumbnail}
                    alt={item.name}
                  />
                  <div className="flex flex-col">
                    <p className="app-heading font-bold text-[#2B2D33]">
                      {item.name}
                    </p>
                    <p className="mt-1 app-text font-bold text-[#EA6A1F]">
                      ${item.sale_price ? item.sale_price : item.price}
                    </p>
                    <Link
                      href={`/${lang}/cars/${item.id}`}
                      className="no-print mt-2 inline-flex items-center gap-1 w-fit px-3 py-1 rounded-full bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[12px] font-semibold transition-colors"
                    >
                      <ReplayOutlinedIcon sx={{ fontSize: "14px" }} />
                      <span>{isVi ? "Thuê lại xe này" : "Rent again"}</span>
                    </Link>
                  </div>
                </div>

                {/* Pick-up and Drop-off */}
                <div className="flex xs:flex-col md:flex-row xs:justify-start md:justify-between lx:justify-start md:items-center xs:gap-6 md:gap-12">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-primary-soft)] rounded-full">
                        <div className="w-2 h-2 bg-[var(--color-primary)] rounded-full" />
                      </div>
                      <p className="app-text font-semibold text-[#2B2D33]">
                        {dictionary.orders.pickUp}
                      </p>
                    </div>
                    <div className="flex xs:justify-between sm:justify-start xs:gap-10 sm:gap-12">
                      <div className="mt-2.5">
                        <p className="app-text-sm font-semibold text-[#6B7280]">
                          {dictionary.orders.location}
                        </p>
                        <p className="mt-0.5 app-text-sm text-[#2B2D33]">
                          {item.pickup_location}
                        </p>
                      </div>
                      <div className="mt-2.5">
                        <p className="app-text-sm font-semibold text-[#6B7280]">
                          {dictionary.orders.date}
                        </p>
                        <p className="mt-0.5 app-text-sm text-[#2B2D33]">
                          {item.pickup_date}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="hidden md:block w-[1px] h-14 bg-[#0000001a]" />

                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 flex justify-center items-center bg-[var(--color-secondary-soft)] rounded-full">
                        <div className="w-2 h-2 bg-[#139BA4] rounded-full" />
                      </div>
                      <p className="app-text font-semibold text-[#2B2D33]">
                        {dictionary.orders.dropOff}
                      </p>
                    </div>

                    <div className="flex xs:justify-between sm:justify-start xs:gap-10 sm:gap-12">
                      <div className="mt-2.5">
                        <p className="app-text-sm font-semibold text-[#6B7280]">
                          {dictionary.orders.location}
                        </p>
                        <p className="mt-0.5 app-text-sm text-[#2B2D33]">
                          {item.dropoff_location}
                        </p>
                      </div>
                      <div className="mt-2.5">
                        <p className="app-text-sm font-semibold text-[#6B7280]">
                          {dictionary.orders.date}
                        </p>
                        <p className="mt-0.5 app-text-sm text-[#2B2D33]">
                          {item.dropoff_date}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="my-7 app-divider" />

          {/* Customer Billing Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.customerName}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33] text-right">
                  {orderDetail?.customer_name}
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.phoneNumber}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33] text-right">
                  {orderDetail?.phone_number}
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.address}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33] text-right">
                  {orderDetail?.address}
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.townCity}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33] text-right">
                  {orderDetail?.city}
                </p>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 md:pl-6 md:border-l md:border-zinc-200">
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.paymentMethod}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33]">
                  {orderDetail?.payment_method_name}
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.subtotal}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33]">
                  ${orderDetail?.subtotal}
                </p>
              </div>
              {((orderDetail?.addons?.length ?? 0) > 0 ||
                (orderDetail?.addons_total ?? 0) > 0) && (
                <div className="py-2 px-3 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-1">
                  <div className="flex justify-between gap-4">
                    <p className="app-text-sm font-semibold text-[#2B2D33]">
                      {isVi
                        ? "Phụ kiện & Bảo hiểm đi kèm:"
                        : "Add-ons & Insurance:"}
                    </p>
                    <p className="app-text-sm font-bold text-[#EA6A1F]">
                      +${orderDetail?.addons_total ?? 0}
                    </p>
                  </div>
                  {(orderDetail?.addons ?? []).map((addon) => (
                    <div
                      key={addon.id}
                      className="flex justify-between gap-4 text-[12px] text-[#596780]"
                    >
                      <span>{addon.name}</span>
                      <span>${addon.total ?? addon.price_per_day}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.tax}:
                </p>
                <p className="app-text font-semibold text-[#2B2D33]">
                  ${orderDetail?.tax}
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <p className="app-text font-medium text-[#6B7280]">
                  {dictionary.orders.coupon}:
                </p>
                <p className="app-text font-semibold text-[#139BA4]">
                  -${orderDetail?.coupon_discount}
                </p>
              </div>
              {(orderDetail?.points_discount ?? 0) > 0 && (
                <div className="flex justify-between gap-4">
                  <p className="app-text font-medium text-[#6B7280]">
                    {isVi ? "Giảm điểm thưởng:" : "Loyalty Discount:"}
                  </p>
                  <p className="app-text font-semibold text-[#139BA4]">
                    -${orderDetail?.points_discount}
                  </p>
                </div>
              )}
              <div className="pt-3 border-t border-zinc-200 flex justify-between gap-4">
                <p className="app-total font-bold text-[#2B2D33]">
                  {dictionary.orders.totalPrice}:
                </p>
                <p className="app-total font-extrabold text-[#EA6A1F]">
                  ${orderDetail?.total}
                </p>
              </div>
            </div>
          </div>

          {vietQrData && <VietQrCard data={vietQrData} isVi={isVi} />}

          <OrderSosSection
            orderId={orderDetail.id}
            orderStatus={orderDetail.status}
            defaultPhone={orderDetail.phone_number}
            isVi={isVi}
          />

          <OrderChatBox
            orderId={orderDetail.id}
            orderCode={orderDetail.code}
            isVi={isVi}
            currentRole={currentUser?.role === "admin" ? "admin" : "user"}
          />

          {/* Bottom Actions (hidden when printing) */}
          <div className="no-print mt-8 mb-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handlePrintInvoice}
              className="min-w-[160px] app-btn-primary px-5 gap-2 cursor-pointer"
            >
              <PrintOutlinedIcon sx={{ fontSize: "18px" }} />
              <span>{dictionary.orders.download}</span>
            </button>
            {canCancel && (
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="min-w-[140px] h-[var(--btn-height)] inline-flex items-center justify-center gap-1.5 px-5 text-[length:var(--font-size-btn)] font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-[var(--radius-btn)] transition-colors cursor-pointer"
              >
                <CancelOutlinedIcon sx={{ fontSize: "18px" }} />
                <span>{dictionary.orders.cancelOrder}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="my-[64px] max-w-[375px] mx-auto">
          <div className="flex justify-center">
            <img src={NoData.src} alt="no-data" />
          </div>
          <p className="mt-8 text-center text-[16px] font-semibold">
            {dictionary.common.noData}
          </p>
        </div>
      )}

      {/* Cancel Order Confirmation Dialog */}
      <Dialog
        open={confirmCancelOpen}
        onClose={() => !isCancelling && setConfirmCancelOpen(false)}
        PaperProps={{ sx: { borderRadius: "16px", p: 0.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#2B2D33" }}>
          {dictionary.orders.confirmCancelTitle}
        </DialogTitle>
        <DialogContent>
          <p className="text-[14px] text-[#596780]">
            {dictionary.orders.confirmCancelDesc}
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmCancelOpen(false)}
            disabled={isCancelling}
            sx={{ textTransform: "none", color: "#6B7280", fontWeight: 600 }}
          >
            {dictionary.common.cancel}
          </Button>
          <Button
            onClick={handleConfirmCancel}
            disabled={isCancelling}
            variant="contained"
            color="error"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "10px",
              boxShadow: "none",
            }}
          >
            {isCancelling ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              dictionary.orders.cancelOrder
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Extend Rental Dialog */}
      <Dialog
        open={extendOpen}
        onClose={() => !isExtending && setExtendOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isVi ? "Gia hạn chuyến đi" : "Extend Rental"}
        </DialogTitle>
        <DialogContent>
          <p className="text-[13px] text-[#596780] mb-3">
            {isVi
              ? "Chọn ngày trả xe mới (phải sau ngày trả hiện tại). Hệ thống sẽ kiểm tra lịch trống của xe trước khi xác nhận."
              : "Pick a new return date (after current drop-off). We will check car availability before confirming."}
          </p>
          <label className="block text-[12px] font-semibold text-[#596780] mb-1.5">
            {isVi ? "Ngày trả xe mới *" : "New Drop-off Date *"}
          </label>
          <input
            type="date"
            min={minExtendDate}
            value={newDropoffDate}
            onChange={(e) => {
              setNewDropoffDate(e.target.value);
              setExtendError("");
            }}
            className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
          />
          {extendError && (
            <div className="mt-3 p-3 rounded-[var(--radius-inner)] bg-[#FEF2F2] border border-[#FECACA] text-[12.5px] font-medium text-[#B91C1C]">
              {extendError}
            </div>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setExtendOpen(false)}
            disabled={isExtending}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={handleConfirmExtend}
            disabled={isExtending || !newDropoffDate}
            variant="contained"
            sx={{
              backgroundColor: "var(--color-primary)",
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {isExtending ? (
              <CircularProgress size={18} color="inherit" />
            ) : isVi ? (
              "Xác nhận gia hạn"
            ) : (
              "Confirm Extension"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
