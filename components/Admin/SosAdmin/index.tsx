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
} from "@mui/material";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ZoomInOutlinedIcon from "@mui/icons-material/ZoomInOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  SosRequestItem,
  SosStatus,
  getAdminSosList,
  getSosIssueLabel,
  getSosStatusMeta,
  updateAdminSosStatus,
} from "@/services/api/sosService";

const PAGE_SIZE = 20;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export default function SosAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState<SosRequestItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<SosStatus | "">("");
  const [loading, setLoading] = useState(true);

  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    item: SosRequestItem;
    nextStatus: SosStatus;
  } | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadSos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminSosList({
        page,
        limit: PAGE_SIZE,
        status: statusFilter,
      });
      setItems(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách cứu hộ" : "Failed to load SOS requests",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadSos();
  }, [isLoadingUser, isAdmin, loadSos]);

  useEffect(() => {
    const handleNewAlert = (event: Event) => {
      const customEvent = event as CustomEvent<SosRequestItem>;
      const incoming = customEvent.detail;
      if (!incoming || !incoming.id) {
        loadSos();
        return;
      }
      if (!statusFilter || statusFilter === incoming.status) {
        setItems((prev) =>
          prev.some((x) => x.id === incoming.id) ? prev : [incoming, ...prev],
        );
        setTotal((t) => t + 1);
      }
    };

    window.addEventListener("sos:alert", handleNewAlert);
    return () => {
      window.removeEventListener("sos:alert", handleNewAlert);
    };
  }, [statusFilter, loadSos]);

  const openActionModal = (item: SosRequestItem, nextStatus: SosStatus) => {
    setActionTarget({ item, nextStatus });
    setAdminNote(item.admin_note || "");
  };

  const handleConfirmUpdate = async () => {
    if (!actionTarget || updating) return;
    setUpdating(true);
    try {
      const updated = await updateAdminSosStatus(actionTarget.item.id, {
        status: actionTarget.nextStatus,
        admin_note: adminNote.trim() || undefined,
      });
      setItems((prev) =>
        prev.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)),
      );
      window.dispatchEvent(new CustomEvent("sos:updated", { detail: updated }));
      Notify({
        message: isVi
          ? "Đã cập nhật trạng thái cứu hộ thành công!"
          : "SOS status updated successfully!",
        type: "success",
      });
      setActionTarget(null);
      setAdminNote("");
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật trạng thái thất bại" : "Failed to update SOS status",
        ),
        type: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="sos">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33] flex items-center gap-2">
              <ReportProblemOutlinedIcon
                sx={{ fontSize: "24px", color: "#DC2626" }}
              />
              <span>
                {isVi ? "Trung tâm điều phối cứu hộ SOS" : "SOS Dispatch Center"}
              </span>
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi
                ? `Tổng cộng ${total} yêu cầu cứu hộ`
                : `Total ${total} SOS requests`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { value: "", label: isVi ? "Tất cả" : "All" },
                { value: "open", label: isVi ? "Đang mở" : "Open" },
                { value: "dispatched", label: isVi ? "Đang điều phối" : "Dispatched" },
                { value: "resolved", label: isVi ? "Đã xử lý" : "Resolved" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
                  statusFilter === tab.value
                    ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                    : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-[180px] rounded-2xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Không có yêu cầu cứu hộ nào" : "No SOS requests found"}
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const meta = getSosStatusMeta(item.status, isVi);
              const hasCoords = item.latitude != null && item.longitude != null;
              const mapsUrl = hasCoords
                ? `https://www.google.com/maps?q=${item.latitude},${item.longitude}`
                : null;

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-[var(--radius-card)] border transition-colors ${
                    item.status === "open"
                      ? "bg-[#FEF2F2]/45 border-[#FECACA]"
                      : "bg-[#FAF8F5] border-[#F3EAE2]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[12px] font-extrabold bg-red-600 text-white">
                          {getSosIssueLabel(item.issue_type, isVi)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[12px] font-bold border ${meta.badgeCls}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[12px] text-[#6B7280]">
                          {dayjs(item.created_at).format("HH:mm DD/MM/YYYY")}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] pt-1">
                        <Link
                          href={`/${lang}/orders/${item.order_id}`}
                          className="font-bold text-[#EA6A1F] hover:underline"
                        >
                          #{item.order_code || item.order_id}
                        </Link>
                        {item.car_name && (
                          <span className="font-semibold text-[#2B2D33]">
                            🚗 {item.car_name}
                          </span>
                        )}
                        {item.customer_name && (
                          <span className="text-[#4B5563]">
                            👤 {item.customer_name}
                            {item.customer_email ? ` (${item.customer_email})` : ""}
                          </span>
                        )}
                        {item.phone_number && (
                          <a
                            href={`tel:${item.phone_number}`}
                            className="inline-flex items-center gap-1 font-bold text-[#139BA4] hover:underline"
                          >
                            <PhoneOutlinedIcon sx={{ fontSize: "15px" }} />
                            <span>{item.phone_number}</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Dispatch Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      {item.status !== "dispatched" &&
                        item.status !== "resolved" && (
                          <button
                            type="button"
                            onClick={() => openActionModal(item, "dispatched")}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[12.5px] font-semibold cursor-pointer"
                          >
                            <LocalShippingOutlinedIcon sx={{ fontSize: "16px" }} />
                            <span>
                              {isVi ? "Điều phối cứu hộ" : "Dispatch Rescue"}
                            </span>
                          </button>
                        )}
                      {item.status !== "resolved" && (
                        <button
                          type="button"
                          onClick={() => openActionModal(item, "resolved")}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-input)] bg-[#139BA4] hover:bg-[#0E7C84] text-white text-[12.5px] font-semibold cursor-pointer"
                        >
                          <CheckCircleOutlineIcon sx={{ fontSize: "16px" }} />
                          <span>
                            {isVi ? "Đánh dấu đã xử lý" : "Mark Resolved"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Description, Address, Map & Photo */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-8 space-y-2">
                      {item.description && (
                        <p className="text-[13.5px] text-[#2B2D33] leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-[#596780]">
                        {item.address && <span>📍 {item.address}</span>}
                        {mapsUrl && (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#EA6A1F] hover:underline"
                          >
                            <span>
                              {isVi ? "Xem bản đồ" : "View on Map"} (
                              {item.latitude}, {item.longitude})
                            </span>
                            <OpenInNewIcon sx={{ fontSize: "14px" }} />
                          </a>
                        )}
                      </div>

                      {item.admin_note && (
                        <div className="p-3 rounded-xl bg-white border border-[#B2E6E9] text-[13px] text-[#0E7C84]">
                          <span className="font-bold">
                            {isVi ? "Ghi chú điều phối: " : "Admin note: "}
                          </span>
                          {item.admin_note}
                        </div>
                      )}
                    </div>

                    {item.photo_url && (
                      <div className="md:col-span-4 flex md:justify-end">
                        <button
                          type="button"
                          onClick={() => setZoomImageUrl(item.photo_url || null)}
                          className="relative group w-full max-w-[200px] h-[120px] rounded-xl overflow-hidden border border-[#F3E5D8] bg-white cursor-pointer"
                        >
                          <img
                            src={item.photo_url}
                            alt="SOS scene"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <ZoomInOutlinedIcon />
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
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

      {/* Image Zoom Dialog */}
      <Dialog
        open={Boolean(zoomImageUrl)}
        onClose={() => setZoomImageUrl(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 2, textAlign: "center" }}>
          {zoomImageUrl && (
            <img
              src={zoomImageUrl}
              alt="SOS full scene"
              className="max-h-[75vh] mx-auto rounded-xl object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Update Status & Admin Note Dialog */}
      <Dialog
        open={Boolean(actionTarget)}
        onClose={() => !updating && setActionTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {actionTarget?.nextStatus === "dispatched"
            ? isVi
              ? "Điều phối đội cứu hộ"
              : "Dispatch Roadside Rescue"
            : isVi
              ? "Xác nhận đã xử lý xong"
              : "Mark SOS as Resolved"}
        </DialogTitle>
        <DialogContent>
          <p className="text-[13px] text-[#596780] mb-3">
            {isVi
              ? "Nhập thông tin đội cứu hộ / SĐT kỹ thuật viên hoặc ghi chú để gửi ngay cho khách hàng:"
              : "Add rescue team details, technician phone, or ETA to notify the customer:"}
          </p>
          <textarea
            rows={3}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder={
              isVi
                ? "VD: Kỹ thuật viên Anh Tuấn (0909xxxxxx) đang di chuyển tới, dự kiến 15 phút..."
                : "e.g. Technician Tuan (+84909...) is on the way, ETA 15 mins..."
            }
            className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F] resize-none"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setActionTarget(null)}
            disabled={updating}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmUpdate}
            disabled={updating}
            sx={{
              backgroundColor:
                actionTarget?.nextStatus === "resolved"
                  ? "#139BA4"
                  : "var(--color-primary)",
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                backgroundColor:
                  actionTarget?.nextStatus === "resolved"
                    ? "#0E7C84"
                    : "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {updating ? (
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
