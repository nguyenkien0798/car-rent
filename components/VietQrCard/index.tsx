"use client";

import React, { useState } from "react";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import CheckIcon from "@mui/icons-material/Check";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import { VietQrPaymentData } from "@/types/payment";
import Notify from "../Notify";

export default function VietQrCard({
  data,
  isVi,
}: {
  data: VietQrPaymentData;
  isVi: boolean;
}) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      Notify({
        message: isVi ? `Đã sao chép ${label}` : `Copied ${label}`,
        type: "success",
      });
      setTimeout(() => {
        setCopiedField((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="no-print mt-6 rounded-[20px] bg-gradient-to-br from-[#FFF9F4] via-white to-[#F2FAFA] border border-[#FADAC1] shadow-[0_10px_28px_-12px_rgba(234,106,31,0.18)] overflow-hidden">
      {/* Header Strip */}
      <div className="px-5 sm:px-6 py-4 bg-white/80 border-b border-[#F3E5D8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF3EB] border border-[#FADAC1] flex items-center justify-center shrink-0">
            <QrCode2OutlinedIcon sx={{ fontSize: "23px", color: "#EA6A1F" }} />
          </div>
          <div>
            <h3 className="text-[16px] sm:text-[18px] font-extrabold text-[#1E2430]">
              {isVi
                ? "Thanh toán chuyển khoản VietQR"
                : "VietQR Bank Transfer Payment"}
            </h3>
            <p className="text-[12px] text-[#596780]">
              {isVi
                ? "Quét mã QR bằng ứng dụng ngân hàng hoặc chuyển khoản thủ công theo thông tin bên dưới"
                : "Scan the QR code with your banking app or transfer manually using the details below"}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EB] border border-[#FED7AA] text-[11.5px] font-bold text-[#C85312]">
          <span className="w-2 h-2 rounded-full bg-[#EA6A1F] animate-pulse" />
          <span>{isVi ? "Đang chờ thanh toán" : "Awaiting Transfer"}</span>
        </span>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* QR Image Frame */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="relative p-4 bg-white rounded-[20px] border-2 border-[#F3E5D8] shadow-sm">
            <img
              src={data.qr_image_url}
              alt={`VietQR ${data.order_code}`}
              className="w-[216px] h-[216px] sm:w-[236px] sm:h-[236px] object-contain"
            />
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F7F8] border border-[#B2E6E9] text-[12px] font-bold text-[#0E7C84]">
            <AccountBalanceOutlinedIcon sx={{ fontSize: "14px" }} />
            <span>
              {data.bank_code} &bull; {data.order_code}
            </span>
          </div>
        </div>

        {/* Transfer Info */}
        <div className="md:col-span-7 space-y-3">
          <div className="p-3.5 rounded-[14px] bg-white border border-[#F3EAE2] grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {isVi ? "Ngân hàng" : "Bank"}
              </p>
              <p className="mt-0.5 text-[14px] font-bold text-[#1E2430]">
                {data.bank_code}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {isVi ? "Chủ tài khoản" : "Account Name"}
              </p>
              <p className="mt-0.5 text-[14px] font-bold text-[#1E2430]">
                {data.account_name}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {isVi ? "Số tài khoản" : "Account Number"}
              </p>
              <p className="mt-0.5 text-[15px] font-extrabold text-[#1E2430] tracking-wider font-mono">
                {data.account_number}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "account",
                  data.account_number,
                  isVi ? "số tài khoản" : "account number",
                )
              }
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                copiedField === "account"
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-[#FAF8F5] hover:bg-[#FFF3EB] border-[#F3EAE2] text-[#EA6A1F]"
              }`}
            >
              {copiedField === "account" ? (
                <CheckIcon sx={{ fontSize: "14px" }} />
              ) : (
                <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              )}
              <span>
                {copiedField === "account"
                  ? isVi
                    ? "Đã chép"
                    : "Copied"
                  : isVi
                    ? "Sao chép"
                    : "Copy"}
              </span>
            </button>
          </div>

          <div className="p-3.5 rounded-[14px] bg-[#FFF8F3] border border-[#FADAC1] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9A3412]">
                {isVi ? "Số tiền chuyển khoản" : "Amount"}
              </p>
              <p className="mt-0.5 text-[19px] font-extrabold text-[#EA6A1F]">
                {Number(data.amount ?? 0).toLocaleString("vi-VN")} ₫
                {data.amount_usd ? (
                  <span className="ml-2 text-[12px] font-semibold text-[#6B7280]">
                    (~${data.amount_usd})
                  </span>
                ) : null}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "amount",
                  String(data.amount),
                  isVi ? "số tiền" : "amount",
                )
              }
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                copiedField === "amount"
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]"
                  : "bg-white hover:bg-[#FFF3EB] border-[#FADAC1] text-[#EA6A1F]"
              }`}
            >
              {copiedField === "amount" ? (
                <CheckIcon sx={{ fontSize: "14px" }} />
              ) : (
                <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              )}
              <span>
                {copiedField === "amount"
                  ? isVi
                    ? "Đã chép"
                    : "Copied"
                  : isVi
                    ? "Sao chép"
                    : "Copy"}
              </span>
            </button>
          </div>

          <div className="p-3.5 rounded-[14px] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {isVi ? "Nội dung chuyển khoản" : "Transfer Content"}
              </p>
              <p className="mt-0.5 text-[14px] font-extrabold text-[#0E7C84] font-mono break-all">
                {data.transfer_content}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "content",
                  data.transfer_content,
                  isVi ? "nội dung chuyển khoản" : "transfer content",
                )
              }
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                copiedField === "content"
                  ? "bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]"
                  : "bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white"
              }`}
            >
              {copiedField === "content" ? (
                <CheckIcon sx={{ fontSize: "14px" }} />
              ) : (
                <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              )}
              <span>
                {copiedField === "content"
                  ? isVi
                    ? "Đã chép"
                    : "Copied"
                  : isVi
                    ? "Sao chép"
                    : "Copy"}
              </span>
            </button>
          </div>

          <div className="flex items-start gap-2 pt-1 text-[12px] text-[#596780]">
            <CheckCircleOutlineIcon
              sx={{ fontSize: "16px", color: "#139BA4", mt: "1px" }}
            />
            <span>
              {isVi
                ? 'Trạng thái đơn sẽ tự động cập nhật sang "Đã thanh toán" ngay khi Admin xác nhận giao dịch.'
                : 'Order status will automatically update to "Paid" as soon as Admin confirms your transfer.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
