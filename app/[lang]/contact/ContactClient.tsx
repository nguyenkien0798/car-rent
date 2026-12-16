"use client";

import React, { useState } from "react";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { Locale } from "@/i18n-config";
import Notify from "@/components/Notify";

export default function ContactClient({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      Notify({
        message: isVi
          ? "Vui lòng điền đầy đủ thông tin"
          : "Please fill in all fields",
        type: "warning",
      });
      return;
    }
    Notify({
      message: isVi
        ? "Cảm ơn bạn! Yêu cầu hỗ trợ đã được ghi nhận, chúng tôi sẽ phản hồi sớm nhất."
        : "Thank you! Your message has been received and our team will reply shortly.",
      type: "success",
    });
    setName("");
    setEmail("");
    setMessage("");
  };

  const infoCards = [
    {
      icon: <PhoneOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />,
      label: isVi ? "Hotline 24/7" : "24/7 Hotline",
      value: "+84 123 456 789",
    },
    {
      icon: <EmailOutlinedIcon sx={{ fontSize: "20px", color: "#139BA4" }} />,
      label: "Email",
      value: "support@rentgo.vn",
    },
    {
      icon: (
        <LocationOnOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
      ),
      label: isVi ? "Văn phòng" : "Office",
      value: isVi
        ? "Quận 1, TP. Hồ Chí Minh, Việt Nam"
        : "District 1, Ho Chi Minh City, Vietnam",
    },
    {
      icon: (
        <AccessTimeOutlinedIcon sx={{ fontSize: "20px", color: "#139BA4" }} />
      ),
      label: isVi ? "Giờ làm việc" : "Working Hours",
      value: isVi ? "07:00 – 22:00 (T2 – CN)" : "07:00 – 22:00 (Mon – Sun)",
    },
  ];

  return (
    <div className="max-w-[1040px] mx-auto py-10 px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left info */}
        <div className="lg:col-span-5 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-7">
          <p className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#EA6A1F]">
            {isVi ? "Kết nối với chúng tôi" : "Get in Touch"}
          </p>
          <h1 className="mt-2 text-[24px] sm:text-[28px] font-extrabold text-[#2B2D33]">
            {isVi ? "Liên hệ RentGo" : "Contact RentGo"}
          </h1>
          <p className="mt-2 text-[14px] text-[#596780] leading-relaxed">
            {isVi
              ? "Cần tư vấn chọn xe, hỗ trợ đơn hàng hoặc hợp tác đối tác? Hãy liên hệ ngay với chúng tôi."
              : "Need help choosing a car, managing an order, or partnering with us? Reach out anytime."}
          </p>

          <div className="mt-6 space-y-3.5">
            {infoCards.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3.5 p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2]"
              >
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#6B7280]">
                    {item.label}
                  </p>
                  <p className="text-[14px] font-bold text-[#2B2D33] truncate">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right form */}
        <div className="lg:col-span-7 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-6 sm:p-8">
          <h2 className="text-[20px] font-bold text-[#2B2D33]">
            {isVi ? "Gửi tin nhắn cho chúng tôi" : "Send us a message"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {isVi ? "Họ và tên *" : "Full Name *"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isVi ? "Nguyễn Văn A" : "John Doe"}
                className="w-full h-[42px] px-3.5 text-[14px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-[42px] px-3.5 text-[14px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#596780] mb-1.5">
                {isVi ? "Nội dung *" : "Message *"}
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isVi
                    ? "Nhập câu hỏi hoặc mã đơn hàng bạn cần hỗ trợ..."
                    : "Write your question or booking code..."
                }
                className="w-full p-3.5 text-[14px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F] resize-none"
              />
            </div>

            <button type="submit" className="app-btn-primary px-6 cursor-pointer">
              {isVi ? "Gửi yêu cầu" : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
