"use client";

import React, { useEffect, useRef, useState } from "react";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import { CircularProgress } from "@mui/material";
import dayjs from "dayjs";
import { OrderChatMessage } from "@/types/payment";
import {
  getOrderMessages,
  sendOrderMessage,
} from "@/services/api/payment";
import Notify from "../Notify";

interface OrderChatBoxProps {
  orderId: number | string;
  orderCode?: string;
  isVi: boolean;
  currentRole: "user" | "admin";
  compact?: boolean;
}

export default function OrderChatBox({
  orderId,
  orderCode,
  isVi,
  currentRole,
  compact = false,
}: OrderChatBoxProps) {
  const [messages, setMessages] = useState<OrderChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOrderMessages(orderId, { limit: 50, offset: 0 })
      .then((res) => {
        if (!cancelled) setMessages(res?.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  useEffect(() => {
    const handleIncomingChat = (event: Event) => {
      const customEvent = event as CustomEvent<OrderChatMessage>;
      const msg = customEvent.detail;
      if (!msg || String(msg.order_id) !== String(orderId)) return;
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
      );
    };

    window.addEventListener("chat:message", handleIncomingChat);
    return () => {
      window.removeEventListener("chat:message", handleIncomingChat);
    };
  }, [orderId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    if (text.length > 1000) {
      Notify({
        message: isVi
          ? "Tin nhắn tối đa 1000 ký tự"
          : "Message cannot exceed 1000 characters",
        type: "warning",
      });
      return;
    }

    setSending(true);
    try {
      const sent = await sendOrderMessage(orderId, text);
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent],
      );
      setInput("");
    } catch (error: unknown) {
      const apiMsg = (error as { response?: { data?: { message?: string } } })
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

  return (
    <div
      className={`no-print bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] overflow-hidden flex flex-col ${
        compact ? "" : "mt-6 shadow-sm"
      }`}
    >
      {/* Header */}
      <div className="px-5 py-3.5 bg-[#FAF8F5] border-b border-[#F3EAE2] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ChatBubbleOutlineOutlinedIcon
            sx={{ fontSize: "20px", color: "#EA6A1F" }}
          />
          <div>
            <p className="text-[15px] font-bold text-[#2B2D33]">
              {isVi ? "Chat hỗ trợ đơn hàng" : "Order Support Chat"}
              {orderCode ? ` #${orderCode}` : ""}
            </p>
            <p className="text-[11px] text-[#6B7280]">
              {currentRole === "admin"
                ? isVi
                  ? "Trao đổi trực tiếp với khách thuê xe"
                  : "Chat directly with the customer"
                : isVi
                  ? "Trao đổi trực tiếp với đội ngũ RentGo"
                  : "Chat directly with RentGo support"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div
        className={`p-4 overflow-y-auto space-y-3 bg-[#FCFAF7] ${
          compact ? "h-[320px]" : "h-[300px]"
        }`}
      >
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <CircularProgress size={24} sx={{ color: "#EA6A1F" }} />
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center text-[13px] text-[#9CA3AF] px-4">
            {isVi
              ? "Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!"
              : "No messages yet. Start the conversation!"}
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_role === currentRole;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <span className="text-[11px] text-[#9CA3AF] mb-1 px-1">
                  {msg.sender_name ||
                    (msg.sender_role === "admin" ? "RentGo Admin" : "Customer")}{" "}
                  &bull; {dayjs(msg.created_at).format("HH:mm DD/MM")}
                </span>
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed whitespace-pre-wrap break-words ${
                    isMine
                      ? "bg-[#EA6A1F] text-white rounded-br-sm"
                      : "bg-white text-[#2B2D33] border border-[#F3EAE2] rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-white border-t border-[#F3EAE2] flex items-center gap-2"
      >
        <input
          type="text"
          maxLength={1000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isVi ? "Nhập tin nhắn..." : "Type a message..."
          }
          className="flex-1 h-[40px] px-3.5 text-[13.5px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="h-[40px] px-4 inline-flex items-center gap-1.5 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-50 text-white text-[13px] font-semibold transition-colors cursor-pointer shrink-0"
        >
          {sending ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <SendOutlinedIcon sx={{ fontSize: "17px" }} />
          )}
          <span className="hidden sm:inline">
            {isVi ? "Gửi" : "Send"}
          </span>
        </button>
      </form>
    </div>
  );
}
