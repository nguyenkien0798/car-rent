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
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import LocalGasStationOutlinedIcon from "@mui/icons-material/LocalGasStationOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CloseIcon from "@mui/icons-material/Close";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import Notify from "../Notify";
import {
  HandoverChecklistItems,
  HandoverPhotos,
  OrderExtraFee,
  OrderHandover,
  OrderHandoversResponse,
  confirmOrderHandover,
  getOrderHandovers,
  submitAdminHandover,
} from "@/services/api/rentalLifecycleService";
import { HandoverType, getExtraFeeLabel } from "@/utils/orderLifecycle";

interface OrderHandoverSectionProps {
  orderId: number | string;
  orderStatus: string;
  isVi: boolean;
  isAdmin: boolean;
  refreshTrigger?: number;
  onUpdated?: () => void;
}

type RequiredPhotoKey = "front" | "back" | "left" | "right" | "odometer";

const REQUIRED_PHOTO_SLOTS: {
  key: RequiredPhotoKey;
  vi: string;
  en: string;
}[] = [
  { key: "front", vi: "Mặt trước", en: "Front" },
  { key: "back", vi: "Mặt sau", en: "Back" },
  { key: "left", vi: "Bên trái", en: "Left Side" },
  { key: "right", vi: "Bên phải", en: "Right Side" },
  { key: "odometer", vi: "Đồng hồ Odo", en: "Odometer" },
];

const CHECKLIST_FIELDS: {
  key: keyof HandoverChecklistItems;
  vi: string;
  en: string;
}[] = [
  { key: "spare_tire", vi: "Lốp dự phòng", en: "Spare Tire" },
  { key: "tools", vi: "Bộ dụng cụ", en: "Tool Kit" },
  { key: "documents", vi: "Giấy tờ xe", en: "Vehicle Documents" },
  { key: "clean_interior", vi: "Nội thất sạch sẽ", en: "Clean Interior" },
];

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || fallback;

export default function OrderHandoverSection({
  orderId,
  orderStatus,
  isVi,
  isAdmin,
  refreshTrigger = 0,
  onUpdated,
}: OrderHandoverSectionProps) {
  const [data, setData] = useState<OrderHandoversResponse>({
    pickup: null,
    return: null,
    summary: null,
  });
  const [loading, setLoading] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [autoExtraFees, setAutoExtraFees] = useState<OrderExtraFee[]>([]);

  // User confirmation state
  const [confirmNotes, setConfirmNotes] = useState<Record<HandoverType, string>>({
    pickup: "",
    return: "",
  });
  const [confirmingType, setConfirmingType] = useState<HandoverType | null>(null);

  // Admin form dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<HandoverType>("pickup");
  const [odometerKm, setOdometerKm] = useState<string>("0");
  const [fuelLevel, setFuelLevel] = useState<number>(100);
  const [damageNotes, setDamageNotes] = useState<string>("");
  const [checklist, setChecklist] = useState<HandoverChecklistItems>({
    spare_tire: true,
    tools: true,
    documents: true,
    clean_interior: true,
  });
  const [existingPhotos, setExistingPhotos] = useState<HandoverPhotos>({});
  const [photoFiles, setPhotoFiles] = useState<
    Partial<Record<RequiredPhotoKey, File>>
  >({});
  const [photoPreviews, setPhotoPreviews] = useState<
    Partial<Record<RequiredPhotoKey, string>>
  >({});
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [extraPreviews, setExtraPreviews] = useState<string[]>([]);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadHandovers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrderHandovers(orderId);
      setData(res);
    } catch {
      setData({ pickup: null, return: null, summary: null });
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadHandovers();
  }, [loadHandovers, refreshTrigger]);

  const isLocked = orderStatus === "completed" || orderStatus === "cancelled";

  const openAdminForm = (type: HandoverType) => {
    const existing = type === "pickup" ? data.pickup : data.return;
    setFormType(type);
    setOdometerKm(
      existing?.odometer_km != null
        ? String(existing.odometer_km)
        : type === "return" && data.pickup?.odometer_km != null
          ? String(data.pickup.odometer_km)
          : "0",
    );
    setFuelLevel(existing?.fuel_level ?? 100);
    setDamageNotes(existing?.damage_notes ?? "");
    setChecklist({
      spare_tire: existing?.checklist?.spare_tire ?? true,
      tools: existing?.checklist?.tools ?? true,
      documents: existing?.checklist?.documents ?? true,
      clean_interior: existing?.checklist?.clean_interior ?? true,
    });
    setExistingPhotos(existing?.photos ?? {});
    setPhotoFiles({});
    setPhotoPreviews({});
    setExtraFiles([]);
    setExtraPreviews([]);
    setFormError("");
    setFormOpen(true);
  };

  const handlePhotoSelect = (
    key: RequiredPhotoKey,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFiles((prev) => ({ ...prev, [key]: file }));
    setPhotoPreviews((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
    setFormError("");
  };

  const handleExtraFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setExtraFiles((prev) => [...prev, ...files]);
    setExtraPreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
  };

  const handleSubmitAdminForm = async () => {
    const odoVal = Number(odometerKm);
    if (!Number.isFinite(odoVal) || odoVal < 0) {
      setFormError(
        isVi ? "Số công-tơ-mét (Odo) phải ≥ 0" : "Odometer km must be ≥ 0",
      );
      return;
    }
    if (
      formType === "return" &&
      data.pickup &&
      odoVal < data.pickup.odometer_km
    ) {
      setFormError(
        isVi
          ? `Số Odo trả xe phải ≥ số Odo lúc giao xe (${data.pickup.odometer_km.toLocaleString()} km)`
          : `Return odometer must be ≥ pickup odometer (${data.pickup.odometer_km.toLocaleString()} km)`,
      );
      return;
    }

    const missingPhotos = REQUIRED_PHOTO_SLOTS.filter(
      (slot) => !photoFiles[slot.key] && !existingPhotos[slot.key],
    );
    if (missingPhotos.length > 0) {
      setFormError(
        isVi
          ? `Vui lòng tải đủ 5 ảnh bắt buộc (còn thiếu: ${missingPhotos.map((m) => m.vi).join(", ")})`
          : `Please provide all 5 required photos (missing: ${missingPhotos.map((m) => m.en).join(", ")})`,
      );
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const formData = new FormData();
      formData.append("type", formType);
      formData.append("odometer_km", String(Math.round(odoVal)));
      formData.append("fuel_level", String(Math.max(0, Math.min(100, fuelLevel))));
      if (damageNotes.trim()) {
        formData.append("damage_notes", damageNotes.trim());
      }
      formData.append("checklist", JSON.stringify(checklist));

      // Keep existing URLs for slots without newly uploaded files
      const keptPhotos: HandoverPhotos = {};
      REQUIRED_PHOTO_SLOTS.forEach(({ key }) => {
        if (photoFiles[key]) {
          formData.append(key, photoFiles[key]!);
        } else if (existingPhotos[key]) {
          keptPhotos[key] = existingPhotos[key];
        }
      });
      if (existingPhotos.extras && existingPhotos.extras.length > 0) {
        keptPhotos.extras = existingPhotos.extras;
      }
      if (Object.keys(keptPhotos).length > 0) {
        formData.append("photos", JSON.stringify(keptPhotos));
      }
      extraFiles.forEach((f) => formData.append("extras", f));

      const res = await submitAdminHandover(orderId, formData);
      if (
        formType === "return" &&
        Array.isArray(res?.auto_extra_fees) &&
        res.auto_extra_fees.length > 0
      ) {
        setAutoExtraFees(res.auto_extra_fees);
      }
      Notify({
        message: isVi
          ? `Đã lưu biên bản ${formType === "pickup" ? "giao xe" : "trả xe"} thành công`
          : `${formType === "pickup" ? "Pickup" : "Return"} handover saved`,
        type: "success",
      });
      setFormOpen(false);
      await loadHandovers();
      onUpdated?.();
    } catch (err: unknown) {
      const msg = getErrorMessage(
        err,
        isVi ? "Lưu biên bản thất bại" : "Failed to save handover",
      );
      setFormError(msg);
      Notify({ message: msg, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async (type: HandoverType) => {
    if (confirmingType) return;
    setConfirmingType(type);
    try {
      await confirmOrderHandover(orderId, type, confirmNotes[type]);
      Notify({
        message: isVi
          ? "Đã xác nhận biên bản thành công!"
          : "Handover confirmed successfully!",
        type: "success",
      });
      await loadHandovers();
      onUpdated?.();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Xác nhận biên bản thất bại" : "Failed to confirm handover",
        ),
        type: "error",
      });
    } finally {
      setConfirmingType(null);
    }
  };

  const renderHandoverCard = (
    type: HandoverType,
    handover: OrderHandover | null,
  ) => {
    const title =
      type === "pickup"
        ? isVi
          ? "Biên bản Giao xe (Check-in)"
          : "Pickup Handover (Check-in)"
        : isVi
          ? "Biên bản Trả xe (Check-out)"
          : "Return Handover (Check-out)";

    const canCreateReturn = type === "pickup" || Boolean(data.pickup);

    return (
      <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-white border border-zinc-200 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <FactCheckOutlinedIcon
                sx={{
                  fontSize: "20px",
                  color: type === "pickup" ? "#EA6A1F" : "#139BA4",
                }}
              />
              <h3 className="text-[15px] font-bold text-[#2B2D33]">{title}</h3>
            </div>

            {isAdmin && !isLocked && (
              <button
                type="button"
                disabled={!canCreateReturn}
                title={
                  !canCreateReturn
                    ? isVi
                      ? "Cần lập biên bản giao xe trước"
                      : "Create pickup handover first"
                    : undefined
                }
                onClick={() => openAdminForm(type)}
                className="px-3 py-1.5 rounded-[var(--radius-btn)] bg-[#FFF3EB] hover:bg-[#EA6A1F] text-[#C85312] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-[12px] font-semibold transition-colors cursor-pointer"
              >
                {handover
                  ? isVi
                    ? "Cập nhật"
                    : "Edit"
                  : isVi
                    ? "Lập biên bản"
                    : "Create"}
              </button>
            )}
          </div>

          {!handover ? (
            <div className="py-8 text-center text-[13px] text-[#6B7280]">
              {type === "pickup"
                ? isVi
                  ? "Chưa có biên bản giao xe."
                  : "Pickup handover not recorded yet."
                : isVi
                  ? "Chưa có biên bản trả xe."
                  : "Return handover not recorded yet."}
            </div>
          ) : (
            <>
              {/* Odometer & Fuel */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2]">
                  <p className="text-[11.5px] text-[#6B7280] flex items-center gap-1">
                    <SpeedOutlinedIcon sx={{ fontSize: "15px" }} />
                    <span>{isVi ? "Đồng hồ Odo" : "Odometer"}</span>
                  </p>
                  <p className="mt-1 text-[16px] font-extrabold text-[#2B2D33]">
                    {Number(handover.odometer_km).toLocaleString()} km
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2]">
                  <p className="text-[11.5px] text-[#6B7280] flex items-center gap-1">
                    <LocalGasStationOutlinedIcon sx={{ fontSize: "15px" }} />
                    <span>{isVi ? "Mức nhiên liệu" : "Fuel / Battery"}</span>
                  </p>
                  <p className="mt-1 text-[16px] font-extrabold text-[#0E7C84]">
                    {handover.fuel_level}%
                  </p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
                    <div
                      className="h-full bg-[#139BA4] rounded-full"
                      style={{
                        width: `${Math.max(0, Math.min(100, handover.fuel_level))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Checklist 4 items */}
              <div className="grid grid-cols-2 gap-2">
                {CHECKLIST_FIELDS.map((item) => {
                  const ok = Boolean(handover.checklist?.[item.key]);
                  return (
                    <div
                      key={item.key}
                      className={`px-2.5 py-1.5 rounded-lg text-[12px] font-medium flex items-center gap-1.5 border ${
                        ok
                          ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                          : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                      }`}
                    >
                      <CheckCircleOutlineIcon sx={{ fontSize: "15px" }} />
                      <span>{isVi ? item.vi : item.en}</span>
                    </div>
                  );
                })}
              </div>

              {/* Damage notes */}
              {handover.damage_notes && (
                <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[12.5px] text-[#92400E]">
                  <span className="font-bold">
                    {isVi ? "Ghi chú tình trạng / trầy xước: " : "Damage notes: "}
                  </span>
                  {handover.damage_notes}
                </div>
              )}

              {/* Photos Grid */}
              <div>
                <p className="text-[12px] font-semibold text-[#596780] mb-2">
                  {isVi
                    ? "Ảnh hiện trạng xe (bấm để phóng to)"
                    : "Condition Photos (click to zoom)"}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {REQUIRED_PHOTO_SLOTS.map((slot) => {
                    const url = handover.photos?.[slot.key];
                    if (!url) return null;
                    return (
                      <button
                        key={slot.key}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="group relative rounded-lg overflow-hidden border border-zinc-200 bg-[#FAF8F5] aspect-square cursor-pointer"
                      >
                        <img
                          src={url}
                          alt={isVi ? slot.vi : slot.en}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-0.5 text-center truncate px-1">
                          {isVi ? slot.vi : slot.en}
                        </span>
                      </button>
                    );
                  })}
                  {(handover.photos?.extras ?? []).map((url, idx) => (
                    <button
                      key={`extra-${idx}`}
                      type="button"
                      onClick={() => setLightboxUrl(url)}
                      className="group relative rounded-lg overflow-hidden border border-zinc-200 bg-[#FAF8F5] aspect-square cursor-pointer"
                    >
                      <img
                        src={url}
                        alt={`Extra ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] py-0.5 text-center">
                        +{idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {handover.recorded_at && (
                <p className="text-[11.5px] text-[#6B7280]">
                  {isVi ? "Thời gian lập" : "Recorded at"}:{" "}
                  {dayjs(handover.recorded_at).format("DD/MM/YYYY HH:mm")}
                </p>
              )}
            </>
          )}
        </div>

        {/* Customer Confirmation Footer */}
        {handover && (
          <div className="pt-3 border-t border-zinc-100">
            {handover.customer_confirmed ? (
              <div className="p-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[12.5px] text-[#047857]">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircleOutlineIcon sx={{ fontSize: "16px" }} />
                  <span>
                    {isVi
                      ? "Khách hàng đã xác nhận biên bản"
                      : "Confirmed by customer"}
                  </span>
                </p>
                {handover.customer_confirmed_at && (
                  <p className="text-[11.5px] mt-0.5">
                    {dayjs(handover.customer_confirmed_at).format(
                      "DD/MM/YYYY HH:mm",
                    )}
                  </p>
                )}
                {handover.customer_note && (
                  <p className="mt-1 italic text-[#065F46]">
                    “{handover.customer_note}”
                  </p>
                )}
              </div>
            ) : !isAdmin ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={confirmNotes[type]}
                  onChange={(e) =>
                    setConfirmNotes((prev) => ({
                      ...prev,
                      [type]: e.target.value,
                    }))
                  }
                  placeholder={
                    isVi
                      ? "Ghi chú của bạn (tùy chọn)..."
                      : "Your note (optional)..."
                  }
                  className="w-full h-[38px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                />
                <button
                  type="button"
                  disabled={confirmingType === type}
                  onClick={() => handleConfirm(type)}
                  className="w-full py-2 rounded-[var(--radius-btn)] bg-[#139BA4] hover:bg-[#0E7C84] disabled:opacity-60 text-white text-[13px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {confirmingType === type && (
                    <CircularProgress size={15} color="inherit" />
                  )}
                  <span>
                    {isVi ? "Xác nhận biên bản" : "Confirm Handover"}
                  </span>
                </button>
              </div>
            ) : (
              <p className="text-[12px] font-medium text-[#C85312]">
                {isVi
                  ? "Đang chờ khách hàng xác nhận biên bản..."
                  : "Waiting for customer confirmation..."}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
        <CircularProgress size={20} sx={{ color: "#EA6A1F" }} />
        <span>
          {isVi ? "Đang tải biên bản giao/nhận xe..." : "Loading handovers..."}
        </span>
      </div>
    );
  }

  const summary = data.summary;
  const hasSummary =
    summary &&
    (summary.distance_km != null ||
      summary.fuel_diff != null ||
      summary.late_hours != null);

  return (
    <div className="space-y-5">
      {/* Auto-calculated Extra Fees Alert (after Return Handover saved) */}
      {autoExtraFees.length > 0 && (
        <div className="p-4 rounded-[var(--radius-inner)] bg-[#FFF3EB] border border-[#FED7AA] space-y-2">
          <p className="text-[13.5px] font-bold text-[#9A3412]">
            {isVi
              ? "Hệ thống vừa tự động tính các khoản phụ phí sau khi trả xe:"
              : "Auto-calculated extra fees from return handover:"}
          </p>
          <ul className="space-y-1 text-[12.5px] text-[#C85312]">
            {autoExtraFees.map((fee) => (
              <li key={fee.id} className="flex justify-between gap-2">
                <span>
                  • <strong>{getExtraFeeLabel(fee.fee_type, isVi)}</strong>:{" "}
                  {fee.description}
                </span>
                <span className="font-bold shrink-0">
                  +${Number(fee.amount).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Summary Difference Cards */}
      {hasSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E8F7F8] text-[#0E7C84] flex items-center justify-center shrink-0">
              <SpeedOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="text-[11.5px] text-[#6B7280] font-medium">
                {isVi ? "Quãng đường đã đi" : "Distance Driven"}
              </p>
              <p className="text-[16px] font-extrabold text-[#2B2D33]">
                {summary.distance_km != null
                  ? `${Number(summary.distance_km).toLocaleString()} km`
                  : "—"}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center shrink-0">
              <LocalGasStationOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="text-[11.5px] text-[#6B7280] font-medium">
                {isVi ? "Chênh lệch nhiên liệu" : "Fuel Difference"}
              </p>
              <p
                className={`text-[16px] font-extrabold ${
                  (summary.fuel_diff ?? 0) < 0
                    ? "text-[#B91C1C]"
                    : "text-[#047857]"
                }`}
              >
                {summary.fuel_diff != null
                  ? `${summary.fuel_diff > 0 ? "+" : ""}${summary.fuel_diff}%`
                  : "—"}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shrink-0">
              <AccessTimeOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <p className="text-[11.5px] text-[#6B7280] font-medium">
                {isVi ? "Số giờ trả trễ" : "Late Return Hours"}
              </p>
              <p
                className={`text-[16px] font-extrabold ${
                  (summary.late_hours ?? 0) > 0
                    ? "text-[#B91C1C]"
                    : "text-[#047857]"
                }`}
              >
                {summary.late_hours != null
                  ? `${summary.late_hours} ${isVi ? "giờ" : "hrs"}`
                  : "0"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Pickup & Return Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderHandoverCard("pickup", data.pickup)}
        {renderHandoverCard("return", data.return)}
      </div>

      {/* Photo Lightbox Dialog */}
      <Dialog
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        maxWidth="md"
        fullWidth
      >
        <div className="relative bg-black flex items-center justify-center min-h-[300px]">
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#2B2D33] flex items-center justify-center cursor-pointer"
          >
            <CloseIcon sx={{ fontSize: "20px" }} />
          </button>
          {lightboxUrl && (
            <img
              src={lightboxUrl}
              alt="Handover full preview"
              className="max-h-[80vh] max-w-full object-contain"
            />
          )}
        </div>
      </Dialog>

      {/* Admin Handover Form Dialog */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {formType === "pickup"
            ? isVi
              ? "Lập biên bản Giao xe (Check-in / Pickup)"
              : "Record Pickup Handover (Check-in)"
            : isVi
              ? "Lập biên bản Trả xe (Check-out / Return)"
              : "Record Return Handover (Check-out)"}
        </DialogTitle>
        <DialogContent dividers className="space-y-5">
          {formError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[13px] text-[#B91C1C] font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#2B2D33] mb-1.5">
                {isVi ? "Số công-tơ-mét (Odo - km) *" : "Odometer (km) *"}
              </label>
              <input
                type="number"
                min={
                  formType === "return" && data.pickup
                    ? data.pickup.odometer_km
                    : 0
                }
                value={odometerKm}
                onChange={(e) => {
                  setOdometerKm(e.target.value);
                  setFormError("");
                }}
                className="w-full h-[40px] px-3 text-[13.5px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
              {formType === "return" && data.pickup && (
                <p className="text-[11.5px] text-[#6B7280] mt-1">
                  {isVi ? "Odo lúc giao xe" : "Pickup odometer"}:{" "}
                  {data.pickup.odometer_km.toLocaleString()} km
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12.5px] font-semibold text-[#2B2D33]">
                  {isVi ? "Mức nhiên liệu / pin (%)" : "Fuel / Battery Level (%)"}
                </label>
                <span className="text-[13px] font-extrabold text-[#0E7C84]">
                  {fuelLevel}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={fuelLevel}
                onChange={(e) => setFuelLevel(Number(e.target.value))}
                className="w-full accent-[#EA6A1F] cursor-pointer"
              />
            </div>
          </div>

          {/* 4 Checkboxes */}
          <div>
            <p className="text-[12.5px] font-semibold text-[#2B2D33] mb-2">
              {isVi ? "Danh mục kiểm tra nhanh" : "Inspection Checklist"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CHECKLIST_FIELDS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-zinc-200 bg-[#FAF8F5] text-[12.5px] font-medium text-[#2B2D33] cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checklist[item.key])}
                    onChange={(e) =>
                      setChecklist((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#EA6A1F]"
                  />
                  <span>{isVi ? item.vi : item.en}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 5 Required Photos */}
          <div>
            <p className="text-[12.5px] font-semibold text-[#2B2D33] mb-2">
              {isVi
                ? "5 ảnh bắt buộc (4 góc xe + đồng hồ Odo) *"
                : "5 Required Photos (4 angles + Odometer) *"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {REQUIRED_PHOTO_SLOTS.map((slot) => {
                const preview =
                  photoPreviews[slot.key] || existingPhotos[slot.key];
                return (
                  <label
                    key={slot.key}
                    className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 hover:border-[#EA6A1F] bg-[#FAF8F5] aspect-square overflow-hidden cursor-pointer transition-colors"
                  >
                    {preview ? (
                      <>
                        <img
                          src={preview}
                          alt={slot.en}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-black/65 text-white text-[10.5px] py-1 text-center font-medium">
                          {isVi ? slot.vi : slot.en}
                        </span>
                      </>
                    ) : (
                      <div className="p-2 text-center text-[#6B7280]">
                        <CloudUploadOutlinedIcon
                          sx={{ fontSize: "24px", color: "#EA6A1F" }}
                        />
                        <p className="text-[11px] font-semibold mt-1">
                          {isVi ? slot.vi : slot.en}
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoSelect(slot.key, e)}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Optional Extra Photos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[12.5px] font-semibold text-[#2B2D33]">
                {isVi
                  ? "Ảnh bổ sung (vết xước, nội thất... - tùy chọn)"
                  : "Additional Photos (scratches, interior... - optional)"}
              </p>
              <label className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E8F7F8] text-[#0E7C84] text-[12px] font-semibold cursor-pointer hover:bg-[#139BA4] hover:text-white transition-colors">
                <AddPhotoAlternateOutlinedIcon sx={{ fontSize: "16px" }} />
                <span>{isVi ? "Thêm ảnh" : "Add Photos"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleExtraFilesSelect}
                />
              </label>
            </div>
            {(extraPreviews.length > 0 ||
              (existingPhotos.extras?.length ?? 0) > 0) && (
              <div className="flex flex-wrap gap-2">
                {(existingPhotos.extras ?? []).map((url, idx) => (
                  <img
                    key={`old-${idx}`}
                    src={url}
                    alt={`Existing extra ${idx}`}
                    className="w-16 h-16 rounded-lg object-cover border border-zinc-200"
                  />
                ))}
                {extraPreviews.map((url, idx) => (
                  <img
                    key={`new-${idx}`}
                    src={url}
                    alt={`New extra ${idx}`}
                    className="w-16 h-16 rounded-lg object-cover border border-[#EA6A1F]"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Damage Notes */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#2B2D33] mb-1.5">
              {isVi
                ? "Ghi chú tình trạng xe / trầy xước (nếu có)"
                : "Damage / Condition Notes (optional)"}
            </label>
            <textarea
              rows={3}
              value={damageNotes}
              onChange={(e) => setDamageNotes(e.target.value)}
              placeholder={
                isVi
                  ? "VD: Trầy nhẹ cản trước bên phải..."
                  : "e.g. Minor scratch on front right bumper..."
              }
              className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setFormOpen(false)}
            disabled={submitting}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={handleSubmitAdminForm}
            disabled={submitting}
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
            {submitting ? (
              <CircularProgress size={18} color="inherit" />
            ) : isVi ? (
              "Lưu biên bản"
            ) : (
              "Save Handover"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
