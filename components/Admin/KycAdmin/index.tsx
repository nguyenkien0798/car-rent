"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ZoomInOutlinedIcon from "@mui/icons-material/ZoomInOutlined";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminUserItem,
  getAdminKycList,
  reviewAdminKyc,
} from "@/services/api/adminService";

const PAGE_SIZE = 20;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export default function KycAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState<AdminUserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<
    "pending" | "approved" | "rejected"
  >("pending");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminUserItem | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const loadKyc = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminKycList({
        page,
        limit: PAGE_SIZE,
        kyc_status: statusFilter,
      });
      setItems(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách KYC" : "Failed to load KYC list",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadKyc();
  }, [isLoadingUser, isAdmin, loadKyc]);

  const handleApprove = async (target: AdminUserItem) => {
    setActingId(target.id);
    try {
      await reviewAdminKyc(target.id, { status: "approved" });
      Notify({
        message: isVi
          ? `Đã duyệt hồ sơ KYC của ${target.full_name || target.email}`
          : `Approved KYC for ${target.full_name || target.email}`,
        type: "success",
      });
      loadKyc();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Duyệt KYC thất bại" : "Failed to approve KYC",
        ),
        type: "error",
      });
    } finally {
      setActingId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    setActingId(rejectTarget.id);
    try {
      await reviewAdminKyc(rejectTarget.id, {
        status: "rejected",
        note: rejectNote.trim() || undefined,
      });
      Notify({
        message: isVi ? "Đã từ chối hồ sơ KYC" : "KYC rejected",
        type: "success",
      });
      setRejectTarget(null);
      setRejectNote("");
      loadKyc();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Từ chối KYC thất bại" : "Failed to reject KYC",
        ),
        type: "error",
      });
    } finally {
      setActingId(null);
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="kyc">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {isVi ? "Duyệt hồ sơ GPLX / KYC" : "KYC Verification Review"}
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi ? `Tổng cộng ${total} hồ sơ` : `Total ${total} submissions`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { value: "pending", label: isVi ? "Chờ duyệt" : "Pending" },
                { value: "approved", label: isVi ? "Đã duyệt" : "Approved" },
                { value: "rejected", label: isVi ? "Đã từ chối" : "Rejected" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[200px] rounded-2xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Không có hồ sơ KYC nào" : "No KYC submissions"}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-[#FAF8F5] border border-[#F3EAE2] flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      item.license_image_url &&
                      setZoomImageUrl(item.license_image_url)
                    }
                    className="relative group w-full sm:w-[160px] h-[110px] rounded-xl overflow-hidden bg-white border border-[#F3E5D8] shrink-0 cursor-pointer"
                  >
                    {item.license_image_url ? (
                      <>
                        <img
                          src={item.license_image_url}
                          alt={item.license_number || "License"}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <ZoomInOutlinedIcon />
                        </span>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[12px] text-[#9CA3AF]">
                        No Image
                      </div>
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[15px] font-bold text-[#2B2D33] truncate">
                      {item.full_name || "-"}
                    </p>
                    <p className="text-[12px] text-[#6B7280] truncate">
                      {item.email}
                    </p>
                    {item.phone && (
                      <p className="text-[12px] text-[#6B7280]">{item.phone}</p>
                    )}
                    <p className="pt-1 text-[13px] font-semibold text-[#2B2D33]">
                      {isVi ? "Số GPLX:" : "License #:"}{" "}
                      <span className="text-[#EA6A1F]">
                        {item.license_number || "-"}
                      </span>
                    </p>
                    {item.kyc_note && (
                      <p className="text-[12px] text-[#B91C1C]">
                        {isVi ? "Ghi chú:" : "Note:"} {item.kyc_note}
                      </p>
                    )}
                  </div>
                </div>

                {statusFilter === "pending" && (
                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EFE3D7]">
                    <button
                      type="button"
                      disabled={actingId === item.id}
                      onClick={() => {
                        setRejectTarget(item);
                        setRejectNote("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-input)] bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[13px] font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <CancelOutlinedIcon sx={{ fontSize: "17px" }} />
                      <span>{isVi ? "Từ chối" : "Reject"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={actingId === item.id}
                      onClick={() => handleApprove(item)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--radius-input)] bg-[#139BA4] hover:bg-[#0E7C84] text-white text-[13px] font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircleOutlineIcon sx={{ fontSize: "17px" }} />
                      <span>{isVi ? "Duyệt" : "Approve"}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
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
              alt="License full preview"
              className="max-h-[75vh] mx-auto rounded-xl object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isVi ? "Từ chối hồ sơ KYC" : "Reject KYC Submission"}
        </DialogTitle>
        <DialogContent>
          <p className="text-[13px] text-[#596780] mb-3">
            {isVi
              ? "Nhập lý do từ chối để người dùng biết và tải lại ảnh hợp lệ:"
              : "Provide a rejection reason so the user can resubmit:"}
          </p>
          <textarea
            rows={3}
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder={
              isVi
                ? "VD: Ảnh bị mờ, không rõ số GPLX..."
                : "e.g. Image is blurry or license number unreadable..."
            }
            className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F] resize-none"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setRejectTarget(null)}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmReject}
            disabled={Boolean(actingId)}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            {isVi ? "Xác nhận từ chối" : "Confirm Reject"}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminShell>
  );
}
