"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { CircularProgress } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import Notify from "../Notify";
import {
  OrderContract,
  fetchOrderContractPdfBlob,
  generateOrderContract,
  getOrderContract,
  signOrderContract,
} from "@/services/api/rentalLifecycleService";
import { getContractStatusMeta } from "@/utils/orderLifecycle";

interface OrderContractSectionProps {
  orderId: number | string;
  orderStatus: string;
  lang: string;
  isVi: boolean;
  isAdmin: boolean;
  refreshTrigger?: number;
  onUpdated?: () => void;
}

const getApiError = (err: unknown) => {
  const axiosErr = err as {
    response?: {
      status?: number;
      data?: { message?: string; error_code?: string; code?: string };
    };
  };
  return {
    status: axiosErr?.response?.status,
    message: axiosErr?.response?.data?.message,
    errorCode:
      axiosErr?.response?.data?.error_code || axiosErr?.response?.data?.code,
  };
};

export default function OrderContractSection({
  orderId,
  orderStatus,
  lang,
  isVi,
  isAdmin,
  refreshTrigger = 0,
  onUpdated,
}: OrderContractSectionProps) {
  const [contract, setContract] = useState<OrderContract | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [signing, setSigning] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [kycBlocked, setKycBlocked] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const loadContract = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getOrderContract(orderId);
      setContract(data);
    } catch (err: unknown) {
      const { status } = getApiError(err);
      if (status === 404) {
        setContract(null);
      } else {
        setContract(null);
      }
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadContract();
  }, [loadContract, refreshTrigger]);

  // Initialize HiDPI canvas whenever pending_signature is rendered for user
  useEffect(() => {
    if (!contract || contract.status !== "pending_signature" || isAdmin) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = Math.max(rect.width, 300) * dpr;
    canvas.height = Math.max(rect.height, 160) * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, rect.width || 300, rect.height || 160);
      ctx.strokeStyle = "#1E2430";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  }, [contract, isAdmin]);

  const getCanvasPoint = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    const mouseEvent = e as React.MouseEvent<HTMLCanvasElement>;
    return {
      x: mouseEvent.clientX - rect.left,
      y: mouseEvent.clientY - rect.top,
    };
  };

  const handleStartDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasDrawn) setHasDrawn(true);
  };

  const handleEndDraw = () => {
    isDrawingRef.current = false;
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, rect.width, rect.height);
    setHasDrawn(false);
  };

  const handleGenerate = async () => {
    if (generating) return;
    setGenerating(true);
    setKycBlocked(false);
    setErrorBanner("");
    try {
      const created = await generateOrderContract(orderId);
      setContract(created);
      Notify({
        message: isVi
          ? "Đã tạo hợp đồng thuê xe điện tử"
          : "E-Contract generated successfully",
        type: "success",
      });
      onUpdated?.();
    } catch (err: unknown) {
      const { status, message, errorCode } = getApiError(err);
      if (status === 403 && errorCode === "KYC_NOT_APPROVED") {
        setKycBlocked(true);
      } else {
        const msg =
          message ||
          (isVi ? "Không thể tạo hợp đồng" : "Failed to generate contract");
        setErrorBanner(msg);
        Notify({ message: msg, type: "error" });
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleSign = async () => {
    if (!canvasRef.current || !hasDrawn || !agreed || signing) return;
    setSigning(true);
    setKycBlocked(false);
    setErrorBanner("");
    try {
      const signatureBase64 = canvasRef.current.toDataURL("image/png");
      const signed = await signOrderContract(orderId, {
        agreed: true,
        signature_base64: signatureBase64,
      });
      setContract(signed);
      Notify({
        message: isVi
          ? "Ký hợp đồng điện tử thành công!"
          : "E-Contract signed successfully!",
        type: "success",
      });
      onUpdated?.();
    } catch (err: unknown) {
      const { status, message, errorCode } = getApiError(err);
      if (status === 403 && errorCode === "KYC_NOT_APPROVED") {
        setKycBlocked(true);
      } else {
        const msg =
          message ||
          (isVi ? "Không thể ký hợp đồng" : "Failed to sign contract");
        setErrorBanner(msg);
        Notify({ message: msg, type: "error" });
      }
    } finally {
      setSigning(false);
    }
  };

  const handlePdfAction = async (mode: "view" | "download") => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const blob = await fetchOrderContractPdfBlob(orderId);
      const url = URL.createObjectURL(blob);
      if (mode === "view") {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = `${contract?.contract_number || `contract-${orderId}`}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err: unknown) {
      const { message } = getApiError(err);
      Notify({
        message:
          message ||
          (isVi ? "Không thể tải file PDF hợp đồng" : "Failed to load contract PDF"),
        type: "error",
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleCopyHash = async () => {
    if (!contract?.document_hash) return;
    try {
      await navigator.clipboard.writeText(contract.document_hash);
      Notify({
        message: isVi ? "Đã sao chép mã băm hợp đồng" : "Contract hash copied",
        type: "success",
      });
    } catch {
      // Ignore clipboard error
    }
  };

  const canGenerate =
    orderStatus === "paid" ||
    orderStatus === "confirmed" ||
    (isAdmin && !["cancelled", "completed"].includes(orderStatus));

  const snapshot = contract?.snapshot_data ?? {};
  const partyA = snapshot.party_a || snapshot.lessor;
  const partyB = snapshot.party_b || snapshot.lessee || snapshot.customer;
  const items = snapshot.items || snapshot.cars || [];
  const pricing = snapshot.pricing;
  const policies = snapshot.policies;
  const terms = Array.isArray(snapshot.terms) ? snapshot.terms : [];
  const statusMeta = getContractStatusMeta(contract?.status, isVi);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
        <CircularProgress size={20} sx={{ color: "#EA6A1F" }} />
        <span>{isVi ? "Đang tải hợp đồng điện tử..." : "Loading E-Contract..."}</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* KYC Blocked Warning Banner */}
      {kycBlocked && (
        <div className="p-4 rounded-[var(--radius-inner)] bg-[#FFF3EB] border border-[#FED7AA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <WarningAmberOutlinedIcon
              sx={{ fontSize: "22px", color: "#C85312", mt: "2px" }}
            />
            <div>
              <p className="text-[14px] font-bold text-[#9A3412]">
                {isVi
                  ? "Tài khoản chưa xác minh GPLX (KYC)"
                  : "Driver's License (KYC) Not Approved"}
              </p>
              <p className="text-[12.5px] text-[#C85312] mt-0.5">
                {isVi
                  ? "Để đảm bảo tính pháp lý, bạn cần hoàn tất và được duyệt Giấy phép lái xe trước khi ký hợp đồng thuê xe điện tử."
                  : "For legal compliance, your driver's license must be verified and approved before signing the rental contract."}
              </p>
            </div>
          </div>
          <Link
            href={`/${lang}/profile`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-semibold transition-colors shrink-0"
          >
            <BadgeOutlinedIcon sx={{ fontSize: "17px" }} />
            <span>{isVi ? "Xác minh KYC ngay" : "Verify KYC Now"}</span>
          </Link>
        </div>
      )}

      {errorBanner && (
        <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FEF2F2] border border-[#FECACA] text-[13px] text-[#B91C1C] font-medium">
          {errorBanner}
        </div>
      )}

      {!contract ? (
        <div className="p-6 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF3EB] flex items-center justify-center text-[#EA6A1F]">
            <DescriptionOutlinedIcon sx={{ fontSize: "26px" }} />
          </div>
          <p className="text-[15px] font-bold text-[#2B2D33]">
            {isVi
              ? "Chưa có hợp đồng thuê xe điện tử"
              : "No E-Contract Generated Yet"}
          </p>
          <p className="text-[13px] text-[#6B7280] max-w-[460px] mx-auto">
            {canGenerate
              ? isVi
                ? "Khởi tạo hợp đồng điện tử từ thông tin đơn hàng và hồ sơ KYC để tiến hành ký kết trước khi nhận xe."
                : "Generate the digital rental contract from your order and KYC profile to sign before vehicle pickup."
              : isVi
                ? "Hợp đồng điện tử có thể được tạo sau khi đơn hàng đã thanh toán hoặc được xác nhận."
                : "The digital contract can be generated once the order is paid or confirmed."}
          </p>
          {canGenerate && (
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-60 text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
            >
              {generating ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DescriptionOutlinedIcon sx={{ fontSize: "18px" }} />
              )}
              <span>
                {isAdmin
                  ? isVi
                    ? "Tạo hợp đồng cho khách"
                    : "Generate Contract for Customer"
                  : isVi
                    ? "Tạo & Xem hợp đồng điện tử"
                    : "Generate & View E-Contract"}
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Contract Header */}
          <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[16px] font-extrabold text-[#2B2D33]">
                  {isVi ? "Hợp đồng số" : "Contract No."}:{" "}
                  <span className="text-[#EA6A1F]">
                    {contract.contract_number}
                  </span>
                </p>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-bold border ${statusMeta.badgeCls}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              {contract.terms_version && (
                <p className="text-[12px] text-[#6B7280] mt-1">
                  {isVi ? "Phiên bản điều khoản" : "Terms version"}:{" "}
                  {contract.terms_version}
                </p>
              )}
            </div>

            {contract.status === "signed" && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={() => handlePdfAction("view")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-btn)] bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <PictureAsPdfOutlinedIcon sx={{ fontSize: "17px" }} />
                  <span>{isVi ? "Xem PDF" : "View PDF"}</span>
                </button>
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={() => handlePdfAction("download")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <CircularProgress size={15} color="inherit" />
                  ) : (
                    <DownloadOutlinedIcon sx={{ fontSize: "17px" }} />
                  )}
                  <span>{isVi ? "Tải PDF hợp đồng" : "Download PDF"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Parties A & B */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200 space-y-1.5">
              <p className="text-[12px] uppercase tracking-wide font-bold text-[#0E7C84]">
                {isVi ? "Bên A — Bên cho thuê" : "Party A — Lessor"}
              </p>
              <p className="text-[14px] font-bold text-[#2B2D33]">
                {partyA?.company_name || partyA?.name || "RentGo Car Rental"}
              </p>
              {partyA?.representative && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "Đại diện" : "Representative"}: {partyA.representative}
                </p>
              )}
              {partyA?.address && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "Địa chỉ" : "Address"}: {partyA.address}
                </p>
              )}
              {(partyA?.phone || partyA?.phone_number) && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "Hotline" : "Phone"}:{" "}
                  {partyA.phone || partyA.phone_number}
                </p>
              )}
              {partyA?.tax_code && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "MST" : "Tax ID"}: {partyA.tax_code}
                </p>
              )}
            </div>

            <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200 space-y-1.5">
              <p className="text-[12px] uppercase tracking-wide font-bold text-[#EA6A1F]">
                {isVi ? "Bên B — Bên thuê xe" : "Party B — Lessee"}
              </p>
              <p className="text-[14px] font-bold text-[#2B2D33]">
                {partyB?.full_name || partyB?.name || "—"}
              </p>
              {(partyB?.phone || partyB?.phone_number) && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "Điện thoại" : "Phone"}:{" "}
                  {partyB.phone || partyB.phone_number}
                </p>
              )}
              {partyB?.email && (
                <p className="text-[12.5px] text-[#596780]">
                  Email: {partyB.email}
                </p>
              )}
              {partyB?.address && (
                <p className="text-[12.5px] text-[#596780]">
                  {isVi ? "Địa chỉ" : "Address"}: {partyB.address}
                </p>
              )}
              <p className="text-[12.5px] font-semibold text-[#0E7C84]">
                {isVi ? "Số GPLX (KYC)" : "Driver's License (KYC)"}:{" "}
                {partyB?.license_number || "—"}
              </p>
            </div>
          </div>

          {/* Cars & Schedule Snapshot */}
          {items.length > 0 && (
            <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200">
              <p className="text-[13px] font-bold text-[#2B2D33] mb-2.5">
                {isVi ? "Thông tin xe & Lịch trình thuê" : "Vehicle & Schedule"}
              </p>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#FAF8F5] border border-[#F3EAE2] flex flex-wrap items-center justify-between gap-2 text-[13px]"
                  >
                    <div>
                      <p className="font-bold text-[#2B2D33]">
                        {item.car_name || item.name}
                        {item.brand ? ` (${item.brand})` : ""}
                      </p>
                      <p className="text-[12px] text-[#596780]">
                        {item.pickup_location || ""} (
                        {item.pickup_date
                          ? dayjs(item.pickup_date).format("DD/MM/YYYY")
                          : "—"}
                        ) → {item.dropoff_location || ""} (
                        {item.dropoff_date
                          ? dayjs(item.dropoff_date).format("DD/MM/YYYY")
                          : "—"}
                        )
                      </p>
                    </div>
                    {(item.daily_price ?? item.price) != null && (
                      <p className="font-bold text-[#EA6A1F]">
                        ${item.daily_price ?? item.price}
                        {isVi ? "/ngày" : "/day"}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pricing & Extra Fee Policies */}
          {(pricing || policies) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pricing && (
                <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200 space-y-1.5 text-[13px]">
                  <p className="font-bold text-[#2B2D33] mb-2">
                    {isVi ? "Giá thuê & Tiền đặt cọc" : "Pricing & Deposit"}
                  </p>
                  {pricing.subtotal != null && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Tạm tính" : "Subtotal"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        ${pricing.subtotal}
                      </span>
                    </div>
                  )}
                  {(pricing.addons_total ?? 0) > 0 && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Phụ kiện & Bảo hiểm" : "Add-ons"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        +${pricing.addons_total}
                      </span>
                    </div>
                  )}
                  {pricing.total != null && (
                    <div className="flex justify-between font-bold text-[#2B2D33] pt-1.5 border-t border-zinc-100">
                      <span>{isVi ? "Tổng tiền thuê" : "Rental Total"}</span>
                      <span className="text-[#EA6A1F]">${pricing.total}</span>
                    </div>
                  )}
                  {pricing.deposit_amount != null && (
                    <div className="flex justify-between font-bold text-[#0E7C84]">
                      <span>
                        {isVi ? "Tiền đặt cọc bảo đảm" : "Security Deposit"}
                      </span>
                      <span>${pricing.deposit_amount}</span>
                    </div>
                  )}
                </div>
              )}

              {policies && (
                <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200 space-y-1.5 text-[13px]">
                  <p className="font-bold text-[#2B2D33] mb-2">
                    {isVi
                      ? "Biểu phí quy định & Giới hạn"
                      : "Usage Limits & Extra Fee Rates"}
                  </p>
                  {policies.daily_km_limit != null && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Giới hạn quãng đường" : "Daily KM Limit"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        {policies.daily_km_limit} km/{isVi ? "ngày" : "day"}
                      </span>
                    </div>
                  )}
                  {policies.extra_km_rate != null && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Phí vượt km" : "Excess KM Rate"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        ${policies.extra_km_rate}/km
                      </span>
                    </div>
                  )}
                  {policies.late_return_hourly_rate != null && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Phí trả xe trễ" : "Late Return Rate"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        ${policies.late_return_hourly_rate}/{isVi ? "giờ" : "hr"}
                      </span>
                    </div>
                  )}
                  {policies.fuel_unit_rate != null && (
                    <div className="flex justify-between text-[#596780]">
                      <span>{isVi ? "Phí thiếu nhiên liệu" : "Fuel Shortage Rate"}</span>
                      <span className="font-semibold text-[#2B2D33]">
                        ${policies.fuel_unit_rate}/%
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Terms List */}
          {terms.length > 0 && (
            <div className="p-4 rounded-[var(--radius-inner)] bg-white border border-zinc-200">
              <p className="text-[13px] font-bold text-[#2B2D33] mb-2.5">
                {isVi ? "Điều khoản hợp đồng" : "Contract Terms & Conditions"}
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-[12.5px] text-[#4B5563] max-h-[240px] overflow-y-auto pr-1">
                {terms.map((term, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {term}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Signature Pad (User only, when pending_signature) */}
          {contract.status === "pending_signature" && !isAdmin && (
            <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border-2 border-dashed border-[#EA6A1F]/40 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <DrawOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
                  <p className="text-[14px] font-bold text-[#2B2D33]">
                    {isVi
                      ? "Ký tên trực tiếp vào khung bên dưới"
                      : "Draw your signature below"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[12px] font-semibold text-[#6B7280] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <DeleteOutlineIcon sx={{ fontSize: "15px" }} />
                  <span>{isVi ? "Xóa / Ký lại" : "Clear"}</span>
                </button>
              </div>

              <div className="rounded-[12px] overflow-hidden border border-zinc-300 bg-white">
                <canvas
                  ref={canvasRef}
                  onMouseDown={handleStartDraw}
                  onMouseMove={handleDraw}
                  onMouseUp={handleEndDraw}
                  onMouseLeave={handleEndDraw}
                  onTouchStart={handleStartDraw}
                  onTouchMove={handleDraw}
                  onTouchEnd={handleEndDraw}
                  className="w-full h-[180px] sm:h-[200px] block cursor-crosshair"
                  style={{ touchAction: "none" }}
                />
              </div>

              <label className="flex items-start gap-2.5 text-[13px] text-[#2B2D33] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#EA6A1F] cursor-pointer"
                />
                <span>
                  {isVi
                    ? "Tôi đã đọc, hiểu rõ và đồng ý với toàn bộ điều khoản trong hợp đồng thuê xe điện tử này."
                    : "I have read and agree to all terms and conditions of this digital rental contract."}
                </span>
              </label>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!hasDrawn || !agreed || signing}
                  onClick={handleSign}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-btn)] bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-bold transition-colors cursor-pointer"
                >
                  {signing ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <DrawOutlinedIcon sx={{ fontSize: "18px" }} />
                  )}
                  <span>
                    {isVi ? "Ký hợp đồng điện tử" : "Sign E-Contract"}
                  </span>
                </button>
              </div>
            </div>
          )}

          {contract.status === "pending_signature" && isAdmin && (
            <div className="p-3.5 rounded-[var(--radius-inner)] bg-[#FFF3EB] border border-[#FED7AA] text-[13px] text-[#C85312] font-medium">
              {isVi
                ? "Hợp đồng đã sẵn sàng và đang chờ khách hàng ký điện tử trên tài khoản của họ."
                : "Contract is ready and awaiting customer's electronic signature."}
            </div>
          )}

          {/* Signed Certificate & Signature Preview */}
          {contract.status === "signed" && (
            <div className="p-4 sm:p-5 rounded-[var(--radius-inner)] bg-[#ECFDF5] border border-[#A7F3D0] grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[#047857] font-bold text-[14px]">
                  <VerifiedOutlinedIcon sx={{ fontSize: "20px" }} />
                  <span>
                    {isVi
                      ? "Hợp đồng đã được ký kết điện tử"
                      : "Electronically Signed & Verified"}
                  </span>
                </div>
                {contract.signed_at && (
                  <p className="text-[12.5px] text-[#065F46]">
                    {isVi ? "Thời gian ký" : "Signed at"}:{" "}
                    <strong>
                      {dayjs(contract.signed_at).format("DD/MM/YYYY HH:mm:ss")}
                    </strong>
                  </p>
                )}
                {contract.signed_ip && (
                  <p className="text-[12.5px] text-[#065F46]">
                    IP: <span className="font-mono">{contract.signed_ip}</span>
                  </p>
                )}
                {contract.document_hash && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11.5px] text-[#065F46] font-mono bg-white/80 px-2 py-0.5 rounded border border-[#A7F3D0]">
                      SHA-256: {contract.document_hash.slice(0, 14)}...
                      {contract.document_hash.slice(-8)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyHash}
                      title={isVi ? "Sao chép mã băm" : "Copy hash"}
                      className="text-[#047857] hover:text-[#065F46] cursor-pointer"
                    >
                      <ContentCopyIcon sx={{ fontSize: "15px" }} />
                    </button>
                  </div>
                )}
              </div>

              {contract.signature_image_url && (
                <div className="bg-white rounded-[10px] border border-[#A7F3D0] p-3 flex flex-col items-center">
                  <p className="text-[11px] uppercase tracking-wide text-[#6B7280] font-semibold mb-1.5">
                    {isVi ? "Chữ ký Bên B" : "Lessee Signature"}
                  </p>
                  <img
                    src={contract.signature_image_url}
                    alt="Signature"
                    className="max-h-[96px] object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
