"use client";

import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import Notify from "../Notify";
import {
  OrderSettlement,
  addAdminExtraFee,
  deleteAdminExtraFee,
  getOrderSettlement,
  updateAdminDeposit,
} from "@/services/api/rentalLifecycleService";
import {
  DepositStatus,
  EXTRA_FEE_OPTIONS,
  ExtraFeeType,
  getDepositStatusMeta,
  getExtraFeeLabel,
} from "@/utils/orderLifecycle";

interface OrderSettlementSectionProps {
  orderId: number | string;
  orderStatus: string;
  isVi: boolean;
  isAdmin: boolean;
  refreshTrigger?: number;
  onUpdated?: () => void;
}

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || fallback;

export default function OrderSettlementSection({
  orderId,
  orderStatus,
  isVi,
  isAdmin,
  refreshTrigger = 0,
  onUpdated,
}: OrderSettlementSectionProps) {
  const [settlement, setSettlement] = useState<OrderSettlement | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingFeeId, setDeletingFeeId] = useState<number | null>(null);
  const [evidenceLightbox, setEvidenceLightbox] = useState<string | null>(null);

  // Add Extra Fee Modal state
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [feeType, setFeeType] = useState<ExtraFeeType>("cleaning");
  const [feeDesc, setFeeDesc] = useState("");
  const [feeQty, setFeeQty] = useState("1");
  const [feeUnitPrice, setFeeUnitPrice] = useState("0");
  const [feeFile, setFeeFile] = useState<File | null>(null);
  const [feePreview, setFeePreview] = useState("");
  const [savingFee, setSavingFee] = useState(false);

  // Deposit Action state
  const [holdingDeposit, setHoldingDeposit] = useState(false);
  const [refundStatus, setRefundStatus] = useState<
    Exclude<DepositStatus, "unpaid" | "held">
  >("refunded");
  const [refundAmount, setRefundAmount] = useState<string>("0");
  const [depositNote, setDepositNote] = useState("");
  const [completeOrder, setCompleteOrder] = useState(false);
  const [savingDeposit, setSavingDeposit] = useState(false);

  const loadSettlement = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrderSettlement(orderId);
      setSettlement(res);
      const refundable = Number(res?.refundable_deposit ?? 0);
      setRefundAmount(String(refundable));
      if (refundable <= 0 && Number(res?.deposit_amount ?? 0) > 0) {
        setRefundStatus("forfeited");
      } else if (
        refundable > 0 &&
        refundable < Number(res?.deposit_amount ?? 0)
      ) {
        setRefundStatus("partially_refunded");
      } else {
        setRefundStatus("refunded");
      }
      setDepositNote(res?.deposit_note ?? "");
    } catch {
      setSettlement(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadSettlement();
  }, [loadSettlement, refreshTrigger]);

  const isLocked = orderStatus === "completed" || orderStatus === "cancelled";

  const openAddFeeModal = () => {
    setFeeType("cleaning");
    setFeeDesc("");
    setFeeQty("1");
    setFeeUnitPrice("0");
    setFeeFile(null);
    setFeePreview("");
    setFeeModalOpen(true);
  };

  const calculatedFeeAmount =
    Math.max(0, Number(feeQty) || 0) * Math.max(0, Number(feeUnitPrice) || 0);

  const handleAddExtraFee = async () => {
    if (!feeDesc.trim()) {
      Notify({
        message: isVi ? "Vui lòng nhập mô tả phụ phí" : "Please enter description",
        type: "warning",
      });
      return;
    }
    const qty = Number(feeQty);
    const unitPrice = Number(feeUnitPrice);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(unitPrice) || unitPrice < 0) {
      Notify({
        message: isVi
          ? "Số lượng và đơn giá phải hợp lệ"
          : "Quantity and unit price must be valid",
        type: "warning",
      });
      return;
    }

    setSavingFee(true);
    try {
      await addAdminExtraFee(orderId, {
        fee_type: feeType,
        description: feeDesc.trim(),
        quantity: qty,
        unit_price: unitPrice,
        amount: qty * unitPrice,
        evidence: feeFile,
      });
      Notify({
        message: isVi ? "Đã thêm khoản phụ phí" : "Extra fee added",
        type: "success",
      });
      setFeeModalOpen(false);
      await loadSettlement();
      onUpdated?.();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể thêm phụ phí" : "Failed to add extra fee",
        ),
        type: "error",
      });
    } finally {
      setSavingFee(false);
    }
  };

  const handleDeleteFee = async (feeId: number) => {
    if (deletingFeeId) return;
    setDeletingFeeId(feeId);
    try {
      await deleteAdminExtraFee(orderId, feeId);
      Notify({
        message: isVi ? "Đã xóa khoản phụ phí" : "Extra fee removed",
        type: "success",
      });
      await loadSettlement();
      onUpdated?.();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể xóa phụ phí" : "Failed to delete extra fee",
        ),
        type: "error",
      });
    } finally {
      setDeletingFeeId(null);
    }
  };

  const handleMarkDepositHeld = async () => {
    if (holdingDeposit) return;
    setHoldingDeposit(true);
    try {
      await updateAdminDeposit(orderId, {
        deposit_status: "held",
        note: isVi ? "Đã xác nhận thu tiền cọc" : "Security deposit received",
      });
      Notify({
        message: isVi
          ? "Đã xác nhận thu tiền đặt cọc (Đang giữ cọc)"
          : "Deposit marked as held",
        type: "success",
      });
      await loadSettlement();
      onUpdated?.();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật trạng thái cọc thất bại" : "Failed to update deposit",
        ),
        type: "error",
      });
    } finally {
      setHoldingDeposit(false);
    }
  };

  const handleSettleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingDeposit) return;
    const numericRefund = Number(refundAmount);
    if (!Number.isFinite(numericRefund) || numericRefund < 0) {
      Notify({
        message: isVi
          ? "Số tiền hoàn cọc không hợp lệ"
          : "Invalid refund amount",
        type: "warning",
      });
      return;
    }

    setSavingDeposit(true);
    try {
      await updateAdminDeposit(orderId, {
        deposit_status: refundStatus,
        refunded_amount: refundStatus === "forfeited" ? 0 : numericRefund,
        note: depositNote.trim() || undefined,
        complete_order: orderStatus === "returned" ? completeOrder : false,
      });
      Notify({
        message: isVi
          ? "Đã cập nhật quyết toán tiền cọc thành công!"
          : "Deposit settlement updated successfully!",
        type: "success",
      });
      await loadSettlement();
      onUpdated?.();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Quyết toán tiền cọc thất bại" : "Failed to settle deposit",
        ),
        type: "error",
      });
    } finally {
      setSavingDeposit(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
        <CircularProgress size={20} sx={{ color: "#EA6A1F" }} />
        <span>
          {isVi
            ? "Đang tải thông tin cọc & phụ phí..."
            : "Loading deposit & settlement..."}
        </span>
      </div>
    );
  }

  if (!settlement) {
    return (
      <div className="p-6 text-center text-[13px] text-[#6B7280]">
        {isVi
          ? "Chưa có dữ liệu quyết toán cho đơn hàng này."
          : "No settlement data available for this order."}
      </div>
    );
  }

  const depositMeta = getDepositStatusMeta(settlement.deposit_status, isVi);
  const extraFees = settlement.extra_fees ?? [];

  return (
    <div className="space-y-5">
      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold text-[#6B7280]">
              {isVi ? "Tiền đặt cọc" : "Security Deposit"}
            </p>
            <span
              className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${depositMeta.badgeCls}`}
            >
              {depositMeta.label}
            </span>
          </div>
          <p className="mt-2 text-[22px] font-extrabold text-[#2B2D33]">
            ${Number(settlement.deposit_amount ?? 0).toLocaleString()}
          </p>
          {settlement.deposit_paid_at && (
            <p className="mt-1 text-[11px] text-[#6B7280]">
              {isVi ? "Thu lúc" : "Held at"}:{" "}
              {dayjs(settlement.deposit_paid_at).format("DD/MM/YYYY HH:mm")}
            </p>
          )}
        </div>

        <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200">
          <p className="text-[12px] font-semibold text-[#6B7280]">
            {isVi ? "Tổng phụ phí phát sinh" : "Total Extra Fees"}
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-[#EA6A1F]">
            ${Number(settlement.extra_fees_total ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            {extraFees.length}{" "}
            {isVi ? "khoản phụ phí" : "extra fee item(s)"}
          </p>
        </div>

        <div className="p-4 rounded-[var(--radius-inner)] bg-[#ECFDF5] border border-[#A7F3D0]">
          <p className="text-[12px] font-semibold text-[#047857]">
            {isVi ? "Tiền cọc hoàn lại khách" : "Refundable Deposit"}
          </p>
          <p className="mt-2 text-[22px] font-extrabold text-[#047857]">
            ${Number(settlement.refundable_deposit ?? 0).toLocaleString()}
          </p>
          {settlement.deposit_refunded_at && (
            <p className="mt-1 text-[11px] text-[#065F46]">
              {isVi ? "Đã hoàn" : "Refunded"}:{" "}
              ${Number(settlement.deposit_refunded_amount ?? 0).toLocaleString()}{" "}
              ({dayjs(settlement.deposit_refunded_at).format("DD/MM/YYYY")})
            </p>
          )}
        </div>

        <div
          className={`p-4 rounded-[var(--radius-inner)] border ${
            (settlement.additional_due ?? 0) > 0
              ? "bg-[#FEF2F2] border-[#FECACA]"
              : "bg-[#FAF8F5] border-[#F3EAE2]"
          }`}
        >
          <p
            className={`text-[12px] font-semibold ${
              (settlement.additional_due ?? 0) > 0
                ? "text-[#B91C1C]"
                : "text-[#6B7280]"
            }`}
          >
            {isVi ? "Khách cần đóng thêm" : "Additional Due"}
          </p>
          <p
            className={`mt-2 text-[22px] font-extrabold ${
              (settlement.additional_due ?? 0) > 0
                ? "text-[#B91C1C]"
                : "text-[#2B2D33]"
            }`}
          >
            ${Number(settlement.additional_due ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#6B7280]">
            {(settlement.additional_due ?? 0) > 0
              ? isVi
                ? "Phụ phí vượt quá tiền đặt cọc"
                : "Extra fees exceed deposit"
              : isVi
                ? "Không phát sinh thêm"
                : "No extra balance due"}
          </p>
        </div>
      </div>

      {/* Extra Fees Table */}
      <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-white border border-zinc-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="text-[15px] font-bold text-[#2B2D33]">
            {isVi ? "Chi tiết phụ phí phát sinh" : "Extra Fees Breakdown"}
          </p>
          {isAdmin && !isLocked && (
            <button
              type="button"
              onClick={openAddFeeModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <AddCircleOutlineIcon sx={{ fontSize: "17px" }} />
              <span>{isVi ? "Thêm phụ phí" : "Add Extra Fee"}</span>
            </button>
          )}
        </div>

        {extraFees.length === 0 ? (
          <div className="py-6 text-center text-[13px] text-[#6B7280] bg-[#FAF8F5] rounded-lg border border-dashed border-zinc-200">
            {isVi
              ? "Không có khoản phụ phí nào phát sinh."
              : "No extra fees recorded."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-zinc-200 text-[11.5px] uppercase text-[#6B7280]">
                  <th className="py-2 px-2.5 font-semibold">
                    {isVi ? "Loại phí" : "Type"}
                  </th>
                  <th className="py-2 px-2.5 font-semibold">
                    {isVi ? "Mô tả" : "Description"}
                  </th>
                  <th className="py-2 px-2.5 font-semibold text-right">
                    {isVi ? "SL × Đơn giá" : "Qty × Unit"}
                  </th>
                  <th className="py-2 px-2.5 font-semibold text-right">
                    {isVi ? "Thành tiền" : "Amount"}
                  </th>
                  <th className="py-2 px-2.5 font-semibold text-center">
                    {isVi ? "Minh chứng" : "Evidence"}
                  </th>
                  {isAdmin && !isLocked && (
                    <th className="py-2 px-2.5 font-semibold text-right">
                      {isVi ? "Xóa" : "Remove"}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {extraFees.map((fee) => (
                  <tr
                    key={fee.id}
                    className="border-b border-zinc-100 last:border-none text-[13px]"
                  >
                    <td className="py-2.5 px-2.5 align-middle">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[#2B2D33]">
                          {getExtraFeeLabel(fee.fee_type, isVi)}
                        </span>
                        {fee.is_auto && (
                          <span className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold">
                            {isVi ? "Tự động" : "Auto"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 align-middle text-[#4B5563]">
                      {fee.description}
                    </td>
                    <td className="py-2.5 px-2.5 align-middle text-right text-[#596780] whitespace-nowrap">
                      {fee.quantity} × ${Number(fee.unit_price).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2.5 align-middle text-right font-bold text-[#EA6A1F] whitespace-nowrap">
                      ${Number(fee.amount).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-2.5 align-middle text-center">
                      {fee.evidence_url ? (
                        <button
                          type="button"
                          onClick={() =>
                            setEvidenceLightbox(fee.evidence_url || null)
                          }
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#139BA4] hover:underline cursor-pointer"
                        >
                          <ImageOutlinedIcon sx={{ fontSize: "16px" }} />
                          <span>{isVi ? "Xem ảnh" : "View"}</span>
                        </button>
                      ) : (
                        <span className="text-[12px] text-zinc-400">—</span>
                      )}
                    </td>
                    {isAdmin && !isLocked && (
                      <td className="py-2.5 px-2.5 align-middle text-right">
                        <button
                          type="button"
                          disabled={deletingFeeId === fee.id}
                          onClick={() => handleDeleteFee(fee.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                          title={isVi ? "Xóa phụ phí" : "Delete fee"}
                        >
                          {deletingFeeId === fee.id ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <DeleteOutlineIcon sx={{ fontSize: "17px" }} />
                          )}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Deposit Note (if any) */}
      {settlement.deposit_note && (
        <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] text-[13px] text-[#4B5563]">
          <strong className="text-[#2B2D33]">
            {isVi ? "Ghi chú tiền cọc: " : "Deposit note: "}
          </strong>
          {settlement.deposit_note}
        </div>
      )}

      {/* Admin Deposit Management Panel */}
      {isAdmin && !isLocked && (
        <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AccountBalanceWalletOutlinedIcon
                sx={{ fontSize: "20px", color: "#0E7C84" }}
              />
              <p className="text-[14.5px] font-bold text-[#2B2D33]">
                {isVi ? "Xử lý tiền cọc (Admin)" : "Deposit Management (Admin)"}
              </p>
            </div>

            {settlement.deposit_status === "unpaid" && (
              <button
                type="button"
                disabled={holdingDeposit}
                onClick={handleMarkDepositHeld}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-btn)] bg-[#139BA4] hover:bg-[#0E7C84] disabled:opacity-60 text-white text-[13px] font-bold transition-colors cursor-pointer"
              >
                {holdingDeposit ? (
                  <CircularProgress size={15} color="inherit" />
                ) : (
                  <CheckCircleOutlineIcon sx={{ fontSize: "17px" }} />
                )}
                <span>
                  {isVi
                    ? "Xác nhận đã thu cọc (Đang giữ cọc)"
                    : "Confirm Deposit Held"}
                </span>
              </button>
            )}
          </div>

          <form
            onSubmit={handleSettleDeposit}
            className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 border-t border-zinc-200/80"
          >
            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Trạng thái chốt cọc" : "Settlement Status"}
              </label>
              <select
                value={refundStatus}
                onChange={(e) => {
                  const val = e.target.value as Exclude<
                    DepositStatus,
                    "unpaid" | "held"
                  >;
                  setRefundStatus(val);
                  if (val === "forfeited") setRefundAmount("0");
                }}
                className="w-full h-[38px] px-3 text-[13px] bg-white border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              >
                <option value="refunded">
                  {isVi ? "Hoàn toàn bộ cọc (refunded)" : "Full Refund"}
                </option>
                <option value="partially_refunded">
                  {isVi
                    ? "Hoàn một phần (partially_refunded)"
                    : "Partial Refund"}
                </option>
                <option value="forfeited">
                  {isVi ? "Khấu trừ toàn bộ (forfeited)" : "Forfeited"}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Số tiền hoàn lại ($)" : "Refunded Amount ($)"}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                disabled={refundStatus === "forfeited"}
                value={refundStatus === "forfeited" ? "0" : refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="w-full h-[38px] px-3 text-[13px] bg-white disabled:bg-zinc-100 border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Ghi chú quyết toán" : "Settlement Note"}
              </label>
              <input
                type="text"
                value={depositNote}
                onChange={(e) => setDepositNote(e.target.value)}
                placeholder={
                  isVi
                    ? "VD: Đã chuyển khoản hoàn cọc..."
                    : "e.g. Bank transfer refund completed..."
                }
                className="w-full h-[38px] px-3 text-[13px] bg-white border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
              {orderStatus === "returned" ? (
                <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2B2D33] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={completeOrder}
                    onChange={(e) => setCompleteOrder(e.target.checked)}
                    className="w-4 h-4 accent-[#EA6A1F]"
                  />
                  <span>
                    {isVi
                      ? "Đồng thời chuyển đơn sang Hoàn tất (completed)"
                      : "Also mark order as Completed"}
                  </span>
                </label>
              ) : (
                <div />
              )}

              <button
                type="submit"
                disabled={savingDeposit}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-60 text-white text-[13px] font-bold transition-colors cursor-pointer"
              >
                {savingDeposit && (
                  <CircularProgress size={15} color="inherit" />
                )}
                <span>
                  {isVi ? "Chốt hoàn cọc" : "Confirm Deposit Settlement"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Evidence Lightbox */}
      <Dialog
        open={Boolean(evidenceLightbox)}
        onClose={() => setEvidenceLightbox(null)}
        maxWidth="md"
        fullWidth
      >
        <div className="relative bg-black flex items-center justify-center min-h-[280px]">
          <button
            type="button"
            onClick={() => setEvidenceLightbox(null)}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#2B2D33] flex items-center justify-center cursor-pointer"
          >
            <CloseIcon sx={{ fontSize: "20px" }} />
          </button>
          {evidenceLightbox && (
            <img
              src={evidenceLightbox}
              alt="Evidence"
              className="max-h-[80vh] max-w-full object-contain"
            />
          )}
        </div>
      </Dialog>

      {/* Add Extra Fee Modal */}
      <Dialog
        open={feeModalOpen}
        onClose={() => !savingFee && setFeeModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isVi ? "Thêm khoản phụ phí" : "Add Extra Fee"}
        </DialogTitle>
        <DialogContent dividers className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#596780] mb-1">
              {isVi ? "Loại phụ phí *" : "Fee Type *"}
            </label>
            <select
              value={feeType}
              onChange={(e) => setFeeType(e.target.value as ExtraFeeType)}
              className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            >
              {EXTRA_FEE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isVi ? opt.vi : opt.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#596780] mb-1">
              {isVi ? "Mô tả chi tiết *" : "Description *"}
            </label>
            <input
              type="text"
              value={feeDesc}
              onChange={(e) => setFeeDesc(e.target.value)}
              placeholder={
                isVi
                  ? "VD: Vệ sinh nội thất bị bẩn..."
                  : "e.g. Interior deep cleaning..."
              }
              className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Số lượng *" : "Quantity *"}
              </label>
              <input
                type="number"
                min={0.1}
                step="any"
                value={feeQty}
                onChange={(e) => setFeeQty(e.target.value)}
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Đơn giá ($) *" : "Unit Price ($) *"}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={feeUnitPrice}
                onChange={(e) => setFeeUnitPrice(e.target.value)}
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#FFF3EB] border border-[#FED7AA] flex items-center justify-between text-[13px]">
            <span className="font-semibold text-[#9A3412]">
              {isVi ? "Thành tiền dự kiến:" : "Calculated Amount:"}
            </span>
            <span className="text-[16px] font-extrabold text-[#EA6A1F]">
              ${calculatedFeeAmount.toLocaleString()}
            </span>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#596780] mb-1">
              {isVi ? "Ảnh minh chứng (tùy chọn)" : "Evidence Photo (optional)"}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setFeeFile(file);
                setFeePreview(file ? URL.createObjectURL(file) : "");
              }}
              className="w-full text-[12.5px] text-[#596780]"
            />
            {feePreview && (
              <img
                src={feePreview}
                alt="Evidence preview"
                className="mt-2 w-24 h-24 rounded-lg object-cover border border-zinc-200"
              />
            )}
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setFeeModalOpen(false)}
            disabled={savingFee}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={handleAddExtraFee}
            disabled={savingFee}
            variant="contained"
            sx={{
              backgroundColor: "var(--color-primary)",
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {savingFee ? (
              <CircularProgress size={18} color="inherit" />
            ) : isVi ? (
              "Lưu phụ phí"
            ) : (
              "Save Fee"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
