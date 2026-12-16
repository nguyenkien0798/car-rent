"use client";

import React from "react";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { VietQrPaymentData } from "@/types/payment";
import Notify from "../Notify";

export default function VietQrCard({
  data,
  isVi,
}: {
  data: VietQrPaymentData;
  isVi: boolean;
}) {
  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      Notify({
        message: isVi ? `Đã sao chép ${label}` : `Copied ${label}`,
        type: "success",
      });
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="no-print mt-6 p-5 sm:p-6 rounded-[var(--radius-card)] bg-gradient-to-br from-[#FFF9F4] via-white to-[#F2FAFA] border border-[#FADAC1] shadow-sm">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-9 h-9 rounded-xl bg-[#FFF3EB] flex items-center justify-center">
          <QrCode2OutlinedIcon sx={{ fontSize: "22px", color: "#EA6A1F" }} />
        </div>
        <div>
          <h3 className="text-[16px] sm:text-[18px] font-bold text-[#2B2D33]">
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

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* QR Image */}
        <div className="md:col-span-5 flex flex-col items-center">
          <div className="p-3 bg-white rounded-2xl border border-[#F3E5D8] shadow-xs">
            <img
              src={data.qr_image_url}
              alt={`VietQR ${data.order_code}`}
              className="w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] object-contain"
            />
          </div>
          <p className="mt-2 text-[12px] font-semibold text-[#139BA4]">
            {data.bank_code} &bull; {data.order_code}
          </p>
        </div>

        {/* Transfer Info */}
        <div className="md:col-span-7 space-y-3">
          <div className="p-3.5 rounded-[var(--radius-inner)] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-[#6B7280]">
                {isVi ? "Ngân hàng" : "Bank"}
              </p>
              <p className="text-[14px] font-bold text-[#2B2D33]">
                {data.bank_code}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#6B7280]">
                {isVi ? "Chủ tài khoản" : "Account Name"}
              </p>
              <p className="text-[14px] font-bold text-[#2B2D33]">
                {data.account_name}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-[var(--radius-inner)] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#6B7280]">
                {isVi ? "Số tài khoản" : "Account Number"}
              </p>
              <p className="text-[15px] font-extrabold text-[#2B2D33] tracking-wide">
                {data.account_number}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  data.account_number,
                  isVi ? "số tài khoản" : "account number",
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-[#F3EAE2] text-[12px] font-semibold text-[#EA6A1F] cursor-pointer shrink-0"
            >
              <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              <span>{isVi ? "Sao chép" : "Copy"}</span>
            </button>
          </div>

          <div className="p-3.5 rounded-[var(--radius-inner)] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#6B7280]">
                {isVi ? "Số tiền chuyển khoản" : "Amount"}
              </p>
              <p className="text-[17px] font-extrabold text-[#EA6A1F]">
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
                handleCopy(String(data.amount), isVi ? "số tiền" : "amount")
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-[#F3EAE2] text-[12px] font-semibold text-[#EA6A1F] cursor-pointer shrink-0"
            >
              <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              <span>{isVi ? "Sao chép" : "Copy"}</span>
            </button>
          </div>

          <div className="p-3.5 rounded-[var(--radius-inner)] bg-white border border-[#F3EAE2] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#6B7280]">
                {isVi ? "Nội dung chuyển khoản" : "Transfer Content"}
              </p>
              <p className="text-[14px] font-bold text-[#139BA4] break-all">
                {data.transfer_content}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  data.transfer_content,
                  isVi ? "nội dung chuyển khoản" : "transfer content",
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[12px] font-semibold transition-colors cursor-pointer shrink-0"
            >
              <ContentCopyOutlinedIcon sx={{ fontSize: "14px" }} />
              <span>{isVi ? "Sao chép" : "Copy"}</span>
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
