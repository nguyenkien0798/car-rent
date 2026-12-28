"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import {
  SupportSsePayload,
  getMySupportConversation,
} from "@/services/api/supportService";

export default function FloatingSupport({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.auth);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const isVi = lang === "vi";

  const isHiddenRoute =
    pathname?.includes("/messages") || pathname?.includes("/admin");

  useEffect(() => {
    if (!user || user.role === "admin") {
      setUnreadCount(0);
      return;
    }

    let cancelled = false;
    getMySupportConversation({ limit: 1, offset: 0 })
      .then((res) => {
        if (!cancelled) {
          setUnreadCount(res?.conversation?.unread_by_user ?? 0);
        }
      })
      .catch(() => {
        // Ignore silent badge error
      });

    const handleSupportMessage = (event: Event) => {
      const payload = (event as CustomEvent<SupportSsePayload>).detail;
      if (typeof payload?.unread_by_user === "number") {
        setUnreadCount(payload.unread_by_user);
      }
    };

    const handleSupportUnread = (event: Event) => {
      const detail = (event as CustomEvent<{ unread_by_user?: number }>).detail;
      if (typeof detail?.unread_by_user === "number") {
        setUnreadCount(detail.unread_by_user);
      }
    };

    window.addEventListener("support:message", handleSupportMessage);
    window.addEventListener("support:unread", handleSupportUnread);
    return () => {
      cancelled = true;
      window.removeEventListener("support:message", handleSupportMessage);
      window.removeEventListener("support:unread", handleSupportUnread);
    };
  }, [user]);

  if (isHiddenRoute) {
    return null;
  }

  return (
    <div className="no-print fixed right-5 bottom-[88px] z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div className="w-[276px] bg-white rounded-2xl border border-[#F3E5D8] shadow-xl overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] text-white flex items-center justify-between">
            <div>
              <p className="text-[14px] font-bold">
                {isVi ? "Hỗ trợ RentGo 24/7" : "RentGo 24/7 Support"}
              </p>
              <p className="text-[11px] text-white/90">
                {isVi
                  ? "Luôn sẵn sàng đồng hành cùng bạn"
                  : "Always here to help"}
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
            <Link
              href={`/${lang}/messages`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FFF8F3] hover:bg-[#FFF0E5] border border-[#FADAC1] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#EA6A1F] text-white flex items-center justify-center shrink-0">
                <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: "18px" }} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-bold text-[#1E2430]">
                    {isVi ? "Chat hỗ trợ trực tuyến" : "Live Support Chat"}
                  </p>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-extrabold">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  {isVi ? "Hỏi đáp trực tiếp với CSKH" : "Chat with CSKH now"}
                </p>
              </div>
            </Link>

            <Link
              href={`/${lang}/sos`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FEF2F2] hover:bg-red-100/80 border border-[#FECACA] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                <ReportProblemOutlinedIcon sx={{ fontSize: "18px" }} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-[#B91C1C]">
                  {isVi ? "Cứu hộ khẩn cấp SOS" : "Emergency SOS 24/7"}
                </p>
                <p className="text-[11px] text-[#991B1B]">
                  {isVi ? "Gửi vị trí GPS & gọi cứu hộ" : "Share GPS & rescue"}
                </p>
              </div>
            </Link>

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
              href={`/${lang}/faq`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#E8F7F8] flex items-center justify-center shrink-0">
                <HelpOutlineOutlinedIcon
                  sx={{ fontSize: "18px", color: "#139BA4" }}
                />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#2B2D33]">
                  {isVi ? "Câu hỏi thường gặp" : "FAQ"}
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  {isVi
                    ? "Thủ tục, hủy đơn, hóa đơn..."
                    : "Rules, refunds, invoices..."}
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
        className="relative w-12 h-12 rounded-full bg-[#EA6A1F] hover:bg-[#D45A14] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        {open ? (
          <CloseIcon sx={{ fontSize: "22px" }} />
        ) : (
          <SupportAgentOutlinedIcon sx={{ fontSize: "24px" }} />
        )}
        {!open && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10.5px] font-extrabold flex items-center justify-center border-2 border-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
