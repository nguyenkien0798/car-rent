"use client";

import React, { useState } from "react";
import Link from "next/link";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import { Locale } from "@/i18n-config";

export default function FloatingSupport({ lang }: { lang: Locale }) {
  const [open, setOpen] = useState(false);
  const isVi = lang === "vi";

  return (
    <div className="no-print fixed right-5 bottom-[88px] z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div className="w-[260px] bg-white rounded-2xl border border-[#F3E5D8] shadow-xl overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] text-white flex items-center justify-between">
            <div>
              <p className="text-[14px] font-bold">
                {isVi ? "Hỗ trợ RentGo 24/7" : "RentGo 24/7 Support"}
              </p>
              <p className="text-[11px] text-white/90">
                {isVi ? "Luôn sẵn sàng đồng hành cùng bạn" : "Always here to help"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support menu"
              className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <CloseIcon sx={{ fontSize: "17px" }} />
            </button>
          </div>

          <div className="p-2.5 space-y-1.5">
            <a
              href="tel:+84123456789"
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#FFF3EB] flex items-center justify-center shrink-0">
                <PhoneOutlinedIcon sx={{ fontSize: "18px", color: "#EA6A1F" }} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#2B2D33]">
                  {isVi ? "Gọi Hotline" : "Call Hotline"}
                </p>
                <p className="text-[11px] text-[#6B7280]">+84 123 456 789</p>
              </div>
            </a>

            <Link
              href={`/${lang}/contact`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#E8F7F8] flex items-center justify-center shrink-0">
                <EmailOutlinedIcon sx={{ fontSize: "18px", color: "#139BA4" }} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#2B2D33]">
                  {isVi ? "Gửi tin nhắn hỗ trợ" : "Send a Message"}
                </p>
                <p className="text-[11px] text-[#6B7280]">support@rentgo.vn</p>
              </div>
            </Link>

            <Link
              href={`/${lang}/faq`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#FFF3EB] flex items-center justify-center shrink-0">
                <HelpOutlineOutlinedIcon
                  sx={{ fontSize: "18px", color: "#EA6A1F" }}
                />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#2B2D33]">
                  {isVi ? "Câu hỏi thường gặp" : "FAQ"}
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  {isVi ? "Thủ tục, hủy đơn, hóa đơn..." : "Rules, refunds, invoices..."}
                </p>
              </div>
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={isVi ? "Hỗ trợ khách hàng" : "Customer support"}
        title={isVi ? "Hỗ trợ RentGo 24/7" : "RentGo 24/7 Support"}
        className="w-12 h-12 rounded-full bg-[#EA6A1F] hover:bg-[#D45A14] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        {open ? (
          <CloseIcon sx={{ fontSize: "22px" }} />
        ) : (
          <SupportAgentOutlinedIcon sx={{ fontSize: "24px" }} />
        )}
      </button>
    </div>
  );
}
