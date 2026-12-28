"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { CircularProgress, Dialog } from "@mui/material";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import MyLocationOutlinedIcon from "@mui/icons-material/MyLocationOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { ListOrders } from "@/types/payment";
import { fetchListOrders } from "@/services/api/payment";
import {
  SOS_ISSUE_OPTIONS,
  SosIssueType,
  SosRequestItem,
  SosStatus,
  createOrderSos,
  getMySosList,
  getSosIssueLabel,
  getSosStatusMeta,
} from "@/services/api/sosService";
import { getOrderStatusLabel } from "@/utils/orderLifecycle";
import Notify from "../Notify";

const ELIGIBLE_SOS_STATUSES = ["paid", "confirmed", "picked_up", "returned"];

export default function SosCenterPage({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const searchParams = useSearchParams();
  const initialOrderId =
    searchParams.get("order_id") || searchParams.get("orderId") || "";
  const { user } = useSelector((state: RootState) => state.auth);

  const [eligibleOrders, setEligibleOrders] = useState<ListOrders[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialOrderId);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // SOS Form state
  const [issueType, setIssueType] = useState<SosIssueType>("flat_tire");
  const [contactName, setContactName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // History state
  const [sosList, setSosList] = useState<SosRequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<SosStatus | "">("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user?.full_name && !contactName) setContactName(user.full_name);
    if (user?.phone && !phoneNumber) setPhoneNumber(user.phone);
  }, [user, contactName, phoneNumber]);

  useEffect(() => {
    let cancelled = false;
    setLoadingOrders(true);
    fetchListOrders({ limit: 50, offset: 1 })
      .then((res) => {
        if (cancelled) return;
        const all: ListOrders[] = res?.items ?? [];
        const active = all.filter((o) =>
          ELIGIBLE_SOS_STATUSES.includes(o.status),
        );
        // Sort picked_up first so user immediately sees their active trip
        active.sort((a, b) => {
          const rank = (st: string) =>
            st === "picked_up"
              ? 0
              : st === "confirmed"
                ? 1
                : st === "paid"
                  ? 2
                  : 3;
          return rank(a.status) - rank(b.status);
        });
        setEligibleOrders(active);
        if (
          initialOrderId &&
          active.some((o) => String(o.id) === String(initialOrderId))
        ) {
          setSelectedOrderId(String(initialOrderId));
        } else if (active.length > 0 && !selectedOrderId) {
          setSelectedOrderId(String(active[0].id));
        }
      })
      .catch(() => {
        if (!cancelled) setEligibleOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingOrders(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialOrderId]);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await getMySosList({
        page: 1,
        limit: 30,
        status: statusFilter,
      });
      setSosList(res?.items ?? []);
    } catch {
      setSosList([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Listen for realtime sos:updated SSE event
  useEffect(() => {
    const handleSosUpdated = (event: Event) => {
      const updated = (event as CustomEvent<SosRequestItem>).detail;
      if (!updated) return;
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
  }, []);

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
          message: isVi
            ? "Đã lấy tọa độ GPS thành công!"
            : "GPS coordinates captured!",
          type: "success",
        });
      },
      () => {
        setLocating(false);
        Notify({
          message: isVi
            ? "Không thể lấy GPS. Vui lòng bật quyền vị trí hoặc nhập địa chỉ thủ công."
            : "Could not access GPS. Please enable location or type your address.",
          type: "error",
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
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmitSos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError("");

    if (!selectedOrderId) {
      setFormError(
        isVi
          ? "Vui lòng chọn đơn hàng đang thuê cần cứu hộ"
          : "Please select an active rental order",
      );
      return;
    }
    if (!phoneNumber.trim()) {
      setFormError(
        isVi
          ? "Vui lòng nhập số điện thoại liên hệ khẩn cấp"
          : "Please enter a contact phone number",
      );
      return;
    }
    if (!address.trim() && latitude == null) {
      setFormError(
        isVi
          ? "Vui lòng bấm lấy vị trí GPS hoặc nhập địa điểm hiện tại"
          : "Please capture GPS location or enter your current address",
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrderSos(selectedOrderId, {
        issue_type: issueType,
        contact_name: contactName.trim() || undefined,
        phone_number: phoneNumber.trim(),
        address: address.trim() || undefined,
        latitude,
        longitude,
        description: description.trim() || undefined,
        file: photoFile,
      });
      Notify({
        message: isVi
          ? "Đã gửi tín hiệu cứu hộ SOS! Đội hỗ trợ đang tiếp nhận ngay."
          : "SOS rescue request sent! Our team is responding immediately.",
        type: "success",
      });
      setDescription("");
      setPhotoFile(null);
      setPhotoPreview("");
      if (!statusFilter || statusFilter === "open") {
        setSosList((prev) => [
          created,
          ...prev.filter((i) => i.id !== created.id),
        ]);
      } else {
        setStatusFilter("");
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      const msg =
        apiMsg ||
        (isVi
          ? "Không thể gửi yêu cầu cứu hộ SOS"
          : "Failed to submit SOS request");
      setFormError(msg);
      Notify({ message: msg, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const filterTabs: { value: SosStatus | ""; label: string }[] = [
    { value: "", label: isVi ? "Tất cả" : "All" },
    { value: "open", label: isVi ? "Đang tiếp nhận" : "Open" },
    { value: "dispatched", label: isVi ? "Đang điều phối" : "Dispatched" },
    { value: "resolved", label: isVi ? "Đã xử lý" : "Resolved" },
  ];

  return (
    <div className="max-w-[1280px] mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6">
      {/* Emergency Header Banner */}
      <div className="p-5 sm:p-6 rounded-[20px] bg-gradient-to-r from-[#B91C1C] via-[#DC2626] to-[#EA6A1F] text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <ReportProblemOutlinedIcon sx={{ fontSize: "28px" }} />
          </div>
          <div>
            <p className="text-[11.5px] uppercase tracking-wider font-bold text-white/85">
              {isVi ? "Hỗ trợ khẩn cấp 24/7" : "24/7 Roadside Emergency"}
            </p>
            <h1 className="text-[22px] sm:text-[26px] font-extrabold leading-tight">
              {isVi ? "Cứu hộ khẩn cấp SOS" : "Emergency SOS Rescue"}
            </h1>
            <p className="text-[13px] text-white/90 mt-1 max-w-[540px]">
              {isVi
                ? "Gặp sự cố thủng lốp, hết ắc quy, tai nạn hay hỏng xe giữa đường? Gửi vị trí GPS và thông tin liên lạc để đội cứu hộ hỗ trợ ngay."
                : "Flat tire, dead battery, breakdown, or collision? Send your GPS location and contact details for immediate dispatch."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:+84123456789"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#B91C1C] hover:bg-red-50 text-[13.5px] font-extrabold shadow-sm transition-colors"
          >
            <PhoneOutlinedIcon sx={{ fontSize: "18px" }} />
            <span>Hotline: +84 123 456 789</span>
          </a>
          <Link
            href={`/${lang}/messages`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[13px] font-bold transition-colors"
          >
            <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: "17px" }} />
            <span>{isVi ? "Chat hỗ trợ" : "Live Chat"}</span>
          </Link>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Send SOS Form */}
        <div className="lg:col-span-6 bg-white rounded-[20px] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
          <h2 className="text-[18px] font-extrabold text-[#1E2430] mb-1">
            {isVi ? "Gửi yêu cầu cứu hộ mới" : "Submit Emergency SOS"}
          </h2>
          <p className="text-[12.5px] text-[#6B7280] mb-5">
            {isVi
              ? "Chọn chuyến thuê xe đang chạy, chia sẻ vị trí và số điện thoại để đội kỹ thuật liên hệ ngay."
              : "Select your active rental, share your location and phone so our rescue team can reach you."}
          </p>

          {loadingOrders ? (
            <div className="py-10 flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
              <CircularProgress size={20} sx={{ color: "#DC2626" }} />
              <span>
                {isVi ? "Đang tải danh sách đơn thuê..." : "Loading active orders..."}
              </span>
            </div>
          ) : eligibleOrders.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[#FFF8F3] border border-[#FADAC1] text-center space-y-3">
              <p className="text-[14.5px] font-bold text-[#9A3412]">
                {isVi
                  ? "Bạn hiện chưa có đơn thuê xe nào đang hiệu lực"
                  : "You have no active rental orders right now"}
              </p>
              <p className="text-[12.5px] text-[#C85312]">
                {isVi
                  ? "Tính năng báo cứu hộ SOS áp dụng cho các đơn ở trạng thái Đã thanh toán, Đã xác nhận, Đã giao xe hoặc Đã trả xe. Nếu cần hỗ trợ khẩn cấp khác, vui lòng gọi Hotline 24/7."
                  : "SOS rescue applies to paid, confirmed, picked-up, or returned rentals. For other urgent help, please call our 24/7 hotline."}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <a
                  href="tel:+84123456789"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#DC2626] text-white text-[13px] font-bold"
                >
                  <PhoneOutlinedIcon sx={{ fontSize: "16px" }} />
                  <span>{isVi ? "Gọi Hotline ngay" : "Call Hotline"}</span>
                </a>
                <Link
                  href={`/${lang}/orders`}
                  className="inline-flex items-center px-4 py-2 rounded-xl bg-white border border-[#FADAC1] text-[#9A3412] text-[13px] font-bold"
                >
                  {isVi ? "Xem đơn hàng của tôi" : "View My Orders"}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitSos} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[13px] font-medium text-[#B91C1C]">
                  {formError}
                </div>
              )}

              {/* Order Selector */}
              <div>
                <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-1.5">
                  {isVi ? "Đơn hàng cần cứu hộ *" : "Select Active Order *"}
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full h-[42px] px-3.5 text-[13.5px] font-semibold text-[#1E2430] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#DC2626]"
                >
                  {eligibleOrders.map((order) => (
                    <option key={order.id} value={String(order.id)}>
                      #{order.code} — {getOrderStatusLabel(order.status, isVi)}{" "}
                      ({dayjs(order.created_at).format("DD/MM/YYYY")})
                    </option>
                  ))}
                </select>
              </div>

              {/* Issue Type Grid */}
              <div>
                <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-2">
                  {isVi ? "Loại sự cố gặp phải *" : "Emergency Issue Type *"}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SOS_ISSUE_OPTIONS.map((opt) => {
                    const active = issueType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setIssueType(opt.value)}
                        className={`px-3 py-2.5 rounded-xl border-2 text-[12.5px] font-bold transition-all cursor-pointer text-left ${
                          active
                            ? "bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]"
                            : "bg-[#FAF8F5] border-transparent text-[#4B5563] hover:border-red-200"
                        }`}
                      >
                        {isVi ? opt.vi : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-1.5">
                    {isVi ? "Tên người liên hệ" : "Contact Name"}
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={isVi ? "Họ và tên..." : "Full name..."}
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-1.5">
                    {isVi ? "Số điện thoại liên hệ *" : "Contact Phone *"}
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="0901 234 567"
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>

              {/* GPS & Address */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#F3EAE2] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[12.5px] font-bold text-[#2B2D33]">
                    {isVi ? "Vị trí / Địa điểm gặp sự cố *" : "Location / Address *"}
                  </label>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleGetGps}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[12px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {locating ? (
                      <CircularProgress size={13} color="inherit" />
                    ) : (
                      <MyLocationOutlinedIcon sx={{ fontSize: "15px" }} />
                    )}
                    <span>
                      {isVi ? "Lấy vị trí GPS hiện tại" : "Capture Current GPS"}
                    </span>
                  </button>
                </div>

                {latitude != null && longitude != null && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[12px] text-[#047857]">
                    <span className="font-semibold flex items-center gap-1">
                      <CheckCircleOutlineIcon sx={{ fontSize: "15px" }} />
                      GPS: {latitude}, {longitude}
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-bold underline"
                    >
                      <span>Maps</span>
                      <OpenInNewIcon sx={{ fontSize: "13px" }} />
                    </a>
                  </div>
                )}

                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={
                    isVi
                      ? "VD: Km 12 Quốc lộ 1A, gần trạm thu phí..."
                      : "e.g. Highway 1A, near toll station..."
                  }
                  className="w-full h-[40px] px-3 text-[13px] bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              {/* Description & Photo */}
              <div>
                <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-1.5">
                  {isVi ? "Mô tả tình trạng xe" : "Issue Description"}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isVi
                      ? "Mô tả chi tiết tình trạng hiện tại để đội cứu hộ chuẩn bị dụng cụ phù hợp..."
                      : "Describe the issue so our rescue team brings the right tools..."
                  }
                  className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-bold text-[#2B2D33] mb-1.5">
                  {isVi ? "Ảnh hiện trường (tùy chọn)" : "Scene Photo (optional)"}
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-dashed border-zinc-300 hover:border-[#EA6A1F] text-[12.5px] font-semibold text-[#4B5563] cursor-pointer transition-colors">
                    <CloudUploadOutlinedIcon sx={{ fontSize: "18px", color: "#EA6A1F" }} />
                    <span>{isVi ? "Tải ảnh lên" : "Upload Photo"}</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                  </label>

                  {photoPreview && (
                    <div className="relative">
                      <img
                        src={photoPreview}
                        alt="SOS preview"
                        className="w-14 h-14 rounded-lg object-cover border border-zinc-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview("");
                        }}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <CloseIcon sx={{ fontSize: "12px" }} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[48px] rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] disabled:opacity-60 text-white text-[14.5px] font-extrabold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {submitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <ReportProblemOutlinedIcon sx={{ fontSize: "20px" }} />
                )}
                <span>
                  {isVi ? "GỬI TÍN HIỆU CỨU HỘ SOS" : "SEND EMERGENCY SOS"}
                </span>
              </button>
            </form>
          )}
        </div>

        {/* Right: My SOS History */}
        <div className="lg:col-span-6 bg-white rounded-[20px] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-[18px] font-extrabold text-[#1E2430]">
              {isVi ? "Lịch sử yêu cầu SOS của tôi" : "My SOS Requests"}
            </h2>
            <span className="text-[12px] font-semibold text-[#6B7280]">
              {sosList.length} {isVi ? "yêu cầu" : "request(s)"}
            </span>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-5">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value || "all"}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#DC2626] text-white border-[#DC2626]"
                      : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-red-300"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loadingHistory ? (
            <div className="py-10 flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
              <CircularProgress size={20} sx={{ color: "#EA6A1F" }} />
              <span>{isVi ? "Đang tải lịch sử SOS..." : "Loading SOS history..."}</span>
            </div>
          ) : sosList.length === 0 ? (
            <div className="py-12 text-center text-[13.5px] text-[#6B7280] bg-[#FAF8F5] rounded-2xl border border-dashed border-zinc-200">
              {isVi
                ? "Bạn chưa có yêu cầu cứu hộ SOS nào."
                : "You have no SOS rescue requests yet."}
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[680px] overflow-y-auto pr-1">
              {sosList.map((item) => {
                const statusMeta = getSosStatusMeta(item.status, isVi);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#F3EAE2] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[14px] font-extrabold text-[#1E2430]">
                            {getSosIssueLabel(item.issue_type, isVi)}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeCls}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#596780] mt-0.5">
                          <Link
                            href={`/${lang}/orders/${item.order_id}`}
                            className="font-bold text-[#0E7C84] hover:underline"
                          >
                            #{item.order_code || item.order_id}
                          </Link>
                          {item.car_name ? ` • ${item.car_name}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#6B7280]">
                        {dayjs(item.created_at).format("DD/MM/YYYY HH:mm")}
                      </span>
                    </div>

                    <div className="text-[12.5px] text-[#4B5563] space-y-1">
                      {(item.contact_name || item.phone_number) && (
                        <p>
                          <strong>{isVi ? "Liên hệ:" : "Contact:"}</strong>{" "}
                          {item.contact_name ? `${item.contact_name} — ` : ""}
                          {item.phone_number}
                        </p>
                      )}
                      {item.address && (
                        <p>
                          <strong>{isVi ? "Địa điểm:" : "Address:"}</strong>{" "}
                          {item.address}
                        </p>
                      )}
                      {item.latitude != null && item.longitude != null && (
                        <a
                          href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0E7C84] hover:underline"
                        >
                          <MyLocationOutlinedIcon sx={{ fontSize: "14px" }} />
                          <span>
                            {item.latitude}, {item.longitude}
                          </span>
                          <OpenInNewIcon sx={{ fontSize: "13px" }} />
                        </a>
                      )}
                      {item.description && (
                        <p className="text-[#2B2D33]">{item.description}</p>
                      )}
                    </div>

                    {item.photo_url && (
                      <button
                        type="button"
                        onClick={() => setLightboxUrl(item.photo_url || null)}
                        className="block rounded-xl overflow-hidden border border-zinc-200 cursor-pointer"
                      >
                        <img
                          src={item.photo_url}
                          alt="SOS evidence"
                          className="h-24 w-auto object-cover"
                        />
                      </button>
                    )}

                    {item.admin_note && (
                      <div className="p-2.5 rounded-xl bg-white border border-[#B2E6E9] text-[12px] text-[#0E7C84]">
                        <strong>
                          {isVi ? "Phản hồi đội cứu hộ: " : "Rescue team note: "}
                        </strong>
                        {item.admin_note}
                      </div>
                    )}

                    {item.resolved_at && (
                      <p className="text-[11px] text-[#047857] font-semibold">
                        {isVi ? "Hoàn tất lúc:" : "Resolved at:"}{" "}
                        {dayjs(item.resolved_at).format("DD/MM/YYYY HH:mm")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Photo Lightbox */}
      <Dialog
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        maxWidth="md"
        fullWidth
      >
        <div className="relative bg-black flex items-center justify-center min-h-[280px]">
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
              alt="SOS full preview"
              className="max-h-[80vh] max-w-full object-contain"
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
