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
import OrderLifecycleStepper from "../OrderLifecycleStepper";
import OrderContractSection from "../OrderContractSection";
import OrderHandoverSection from "../OrderHandoverSection";
import OrderSettlementSection from "../OrderSettlementSection";
import { updateAdminOrderStatus } from "@/services/api/adminService";
import {
  ORDER_STATUS_TRANSITIONS,
  OrderStatus,
  getOrderStatusLabel,
  getTransitionGuard,
} from "@/utils/orderLifecycle";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import Tooltip from "@mui/material/Tooltip";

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
  const [activeLifecycleTab, setActiveLifecycleTab] = useState<
    "contract" | "handover" | "settlement"
  >("contract");
  const [lifecycleRefreshKey, setLifecycleRefreshKey] = useState(0);
  const [adminStatusNote, setAdminStatusNote] = useState("");
  const [updatingAdminStatus, setUpdatingAdminStatus] = useState(false);

  const isAdmin = currentUser?.role === "admin";

  const handleLifecycleUpdated = () => {
    dispatch(getOrderDetail(order_id));
    setLifecycleRefreshKey((k) => k + 1);
  };

  const handleAdminTransition = async (nextStatus: OrderStatus) => {
    if (!orderDetail || updatingAdminStatus) return;
    setUpdatingAdminStatus(true);
    try {
      const updated = await updateAdminOrderStatus(
        orderDetail.id,
        nextStatus,
        adminStatusNote,
      );
      setAdminStatusNote("");
      Notify({
        message: isVi
          ? `Đã chuyển trạng thái sang "${getOrderStatusLabel(updated.status, true)}"`
          : `Order transitioned to "${getOrderStatusLabel(updated.status, false)}"`,
        type: "success",
      });
      handleLifecycleUpdated();
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message:
          apiMsg ||
          (isVi ? "Chuyển trạng thái thất bại" : "Failed to update status"),
        type: "error",
      });
    } finally {
      setUpdatingAdminStatus(false);
    }
  };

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
    orderDetail?.status === "paid" ||
    orderDetail?.status === "pending" ||
    orderDetail?.status === "confirmed" ||
    orderDetail?.status === "picked_up";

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

          {/* Order Lifecycle Stepper */}
          <OrderLifecycleStepper
            status={orderDetail.status}
            isVi={isVi}
            createdAt={orderDetail.created_at}
            confirmedAt={orderDetail.confirmed_at}
            pickedUpAt={orderDetail.picked_up_at}
            returnedAt={orderDetail.returned_at}
            completedAt={orderDetail.completed_at}
            contractStatus={orderDetail.contract_status}
            hasPickupHandover={orderDetail.has_pickup_handover}
            hasReturnHandover={orderDetail.has_return_handover}
            depositStatus={orderDetail.deposit_status}
            depositAmount={orderDetail.deposit_amount}
          />

          {/* Admin State-Machine Quick Transition Bar */}
          {isAdmin &&
            (ORDER_STATUS_TRANSITIONS[orderDetail.status as OrderStatus]
              ?.length ?? 0) > 0 && (
              <div className="no-print mt-4 p-4 rounded-[var(--radius-inner)] bg-[#1E2430] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] uppercase tracking-wider text-zinc-400 font-semibold">
                    {isVi
                      ? "Điều phối vòng đời đơn (Admin)"
                      : "Admin Lifecycle Actions"}
                  </p>
                  <p className="text-[13px] text-zinc-200 mt-0.5">
                    {isVi
                      ? "Chuyển trạng thái hợp lệ tiếp theo theo quy trình:"
                      : "Transition order to the next valid stage:"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={adminStatusNote}
                    onChange={(e) => setAdminStatusNote(e.target.value)}
                    placeholder={
                      isVi ? "Ghi chú (tùy chọn)..." : "Optional note..."
                    }
                    className="h-[36px] px-3 text-[12.5px] bg-white/10 border border-white/20 rounded-[var(--radius-input)] text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#EA6A1F] w-full sm:w-[210px]"
                  />
                  {(
                    ORDER_STATUS_TRANSITIONS[
                      orderDetail.status as OrderStatus
                    ] ?? []
                  ).map((nextStatus) => {
                    const guard = getTransitionGuard(
                      orderDetail,
                      nextStatus,
                      isVi,
                    );
                    const isDanger = nextStatus === "cancelled";
                    const btn = (
                      <button
                        type="button"
                        disabled={!guard.allowed || updatingAdminStatus}
                        onClick={() => handleAdminTransition(nextStatus)}
                        className={`h-[36px] px-3.5 rounded-[var(--radius-btn)] text-[12.5px] font-bold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isDanger
                            ? "bg-red-600 hover:bg-red-700 text-white"
                            : "bg-[#EA6A1F] hover:bg-[#D45A14] text-white"
                        }`}
                      >
                        {updatingAdminStatus ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          `→ ${getOrderStatusLabel(nextStatus, isVi)}`
                        )}
                      </button>
                    );
                    return guard.allowed ? (
                      <React.Fragment key={nextStatus}>{btn}</React.Fragment>
                    ) : (
                      <Tooltip key={nextStatus} title={guard.reason || ""} arrow>
                        <span className="inline-block">{btn}</span>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            )}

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
              {(orderDetail?.campaign_discount ?? 0) > 0 && (
                <div className="flex justify-between gap-4">
                  <p className="app-text font-medium text-[#6B7280]">
                    {isVi ? "Ưu đãi chiến dịch:" : "Campaign Discount:"}
                  </p>
                  <p className="app-text font-semibold text-[#047857]">
                    -${orderDetail?.campaign_discount}
                  </p>
                </div>
              )}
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
              {(orderDetail?.deposit_amount ?? 0) > 0 && (
                <div className="mt-2 p-2.5 rounded-lg bg-[#E8F7F8] border border-[#B2E6E9] flex justify-between gap-4">
                  <p className="text-[13.5px] font-bold text-[#0E7C84]">
                    {isVi
                      ? "Tiền đặt cọc bảo đảm (hoàn lại):"
                      : "Security Deposit (refundable):"}
                  </p>
                  <p className="text-[14.5px] font-extrabold text-[#0E7C84]">
                    ${Number(orderDetail.deposit_amount).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {vietQrData && <VietQrCard data={vietQrData} isVi={isVi} />}

          {/* Rental Lifecycle & Legal Tabs (E-Contract, Handover, Settlement) */}
          <div className="no-print mt-8 rounded-[var(--radius-card)] border border-[#F3E5D8] bg-white overflow-hidden">
            <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-[#FAF8F5] border-b border-[#F3EAE2]">
              <button
                type="button"
                onClick={() => setActiveLifecycleTab("contract")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-btn)] text-[13px] font-bold transition-colors cursor-pointer ${
                  activeLifecycleTab === "contract"
                    ? "bg-[#EA6A1F] text-white shadow-sm"
                    : "text-[#596780] hover:bg-white hover:text-[#2B2D33]"
                }`}
              >
                <DescriptionOutlinedIcon sx={{ fontSize: "17px" }} />
                <span>
                  {isVi ? "Hợp đồng điện tử" : "E-Contract"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveLifecycleTab("handover")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-btn)] text-[13px] font-bold transition-colors cursor-pointer ${
                  activeLifecycleTab === "handover"
                    ? "bg-[#EA6A1F] text-white shadow-sm"
                    : "text-[#596780] hover:bg-white hover:text-[#2B2D33]"
                }`}
              >
                <FactCheckOutlinedIcon sx={{ fontSize: "17px" }} />
                <span>
                  {isVi ? "Biên bản Giao / Nhận xe" : "Handover Checklist"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveLifecycleTab("settlement")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-btn)] text-[13px] font-bold transition-colors cursor-pointer ${
                  activeLifecycleTab === "settlement"
                    ? "bg-[#EA6A1F] text-white shadow-sm"
                    : "text-[#596780] hover:bg-white hover:text-[#2B2D33]"
                }`}
              >
                <AccountBalanceWalletOutlinedIcon sx={{ fontSize: "17px" }} />
                <span>
                  {isVi ? "Tiền cọc & Phụ phí" : "Deposit & Extra Fees"}
                </span>
                {(orderDetail.extra_fees_total ?? 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-white/90 text-[#EA6A1F]">
                    +${orderDetail.extra_fees_total}
                  </span>
                )}
              </button>
            </div>

            <div className="p-4 sm:p-5">
              {activeLifecycleTab === "contract" && (
                <OrderContractSection
                  orderId={orderDetail.id}
                  orderStatus={orderDetail.status}
                  lang={lang}
                  isVi={isVi}
                  isAdmin={isAdmin}
                  refreshTrigger={lifecycleRefreshKey}
                  onUpdated={handleLifecycleUpdated}
                />
              )}

              {activeLifecycleTab === "handover" && (
                <OrderHandoverSection
                  orderId={orderDetail.id}
                  orderStatus={orderDetail.status}
                  isVi={isVi}
                  isAdmin={isAdmin}
                  refreshTrigger={lifecycleRefreshKey}
                  onUpdated={handleLifecycleUpdated}
                />
              )}

              {activeLifecycleTab === "settlement" && (
                <OrderSettlementSection
                  orderId={orderDetail.id}
                  orderStatus={orderDetail.status}
                  isVi={isVi}
                  isAdmin={isAdmin}
                  refreshTrigger={lifecycleRefreshKey}
                  onUpdated={handleLifecycleUpdated}
                />
              )}
            </div>
          </div>

          {/* Quick Support & Emergency SOS Shortcuts */}
          <div className="no-print mt-6 p-4 sm:p-5 rounded-[var(--radius-card)] bg-[#FAF8F5] border border-[#F3EAE2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[14.5px] font-bold text-[#2B2D33]">
                {isVi
                  ? "Cần hỗ trợ hoặc cứu hộ cho đơn hàng này?"
                  : "Need support or roadside rescue for this order?"}
              </p>
              <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                {isVi
                  ? "Nhắn tin trực tiếp với CSKH RentGo hoặc gửi yêu cầu cứu hộ SOS 24/7 kèm vị trí GPS."
                  : "Chat directly with RentGo Support or request 24/7 emergency roadside rescue."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href={`/${lang}/messages?order_id=${orderDetail.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-btn)] bg-[#FFF3EB] hover:bg-[#EA6A1F] text-[#C85312] hover:text-white border border-[#FADAC1] text-[13px] font-bold transition-colors"
              >
                <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: "17px" }} />
                <span>
                  {isVi
                    ? "Nhắn tin hỗ trợ về đơn này"
                    : "Chat Support About Order"}
                </span>
              </Link>
              {["paid", "confirmed", "picked_up", "returned"].includes(
                orderDetail.status,
              ) && (
                <Link
                  href={`/${lang}/sos?order_id=${orderDetail.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--radius-btn)] bg-[#FEF2F2] hover:bg-[#DC2626] text-[#B91C1C] hover:text-white border border-[#FECACA] text-[13px] font-bold transition-colors"
                >
                  <ReportProblemOutlinedIcon sx={{ fontSize: "17px" }} />
                  <span>
                    {isVi ? "Gửi cứu hộ SOS" : "Emergency SOS Rescue"}
                  </span>
                </Link>
              )}
            </div>
          </div>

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
