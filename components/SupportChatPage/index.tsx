"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import dayjs from "dayjs";
import { CircularProgress, Dialog } from "@mui/material";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import { Locale } from "@/i18n-config";
import { ListOrders } from "@/types/payment";
import { fetchListOrders } from "@/services/api/payment";
import {
  SupportConversation,
  SupportMessage,
  SupportSsePayload,
  getMySupportConversation,
  markSupportConversationRead,
  sendSupportMessage,
} from "@/services/api/supportService";
import { getOrderStatusLabel } from "@/utils/orderLifecycle";
import Notify from "../Notify";
import DefaultAvatar from "../../public/images/avatar-default.png";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const QUICK_PROMPTS_VI = [
  "Tư vấn giúp mình chọn xe phù hợp cuối tuần này",
  "Thủ tục xác minh GPLX (KYC) và ký hợp đồng như thế nào?",
  "Chính sách tiền đặt cọc và hoàn cọc ra sao?",
];

const QUICK_PROMPTS_EN = [
  "Can you recommend a car for this weekend?",
  "How do driver's license (KYC) verification and e-contract work?",
  "What is the security deposit and refund policy?",
];

export default function SupportChatPage({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const searchParams = useSearchParams();
  const initialOrderId =
    searchParams.get("order_id") || searchParams.get("orderId") || "";

  const [conversation, setConversation] = useState<SupportConversation | null>(
    null,
  );
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [orders, setOrders] = useState<ListOrders[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialOrderId);
  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const markReadSilently = useCallback(() => {
    markSupportConversationRead()
      .then(() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("support:unread", { detail: { unread_by_user: 0 } }),
          );
        }
      })
      .catch(() => {
        // Ignore silent read error
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      getMySupportConversation({ limit: 80, offset: 0 }),
      fetchListOrders({ limit: 30, offset: 1 }).catch(() => ({ items: [] })),
    ])
      .then(([convRes, ordersRes]) => {
        if (cancelled) return;
        setConversation(convRes?.conversation ?? null);
        setMessages(convRes?.messages?.items ?? []);
        setOrders(ordersRes?.items ?? []);
        markReadSilently();
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ||
          (isVi
            ? "Không thể tải cuộc hội thoại hỗ trợ"
            : "Failed to load support conversation");
        Notify({ message: msg, type: "error" });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isVi, markReadSilently]);

  // Listen to realtime SSE support:message
  useEffect(() => {
    const handleIncoming = (event: Event) => {
      const payload = (event as CustomEvent<SupportSsePayload>).detail;
      const incoming = payload?.message;
      if (!incoming) return;
      if (
        conversation?.id &&
        String(payload.conversation_id) !== String(conversation.id)
      ) {
        return;
      }

      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
      );

      if (incoming.sender_role === "admin") {
        markReadSilently();
      }
    };

    window.addEventListener("support:message", handleIncoming);
    return () => {
      window.removeEventListener("support:message", handleIncoming);
    };
  }, [conversation?.id, markReadSilently]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      Notify({
        message: isVi
          ? "Ảnh đính kèm tối đa 5MB"
          : "Attachment image must be under 5MB",
        type: "warning",
      });
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const handleSend = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const text = (overrideText ?? input).trim();
    if ((!text && !imageFile) || sending) return;
    if (text.length > 2000) {
      Notify({
        message: isVi
          ? "Tin nhắn tối đa 2000 ký tự"
          : "Message cannot exceed 2000 characters",
        type: "warning",
      });
      return;
    }

    setSending(true);
    try {
      const sent = await sendSupportMessage({
        content: text || undefined,
        order_id: selectedOrderId || undefined,
        file: imageFile,
      });
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent],
      );
      setInput("");
      setImageFile(null);
      setImagePreview("");
      if (selectedOrderId) {
        setSelectedOrderId("");
      }
    } catch (err) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message:
          apiMsg ||
          (isVi ? "Không thể gửi tin nhắn" : "Failed to send message"),
        type: "error",
      });
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = isVi ? QUICK_PROMPTS_VI : QUICK_PROMPTS_EN;

  return (
    <div className="max-w-[1100px] mx-auto py-6 sm:py-8 px-4 sm:px-6">
      {/* Top Banner */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#1E2430]">
            {isVi ? "Tin nhắn hỗ trợ RentGo" : "RentGo Support Chat"}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            {isVi
              ? "Hỏi đáp mọi thắc mắc về xe, thủ tục, thanh toán hoặc đính kèm mã đơn hàng cần hỗ trợ."
              : "Ask anything about vehicles, policies, payments, or optionally attach an order."}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:+84123456789"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-white border border-[#F3E5D8] text-[#2B2D33] hover:border-[#EA6A1F] text-[12.5px] font-bold transition-colors"
          >
            <PhoneOutlinedIcon sx={{ fontSize: "16px", color: "#EA6A1F" }} />
            <span>+84 123 456 789</span>
          </a>
          <Link
            href={`/${lang}/sos`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#FEF2F2] hover:bg-[#DC2626] text-[#B91C1C] hover:text-white border border-[#FECACA] text-[12.5px] font-bold transition-colors"
          >
            <ReportProblemOutlinedIcon sx={{ fontSize: "16px" }} />
            <span>{isVi ? "Cứu hộ SOS" : "Emergency SOS"}</span>
          </Link>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-[20px] border border-[#F3E5D8] shadow-[0_10px_30px_-12px_rgba(30,36,48,0.1)] overflow-hidden flex flex-col h-[72vh] min-h-[520px] max-h-[760px]">
        {/* Chat Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#1E2430] to-[#2B3344] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#EA6A1F] flex items-center justify-center shrink-0">
              <SupportAgentOutlinedIcon sx={{ fontSize: "22px" }} />
            </div>
            <div>
              <p className="text-[15px] font-bold">
                {isVi ? "Đội ngũ CSKH RentGo" : "RentGo Customer Support"}
              </p>
              <p className="text-[11.5px] text-emerald-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {isVi ? "Trực tuyến 24/7 • Phản hồi nhanh" : "Online 24/7 • Fast replies"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#FAF8F5] space-y-4">
          {loading ? (
            <div className="h-full flex items-center justify-center gap-2 text-[13px] text-[#6B7280]">
              <CircularProgress size={22} sx={{ color: "#EA6A1F" }} />
              <span>{isVi ? "Đang tải tin nhắn..." : "Loading messages..."}</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 rounded-full bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center mb-3">
                <SupportAgentOutlinedIcon sx={{ fontSize: "30px" }} />
              </div>
              <p className="text-[16px] font-bold text-[#1E2430]">
                {isVi
                  ? "Xin chào! RentGo có thể giúp gì cho bạn?"
                  : "Hi there! How can RentGo help you today?"}
              </p>
              <p className="text-[13px] text-[#6B7280] mt-1 max-w-[420px]">
                {isVi
                  ? "Bạn có thể hỏi bất cứ điều gì về thuê xe, giá cả, thủ tục hoặc đính kèm một đơn hàng cụ thể."
                  : "Ask anything about rentals, pricing, policies, or attach a specific order."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-[580px]">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(undefined, prompt)}
                    className="px-3.5 py-2 rounded-full bg-white hover:bg-[#FFF3EB] border border-[#F3E5D8] hover:border-[#EA6A1F] text-[12.5px] font-semibold text-[#2B2D33] hover:text-[#EA6A1F] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${
                    isMine ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isMine && (
                    <img
                      src={msg.sender_avatar || DefaultAvatar.src}
                      alt={msg.sender_name || "Admin"}
                      className="w-8 h-8 rounded-full object-cover border border-[#F3E5D8] shrink-0"
                    />
                  )}

                  <div
                    className={`max-w-[82%] sm:max-w-[68%] flex flex-col ${
                      isMine ? "items-end" : "items-start"
                    }`}
                  >
                    <p className="text-[11px] text-[#6B7280] mb-1 px-1">
                      {!isMine
                        ? `${msg.sender_name || "CSKH RentGo"} • `
                        : ""}
                      {dayjs(msg.created_at).format("HH:mm DD/MM")}
                    </p>

                    <div
                      className={`rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed shadow-xs space-y-2 ${
                        isMine
                          ? "bg-[#EA6A1F] text-white rounded-br-sm"
                          : "bg-white text-[#1E2430] border border-[#F3EAE2] rounded-bl-sm"
                      }`}
                    >
                      {msg.order_id && (
                        <Link
                          href={`/${lang}/orders/${msg.order_id}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-bold transition-colors ${
                            isMine
                              ? "bg-white/20 hover:bg-white/30 text-white"
                              : "bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white"
                          }`}
                        >
                          <ReceiptLongOutlinedIcon sx={{ fontSize: "14px" }} />
                          <span>
                            {isVi ? "Đơn" : "Order"} #
                            {msg.order_code || msg.order_id}
                          </span>
                        </Link>
                      )}

                      {msg.attachment_url && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxUrl(msg.attachment_url || null)
                          }
                          className="block rounded-xl overflow-hidden border border-black/10 cursor-pointer"
                        >
                          <img
                            src={msg.attachment_url}
                            alt="Attachment"
                            className="max-h-[220px] max-w-full object-cover"
                          />
                        </button>
                      )}

                      {msg.content && (
                        <p className="whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer Bar */}
        <form
          onSubmit={handleSend}
          className="p-3.5 sm:p-4 bg-white border-t border-[#F3EAE2] space-y-2.5 shrink-0"
        >
          {/* Optional Order Tag Picker & Image Preview */}
          <div className="flex flex-wrap items-center gap-2.5">
            {orders.length > 0 && (
              <div className="flex items-center gap-1.5 bg-[#FAF8F5] border border-[#EFE3D7] rounded-lg px-2.5 py-1">
                <ReceiptLongOutlinedIcon
                  sx={{ fontSize: "15px", color: "#0E7C84" }}
                />
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="bg-transparent text-[12px] font-semibold text-[#2B2D33] focus:outline-none max-w-[230px]"
                >
                  <option value="">
                    {isVi
                      ? "Đính kèm đơn hàng (tùy chọn)"
                      : "Attach an order (optional)"}
                  </option>
                  {orders.map((ord) => (
                    <option key={ord.id} value={String(ord.id)}>
                      #{ord.code} — {getOrderStatusLabel(ord.status, isVi)} ($
                      {ord.total})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {imagePreview && (
              <div className="relative inline-flex items-center gap-2 p-1 pr-2 rounded-lg bg-[#FFF3EB] border border-[#FADAC1]">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-8 h-8 rounded object-cover"
                />
                <span className="text-[11.5px] font-semibold text-[#9A3412] max-w-[140px] truncate">
                  {imageFile?.name}
                </span>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-[#9A3412] hover:text-red-600 cursor-pointer"
                >
                  <CloseIcon sx={{ fontSize: "15px" }} />
                </button>
              </div>
            )}
          </div>

          {/* Input Row */}
          <div className="flex items-center gap-2">
            <label
              title={isVi ? "Đính kèm ảnh (tối đa 5MB)" : "Attach image (max 5MB)"}
              className="w-10 h-10 rounded-xl bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-zinc-200 hover:border-[#EA6A1F] flex items-center justify-center text-[#596780] hover:text-[#EA6A1F] transition-colors cursor-pointer shrink-0"
            >
              <ImageOutlinedIcon sx={{ fontSize: "20px" }} />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={handleSelectImage}
              />
            </label>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isVi
                  ? "Nhập tin nhắn cần hỗ trợ..."
                  : "Type your message to support..."
              }
              className="flex-1 h-[42px] px-3.5 text-[13.5px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F] focus:bg-white"
            />

            <button
              type="submit"
              disabled={(!input.trim() && !imageFile) || sending}
              className="h-[42px] px-4 sm:px-5 rounded-xl bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {sending ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <SendOutlinedIcon sx={{ fontSize: "18px" }} />
              )}
              <span className="hidden sm:inline">
                {isVi ? "Gửi" : "Send"}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Image Lightbox */}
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
              alt="Full preview"
              className="max-h-[80vh] max-w-full object-contain"
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
