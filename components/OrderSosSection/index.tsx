"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import MyLocationOutlinedIcon from "@mui/icons-material/MyLocationOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import dayjs from "dayjs";
import {
  SOS_ISSUE_OPTIONS,
  SosIssueType,
  SosRequestItem,
  createOrderSos,
  getOrderSosList,
  getSosIssueLabel,
  getSosStatusMeta,
} from "@/services/api/sosService";
import Notify from "../Notify";

interface OrderSosSectionProps {
  orderId: number;
  orderStatus: string;
  defaultPhone?: string;
  isVi: boolean;
}

export default function OrderSosSection({
  orderId,
  orderStatus,
  defaultPhone = "",
  isVi,
}: OrderSosSectionProps) {
  const [sosList, setSosList] = useState<SosRequestItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [issueType, setIssueType] = useState<SosIssueType>("flat_tire");
  const [description, setDescription] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(defaultPhone);
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canTriggerSos = orderStatus === "paid";

  useEffect(() => {
    setPhoneNumber(defaultPhone);
  }, [defaultPhone]);

  useEffect(() => {
    let cancelled = false;
    getOrderSosList(orderId)
      .then((list) => {
        if (!cancelled) setSosList(list ?? []);
      })
      .catch(() => {
        if (!cancelled) setSosList([]);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  useEffect(() => {
    const handleSosUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<SosRequestItem>;
      const updated = customEvent.detail;
      if (!updated || String(updated.order_id) !== String(orderId)) return;
      setSosList((prev) => {
        const exists = prev.some((item) => item.id === updated.id);
        if (!exists) return [updated, ...prev];
        return prev.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        );
      });
    };

    window.addEventListener("sos:updated", handleSosUpdated);
    return () => {
      window.removeEventListener("sos:updated", handleSosUpdated);
    };
  }, [orderId]);

  const handleGetGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      Notify({
        message: isVi
          ? "Trình duyệt không hỗ trợ lấy vị trí GPS"
          : "Geolocation is not supported by your browser",
        type: "warning",
      });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setLocating(false);
        Notify({
          message: isVi ? "Đã lấy tọa độ GPS thành công!" : "GPS location captured!",
          type: "success",
        });
      },
      () => {
        setLocating(false);
        Notify({
          message: isVi
            ? "Không thể lấy GPS. Vui lòng cấp quyền vị trí hoặc nhập địa chỉ thủ công."
            : "Could not get GPS. Please allow location access or enter your address.",
          type: "warning",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setIssueType("flat_tire");
    setDescription("");
    setPhoneNumber(defaultPhone);
    setAddress("");
    setLatitude(null);
    setLongitude(null);
    setPhotoFile(null);
    setPhotoPreview("");
    setErrorMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const created = await createOrderSos(orderId, {
        issue_type: issueType,
        description,
        phone_number: phoneNumber,
        address,
        latitude,
        longitude,
        file: photoFile,
      });
      setSosList((prev) => [created, ...prev]);
      Notify({
        message: isVi
          ? "Đã gửi tín hiệu cứu hộ SOS! Đội hỗ trợ 24/7 đang tiếp nhận."
          : "SOS alert sent! Our 24/7 roadside team is on it.",
        type: "success",
      });
      setModalOpen(false);
      resetForm();
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      const msg =
        apiMsg ||
        (isVi ? "Không thể gửi yêu cầu cứu hộ" : "Failed to send SOS request");
      setErrorMsg(msg);
      Notify({ message: msg, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (!canTriggerSos && sosList.length === 0) {
    return null;
  }

  const timelineSteps: { key: "open" | "dispatched" | "resolved"; label: string }[] = [
    { key: "open", label: isVi ? "Tiếp nhận" : "Received" },
    { key: "dispatched", label: isVi ? "Đang tới" : "Dispatched" },
    { key: "resolved", label: isVi ? "Hoàn tất" : "Resolved" },
  ];

  const getStepIndex = (status: string) =>
    status === "resolved" ? 2 : status === "dispatched" ? 1 : 0;

  return (
    <div className="no-print mt-6 space-y-4">
      {/* Urgent SOS Trigger Banner for Paid Orders */}
      {canTriggerSos && (
        <div className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-gradient-to-r from-[#FEF2F2] via-[#FFF7F0] to-white border border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ReportProblemOutlinedIcon sx={{ fontSize: "22px" }} />
            </div>
            <div>
              <p className="text-[15px] font-extrabold text-[#991B1B]">
                {isVi
                  ? "Gặp sự cố trên đường? Cứu hộ khẩn cấp 24/7"
                  : "Roadside emergency? 24/7 SOS Assistance"}
              </p>
              <p className="text-[12.5px] text-[#7F1D1D]/85 mt-0.5">
                {isVi
                  ? "Gửi vị trí GPS và ảnh hiện trường ngay để đội kỹ thuật RentGo hỗ trợ tức thì."
                  : "Share your GPS location and scene photo for immediate roadside dispatch."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setModalOpen(true);
            }}
            className="shrink-0 h-[40px] px-5 inline-flex items-center justify-center gap-2 rounded-[var(--radius-btn)] bg-red-600 hover:bg-red-700 text-white text-[13px] font-bold shadow-sm transition-colors cursor-pointer"
          >
            <ReportProblemOutlinedIcon sx={{ fontSize: "18px" }} />
            <span>
              {isVi ? "Cứu hộ khẩn cấp 24/7 (SOS)" : "24/7 Emergency SOS"}
            </span>
          </button>
        </div>
      )}

      {/* SOS Tracking List */}
      {sosList.length > 0 && (
        <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6 space-y-4">
          <h3 className="text-[16px] font-bold text-[#2B2D33] flex items-center gap-2">
            <ReportProblemOutlinedIcon
              sx={{ fontSize: "20px", color: "#DC2626" }}
            />
            <span>
              {isVi
                ? "Theo dõi yêu cầu cứu hộ SOS"
                : "SOS Assistance Tracking"}
            </span>
          </h3>

          <div className="space-y-4">
            {sosList.map((item) => {
              const meta = getSosStatusMeta(item.status, isVi);
              const stepIdx = getStepIndex(item.status);
              const hasCoords = item.latitude != null && item.longitude != null;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-bold text-[#2B2D33]">
                        {getSosIssueLabel(item.issue_type, isVi)}
                      </span>
                      <span className="text-[11px] text-[#6B7280]">
                        &bull; {dayjs(item.created_at).format("HH:mm DD/MM/YYYY")}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[12px] font-bold border ${meta.badgeCls}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  {/* 3-Step Timeline */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {timelineSteps.map((st, idx) => {
                      const active = idx <= stepIdx;
                      return (
                        <div key={st.key} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              active ? "bg-[#139BA4]" : "bg-zinc-200"
                            }`}
                          />
                          <p
                            className={`text-[11px] font-semibold flex items-center gap-1 ${
                              active ? "text-[#0E7C84]" : "text-[#9CA3AF]"
                            }`}
                          >
                            {active && (
                              <CheckCircleOutlineIcon sx={{ fontSize: "13px" }} />
                            )}
                            <span>{st.label}</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {item.description && (
                    <p className="text-[13px] text-[#4B5563]">
                      {item.description}
                    </p>
                  )}

                  {item.admin_note && (
                    <div className="p-3 rounded-xl bg-[#E8F7F8] border border-[#B2E6E9] text-[13px] text-[#0E7C84]">
                      <span className="font-bold">
                        {isVi ? "Phản hồi từ đội cứu hộ: " : "Dispatch note: "}
                      </span>
                      {item.admin_note}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#596780]">
                    {item.address && <span>📍 {item.address}</span>}
                    {hasCoords && (
                      <a
                        href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#EA6A1F] hover:underline"
                      >
                        <span>
                          {isVi ? "Xem vị trí trên Google Maps" : "Open Google Maps"}
                        </span>
                        <OpenInNewIcon sx={{ fontSize: "13px" }} />
                      </a>
                    )}
                  </div>

                  {item.photo_url && (
                    <img
                      src={item.photo_url}
                      alt="SOS scene"
                      className="w-full max-w-[240px] h-[140px] object-cover rounded-xl border border-[#F3E5D8]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SOS Request Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 800, color: "#B91C1C" }}>
            {isVi ? "Gửi yêu cầu cứu hộ khẩn cấp 24/7" : "24/7 Emergency SOS Request"}
          </DialogTitle>
          <DialogContent dividers>
            <div className="space-y-4">
              {/* Issue Type */}
              <div>
                <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-2">
                  {isVi ? "Loại sự cố *" : "Issue Type *"}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SOS_ISSUE_OPTIONS.map((opt) => {
                    const selected = issueType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setIssueType(opt.value)}
                        className={`px-3 py-2 rounded-[var(--radius-input)] text-[12.5px] font-semibold border transition-colors cursor-pointer text-left ${
                          selected
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-[#FAF8F5] text-[#2B2D33] border-[#F3EAE2] hover:border-red-400"
                        }`}
                      >
                        {isVi ? opt.vi : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phone & GPS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#596780] mb-1">
                    {isVi ? "SĐT liên hệ khẩn cấp" : "Emergency Phone"}
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="0901234567"
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#596780] mb-1">
                    {isVi ? "Tọa độ GPS" : "GPS Coordinates"}
                  </label>
                  <button
                    type="button"
                    onClick={handleGetGps}
                    disabled={locating}
                    className="w-full h-[40px] px-3 inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-input)] bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[12.5px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {locating ? (
                      <CircularProgress size={15} color="inherit" />
                    ) : (
                      <MyLocationOutlinedIcon sx={{ fontSize: "16px" }} />
                    )}
                    <span className="truncate">
                      {latitude != null && longitude != null
                        ? `${latitude}, ${longitude}`
                        : isVi
                          ? "Lấy tọa độ GPS hiện tại"
                          : "Get Current GPS"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#596780] mb-1">
                  {isVi ? "Địa chỉ / Mốc vị trí (tùy chọn)" : "Address / Landmark (optional)"}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={
                    isVi
                      ? "VD: Gần cầu Rồng, đường Nguyễn Văn Linh..."
                      : "e.g. Near Dragon Bridge, Nguyen Van Linh St..."
                  }
                  className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#596780] mb-1">
                  {isVi ? "Mô tả tình huống (tùy chọn)" : "Description (optional)"}
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isVi
                      ? "Mô tả ngắn tình trạng xe để đội cứu hộ chuẩn bị dụng cụ..."
                      : "Briefly describe what happened..."
                  }
                  className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F] resize-none"
                />
              </div>

              {/* Scene Photo */}
              <div>
                <label className="block text-[12.5px] font-semibold text-[#596780] mb-1">
                  {isVi ? "Ảnh hiện trường (tùy chọn)" : "Scene Photo (optional)"}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-[40px] px-3 inline-flex items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-dashed border-[#EA6A1F] text-[13px] font-semibold text-[#EA6A1F] cursor-pointer"
                >
                  <CloudUploadOutlinedIcon sx={{ fontSize: "18px" }} />
                  <span className="truncate">
                    {photoFile
                      ? photoFile.name
                      : isVi
                        ? "Chọn ảnh hiện trường"
                        : "Upload Scene Photo"}
                  </span>
                </button>
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="mt-2.5 w-full max-w-[240px] h-[130px] object-cover rounded-xl border border-[#F3E5D8]"
                  />
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[12.5px] font-medium text-[#B91C1C]">
                  {errorMsg}
                </div>
              )}
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              sx={{ textTransform: "none", color: "#596780" }}
            >
              {isVi ? "Hủy" : "Cancel"}
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="error"
              disabled={submitting}
              sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}
            >
              {submitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : isVi ? (
                "Gửi tín hiệu SOS ngay"
              ) : (
                "Send SOS Alert"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
