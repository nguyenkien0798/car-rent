"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import { downloadCsv } from "@/utils/csv";
import OrderChatBox from "@/components/OrderChatBox";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminOrder,
  OrderStatus,
  getAdminOrders,
  updateAdminOrderStatus,
} from "@/services/api/adminService";
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_BADGE,
  ORDER_STATUS_TRANSITIONS,
  getContractStatusMeta,
  getDepositStatusMeta,
  getOrderStatusLabel,
  getTransitionGuard,
} from "@/utils/orderLifecycle";

const PAGE_SIZE = 10;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export default function OrdersAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [chatOrder, setChatOrder] = useState<AdminOrder | null>(null);
  const [transitionDialog, setTransitionDialog] = useState<{
    order: AdminOrder;
    nextStatus: OrderStatus;
  } | null>(null);
  const [transitionNote, setTransitionNote] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminOrders({
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
        search: searchQuery,
      });
      setOrders(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách đơn hàng" : "Failed to load orders",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadOrders();
  }, [isLoadingUser, isAdmin, loadOrders]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleStatusChange = async (
    orderId: number,
    nextStatus: OrderStatus,
    note?: string,
  ) => {
    setUpdatingId(orderId);
    try {
      const updated = await updateAdminOrderStatus(orderId, nextStatus, note);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: updated.status } : o,
        ),
      );
      Notify({
        message: isVi
          ? `Đã cập nhật đơn ${updated.code} sang "${getOrderStatusLabel(updated.status, true)}"`
          : `Updated order ${updated.code} to "${getOrderStatusLabel(updated.status, false)}"`,
        type: "success",
      });
      setTransitionDialog(null);
      setTransitionNote("");
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật trạng thái thất bại" : "Failed to update status",
        ),
        type: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const filterTabs: { value: OrderStatus | ""; label: string }[] = [
    { value: "", label: isVi ? "Tất cả" : "All" },
    ...ALL_ORDER_STATUSES.map((st) => ({
      value: st,
      label: getOrderStatusLabel(st, isVi),
    })),
  ];

  const handleExportOrdersCsv = () => {
    if (!orders.length) return;
    downloadCsv(
      `rentgo-orders-page-${page}.csv`,
      isVi
        ? [
            "Mã đơn",
            "Ngày tạo",
            "Khách hàng",
            "SĐT",
            "Xe thuê",
            "Trạng thái",
            "Giảm giá ($)",
            "Tổng tiền ($)",
          ]
        : [
            "Code",
            "Created At",
            "Customer",
            "Phone",
            "Cars",
            "Status",
            "Discount ($)",
            "Total ($)",
          ],
      orders.map((o) => [
        o.code,
        dayjs(o.created_at).format("DD/MM/YYYY HH:mm"),
        o.customer_name,
        o.phone_number,
        (o.items ?? []).map((i) => i.car_name).join(" | "),
        getOrderStatusLabel(o.status, isVi),
        o.coupon_discount ?? 0,
        o.total ?? 0,
      ]),
    );
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="orders">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {isVi ? "Quản lý đơn thuê" : "Order Management"}
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi
                ? `Tổng cộng ${total} đơn hàng`
                : `Total ${total} orders`}
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 w-full md:w-auto"
          >
            <div className="relative flex-1 md:w-[280px]">
              <SearchIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isVi
                    ? "Tìm mã đơn, tên, SĐT..."
                    : "Search code, name, phone..."
                }
                className="w-full h-[38px] pl-9 pr-3 text-[13px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
            <button
              type="submit"
              className="h-[38px] px-4 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-semibold transition-colors shrink-0"
            >
              {isVi ? "Tìm" : "Search"}
            </button>
            <button
              type="button"
              disabled={loading || !orders.length}
              onClick={handleExportOrdersCsv}
              className="h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-[var(--radius-input)] bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white disabled:opacity-50 text-[13px] font-semibold transition-colors shrink-0 cursor-pointer"
            >
              <DownloadOutlinedIcon sx={{ fontSize: "17px" }} />
              <span>{isVi ? "Xuất CSV" : "Export CSV"}</span>
            </button>
          </form>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
                  active
                    ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                    : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F] hover:text-[#EA6A1F]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Không tìm thấy đơn hàng nào" : "No orders found"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Mã đơn" : "Code"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Khách hàng" : "Customer"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Xe & Lịch thuê" : "Car & Dates"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Tổng tiền" : "Total"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Trạng thái" : "Status"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Chi tiết" : "Detail"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/60 transition-colors"
                  >
                    <td className="py-3.5 px-3 align-top">
                      <p className="text-[13px] font-bold text-[#2B2D33]">
                        {order.code}
                      </p>
                      <p className="text-[11px] text-[#6B7280] mt-0.5">
                        {dayjs(order.created_at).format("DD/MM/YYYY HH:mm")}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <p className="text-[13px] font-semibold text-[#2B2D33]">
                        {order.customer_name}
                      </p>
                      <p className="text-[12px] text-[#6B7280]">
                        {order.phone_number}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <div className="space-y-1">
                        {(order.items ?? []).map((item, idx) => (
                          <div key={`${order.id}-${item.car_id}-${idx}`}>
                            <p className="text-[13px] font-semibold text-[#2B2D33]">
                              {item.car_name}
                            </p>
                            <p className="text-[11px] text-[#596780]">
                              {dayjs(item.pickup_date).format("DD/MM/YYYY")} →{" "}
                              {dayjs(item.dropoff_date).format("DD/MM/YYYY")}
                            </p>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top text-right">
                      <p className="text-[14px] font-extrabold text-[#EA6A1F]">
                        ${Number(order.total ?? 0).toLocaleString()}
                      </p>
                      {order.coupon_discount > 0 && (
                        <p className="text-[11px] text-[#139BA4]">
                          -${order.coupon_discount} {isVi ? "giảm" : "off"}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex px-2.5 py-0.5 text-[11.5px] font-bold rounded-full border ${
                              ORDER_STATUS_BADGE[order.status] ??
                              ORDER_STATUS_BADGE.open
                            }`}
                          >
                            {getOrderStatusLabel(order.status, isVi)}
                          </span>
                          {updatingId === order.id && (
                            <CircularProgress
                              size={14}
                              sx={{ color: "#EA6A1F" }}
                            />
                          )}
                        </div>

                        {/* Lifecycle mini pills */}
                        <div className="flex flex-wrap gap-1">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                              getContractStatusMeta(order.contract_status, isVi)
                                .badgeCls
                            }`}
                          >
                            {
                              getContractStatusMeta(order.contract_status, isVi)
                                .label
                            }
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                              getDepositStatusMeta(order.deposit_status, isVi)
                                .badgeCls
                            }`}
                          >
                            {
                              getDepositStatusMeta(order.deposit_status, isVi)
                                .label
                            }
                          </span>
                        </div>

                        {/* Valid State Machine Transitions */}
                        {(ORDER_STATUS_TRANSITIONS[order.status]?.length ?? 0) >
                          0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {ORDER_STATUS_TRANSITIONS[order.status].map(
                              (nextSt) => {
                                const guard = getTransitionGuard(
                                  order,
                                  nextSt,
                                  isVi,
                                );
                                const isCancel = nextSt === "cancelled";
                                const btn = (
                                  <button
                                    type="button"
                                    disabled={
                                      !guard.allowed || updatingId === order.id
                                    }
                                    onClick={() => {
                                      setTransitionNote("");
                                      setTransitionDialog({
                                        order,
                                        nextStatus: nextSt,
                                      });
                                    }}
                                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                      isCancel
                                        ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                                        : "bg-[#FFF3EB] text-[#C85312] border-[#FED7AA] hover:bg-[#EA6A1F] hover:text-white"
                                    }`}
                                  >
                                    → {getOrderStatusLabel(nextSt, isVi)}
                                  </button>
                                );
                                return guard.allowed ? (
                                  <React.Fragment key={nextSt}>
                                    {btn}
                                  </React.Fragment>
                                ) : (
                                  <Tooltip
                                    key={nextSt}
                                    title={guard.reason || ""}
                                    arrow
                                  >
                                    <span className="inline-block">{btn}</span>
                                  </Tooltip>
                                );
                              },
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setChatOrder(order)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#EA6A1F] hover:underline cursor-pointer"
                        >
                          <ChatBubbleOutlineOutlinedIcon
                            sx={{ fontSize: "15px" }}
                          />
                          <span>Chat</span>
                        </button>
                        <Link
                          href={`/${lang}/orders/${order.id}`}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#139BA4] hover:underline"
                        >
                          <span>{isVi ? "Xem" : "View"}</span>
                          <OpenInNewIcon sx={{ fontSize: "14px" }} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pageCount > 1 && (
          <div className="mt-5 flex justify-center">
            <Pagination
              count={pageCount}
              page={page}
              onChange={(_, val) => setPage(val)}
              color="primary"
            />
          </div>
        )}
      </div>

      {/* Admin Live Chat Dialog */}
      <Dialog
        open={Boolean(chatOrder)}
        onClose={() => setChatOrder(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogContent sx={{ p: 0 }}>
          {chatOrder && (
            <OrderChatBox
              orderId={chatOrder.id}
              orderCode={chatOrder.code}
              isVi={isVi}
              currentRole="admin"
              compact
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Admin Status Transition Dialog */}
      <Dialog
        open={Boolean(transitionDialog)}
        onClose={() => !updatingId && setTransitionDialog(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isVi ? "Xác nhận chuyển trạng thái đơn" : "Confirm Status Transition"}
        </DialogTitle>
        <DialogContent className="space-y-3">
          {transitionDialog && (
            <p className="text-[13.5px] text-[#4B5563]">
              {isVi ? "Chuyển đơn" : "Move order"}{" "}
              <strong className="text-[#2B2D33]">
                {transitionDialog.order.code}
              </strong>{" "}
              {isVi ? "sang trạng thái" : "to"}{" "}
              <strong className="text-[#EA6A1F]">
                {getOrderStatusLabel(transitionDialog.nextStatus, isVi)}
              </strong>
              ?
            </p>
          )}
          <div>
            <label className="block text-[12px] font-semibold text-[#596780] mb-1">
              {isVi ? "Ghi chú (tùy chọn)" : "Note (optional)"}
            </label>
            <input
              type="text"
              value={transitionNote}
              onChange={(e) => setTransitionNote(e.target.value)}
              placeholder={
                isVi ? "Nhập ghi chú vận hành..." : "Enter operational note..."
              }
              className="w-full h-[38px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setTransitionDialog(null)}
            disabled={Boolean(updatingId)}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={() =>
              transitionDialog &&
              handleStatusChange(
                transitionDialog.order.id,
                transitionDialog.nextStatus,
                transitionNote,
              )
            }
            disabled={Boolean(updatingId)}
            variant="contained"
            color={
              transitionDialog?.nextStatus === "cancelled" ? "error" : "primary"
            }
            sx={{
              backgroundColor:
                transitionDialog?.nextStatus === "cancelled"
                  ? undefined
                  : "var(--color-primary)",
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
            }}
          >
            {updatingId ? (
              <CircularProgress size={18} color="inherit" />
            ) : isVi ? (
              "Xác nhận"
            ) : (
              "Confirm"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminShell>
  );
}
