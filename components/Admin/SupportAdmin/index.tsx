"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { CircularProgress, Dialog } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import CloseIcon from "@mui/icons-material/Close";
import MarkChatUnreadOutlinedIcon from "@mui/icons-material/MarkChatUnreadOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import DefaultAvatar from "../../../public/images/avatar-default.png";
import {
  SupportConversation,
  SupportMessage,
  SupportSsePayload,
  getAdminSupportConversations,
  getAdminSupportMessages,
  markAdminSupportRead,
  sendAdminSupportMessage,
} from "@/services/api/supportService";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default function SupportAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [totalUnread, setTotalUnread] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loadingList, setLoadingList] = useState(true);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [sending, setSending] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedConversation =
    conversations.find((c) => c.id === selectedId) ?? null;

  const loadConversations = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingList(true);
      try {
        const res = await getAdminSupportConversations({
          page: 1,
          limit: 40,
          search: searchQuery,
          unread_only: unreadOnly,
        });
        setConversations(res?.items ?? []);
        setTotalUnread(res?.total_unread_conversations ?? 0);
      } catch {
        if (!silent) {
          Notify({
            message: isVi
              ? "Không thể tải danh sách hội thoại hỗ trợ"
              : "Failed to load support conversations",
            type: "error",
          });
        }
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [searchQuery, unreadOnly, isVi],
  );

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadConversations(false);
  }, [isLoadingUser, isAdmin, loadConversations]);

  const markConversationRead = useCallback((convId: number) => {
    markAdminSupportRead(convId)
      .then(() => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId ? { ...c, unread_by_admin: 0 } : c,
          ),
        );
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("support:admin-unread"));
        }
      })
      .catch(() => {
        // Ignore silent read error
      });
  }, []);

  const handleSelectConversation = async (conv: SupportConversation) => {
    setSelectedId(conv.id);
    setLoadingMessages(true);
    try {
      const res = await getAdminSupportMessages(conv.id, {
        limit: 80,
        offset: 0,
      });
      setMessages(res?.items ?? []);
      if (conv.unread_by_admin > 0) {
        markConversationRead(conv.id);
        setTotalUnread((prev) => Math.max(0, prev - 1));
      }
    } catch {
      Notify({
        message: isVi
          ? "Không thể tải tin nhắn hội thoại"
          : "Failed to load conversation messages",
        type: "error",
      });
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Realtime SSE listener
  useEffect(() => {
    const handleIncoming = (event: Event) => {
      const payload = (event as CustomEvent<SupportSsePayload>).detail;
      const incoming = payload?.message;
      if (!incoming) return;

      const convId = payload.conversation_id;
      const isCurrentlyOpen = selectedId === convId;

      setConversations((prev) => {
        const existing = prev.find((c) => c.id === convId);
        if (!existing) {
          // Reload list if a brand new customer started chatting
          loadConversations(true);
          return prev;
        }
        const updatedConv: SupportConversation = {
          ...existing,
          last_message:
            incoming.content ||
            (incoming.attachment_url
              ? isVi
                ? "[Hình ảnh]"
                : "[Image]"
              : existing.last_message),
          last_message_at: incoming.created_at,
          unread_by_admin: isCurrentlyOpen
            ? 0
            : (payload.unread_by_admin ?? existing.unread_by_admin + 1),
        };
        return [updatedConv, ...prev.filter((c) => c.id !== convId)];
      });

      if (isCurrentlyOpen) {
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
        );
        if (incoming.sender_role === "user") {
          markConversationRead(convId);
        }
      }
    };

    window.addEventListener("support:message", handleIncoming);
    return () => {
      window.removeEventListener("support:message", handleIncoming);
    };
  }, [selectedId, isVi, loadConversations, markConversationRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedId]);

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

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || (!input.trim() && !imageFile) || sending) return;

    setSending(true);
    try {
      const sent = await sendAdminSupportMessage(selectedId, {
        content: input.trim() || undefined,
        file: imageFile,
      });
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent],
      );
      setConversations((prev) => {
        const current = prev.find((c) => c.id === selectedId);
        if (!current) return prev;
        const updated: SupportConversation = {
          ...current,
          last_message:
            sent.content || (sent.attachment_url ? "[Hình ảnh]" : ""),
          last_message_at: sent.created_at,
          unread_by_admin: 0,
        };
        return [updated, ...prev.filter((c) => c.id !== selectedId)];
      });
      setInput("");
      setImageFile(null);
      setImagePreview("");
    } catch (err) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      Notify({
        message:
          apiMsg ||
          (isVi ? "Không thể gửi phản hồi" : "Failed to send reply"),
        type: "error",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <AdminShell lang={lang} active="support">
      <div className="bg-white rounded-[20px] border border-[#F3E5D8] shadow-sm overflow-hidden flex flex-col h-[78vh] min-h-[560px]">
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-[#F3EAE2] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center">
              <SupportAgentOutlinedIcon sx={{ fontSize: "20px" }} />
            </div>
            <div>
              <h1 className="text-[18px] font-extrabold text-[#1E2430]">
                {isVi ? "Hộp thư hỗ trợ khách hàng" : "Customer Support Inbox"}
              </h1>
              <p className="text-[12px] text-[#6B7280]">
                {isVi
                  ? `${totalUnread} hội thoại chưa đọc`
                  : `${totalUnread} unread conversation(s)`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUnreadOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border transition-colors cursor-pointer ${
              unreadOnly
                ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F]"
            }`}
          >
            <MarkChatUnreadOutlinedIcon sx={{ fontSize: "16px" }} />
            <span>{isVi ? "Chỉ hiện chưa đọc" : "Unread Only"}</span>
          </button>
        </div>

        {/* 2-Column Inbox */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left Column: Conversations List */}
          <div
            className={`md:col-span-4 lg:col-span-4 border-r border-[#F3EAE2] flex flex-col min-h-0 ${
              selectedId ? "hidden md:flex" : "flex"
            }`}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchQuery(searchInput);
              }}
              className="p-3 border-b border-zinc-100"
            >
              <div className="relative">
                <SearchIcon
                  sx={{
                    fontSize: "18px",
                    color: "#9CA3AF",
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    if (!e.target.value.trim()) setSearchQuery("");
                  }}
                  placeholder={
                    isVi
                      ? "Tìm tên, email, SĐT khách..."
                      : "Search name, email, phone..."
                  }
                  className="w-full h-[36px] pl-9 pr-3 text-[12.5px] bg-[#FAF8F5] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>
            </form>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
              {loadingList ? (
                <div className="p-6 flex justify-center">
                  <CircularProgress size={22} sx={{ color: "#EA6A1F" }} />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-8 text-center text-[13px] text-[#6B7280]">
                  {isVi
                    ? "Không có cuộc hội thoại nào"
                    : "No conversations found"}
                </div>
              ) : (
                conversations.map((conv) => {
                  const isActive = conv.id === selectedId;
                  const hasUnread = (conv.unread_by_admin ?? 0) > 0;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConversation(conv)}
                      className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#FFF3EB]"
                          : hasUnread
                            ? "bg-[#FFF9F4] hover:bg-[#FFF3EB]/60"
                            : "hover:bg-[#FAF8F5]"
                      }`}
                    >
                      <img
                        src={conv.user?.avatar_url || DefaultAvatar.src}
                        alt={conv.user?.full_name || "User"}
                        className="w-10 h-10 rounded-full object-cover border border-[#F3E5D8] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-[13.5px] truncate ${
                              hasUnread
                                ? "font-extrabold text-[#1E2430]"
                                : "font-bold text-[#2B2D33]"
                            }`}
                          >
                            {conv.user?.full_name || `User #${conv.user_id}`}
                          </p>
                          {conv.last_message_at && (
                            <span className="text-[10.5px] text-[#6B7280] shrink-0">
                              {dayjs(conv.last_message_at).format("HH:mm")}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p
                            className={`text-[12px] truncate ${
                              hasUnread
                                ? "font-semibold text-[#2B2D33]"
                                : "text-[#6B7280]"
                            }`}
                          >
                            {conv.last_message ||
                              (isVi ? "Chưa có tin nhắn" : "No messages")}
                          </p>
                          {hasUnread && (
                            <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-[#EA6A1F] text-white text-[10.5px] font-extrabold shrink-0">
                              {conv.unread_by_admin}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Active Chat Thread */}
          <div
            className={`md:col-span-8 lg:col-span-8 flex flex-col min-h-0 bg-[#FAF8F5] ${
              selectedId ? "flex" : "hidden md:flex"
            }`}
          >
            {!selectedConversation ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#6B7280]">
                <SupportAgentOutlinedIcon
                  sx={{ fontSize: "44px", color: "#D1D5DB", mb: 1 }}
                />
                <p className="text-[14.5px] font-bold text-[#2B2D33]">
                  {isVi
                    ? "Chọn một cuộc hội thoại để bắt đầu phản hồi"
                    : "Select a conversation to start replying"}
                </p>
              </div>
            ) : (
              <>
                {/* Thread Header */}
                <div className="px-4 py-3 bg-white border-b border-[#F3EAE2] flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="md:hidden p-1.5 rounded-lg hover:bg-zinc-100 text-[#596780] cursor-pointer"
                  >
                    <ArrowBackIosNewIcon sx={{ fontSize: "16px" }} />
                  </button>
                  <img
                    src={
                      selectedConversation.user?.avatar_url || DefaultAvatar.src
                    }
                    alt={selectedConversation.user?.full_name || "Customer"}
                    className="w-9 h-9 rounded-full object-cover border border-[#F3E5D8]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-[#1E2430] truncate">
                      {selectedConversation.user?.full_name ||
                        `User #${selectedConversation.user_id}`}
                    </p>
                    <p className="text-[11.5px] text-[#6B7280] truncate">
                      {[
                        selectedConversation.user?.email,
                        selectedConversation.user?.phone,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                  {loadingMessages ? (
                    <div className="h-full flex items-center justify-center">
                      <CircularProgress size={22} sx={{ color: "#EA6A1F" }} />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[13px] text-[#6B7280]">
                      {isVi ? "Chưa có tin nhắn nào" : "No messages yet"}
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.sender_role === "admin";
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isMine ? "items-end" : "items-start"
                          }`}
                        >
                          <p className="text-[10.5px] text-[#6B7280] mb-1 px-1">
                            {isMine
                              ? isVi
                                ? "Bạn (Admin)"
                                : "You (Admin)"
                              : msg.sender_name || "Customer"}{" "}
                            • {dayjs(msg.created_at).format("HH:mm DD/MM")}
                          </p>
                          <div
                            className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed space-y-2 shadow-xs ${
                              isMine
                                ? "bg-[#1E2430] text-white rounded-br-sm"
                                : "bg-white text-[#1E2430] border border-[#F3EAE2] rounded-bl-sm"
                            }`}
                          >
                            {msg.order_id && (
                              <Link
                                href={`/${lang}/orders/${msg.order_id}`}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                  isMine
                                    ? "bg-white/15 text-white hover:bg-white/25"
                                    : "bg-[#E8F7F8] text-[#0E7C84] hover:bg-[#139BA4] hover:text-white"
                                }`}
                              >
                                <ReceiptLongOutlinedIcon
                                  sx={{ fontSize: "13px" }}
                                />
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
                                className="block rounded-xl overflow-hidden cursor-pointer"
                              >
                                <img
                                  src={msg.attachment_url}
                                  alt="Attachment"
                                  className="max-h-[200px] max-w-full object-cover"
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
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Reply Composer */}
                <form
                  onSubmit={handleSendReply}
                  className="p-3 bg-white border-t border-[#F3EAE2] space-y-2 shrink-0"
                >
                  {imagePreview && (
                    <div className="inline-flex items-center gap-2 p-1 pr-2 rounded-lg bg-[#FFF3EB] border border-[#FADAC1]">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-8 h-8 rounded object-cover"
                      />
                      <span className="text-[11.5px] font-semibold text-[#9A3412] max-w-[160px] truncate">
                        {imageFile?.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview("");
                        }}
                        className="text-[#9A3412] hover:text-red-600 cursor-pointer"
                      >
                        <CloseIcon sx={{ fontSize: "15px" }} />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <label className="w-10 h-10 rounded-xl bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-zinc-200 hover:border-[#EA6A1F] flex items-center justify-center text-[#596780] hover:text-[#EA6A1F] cursor-pointer shrink-0">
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
                          ? "Nhập phản hồi cho khách hàng..."
                          : "Type reply to customer..."
                      }
                      className="flex-1 h-[40px] px-3.5 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F] focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={(!input.trim() && !imageFile) || sending}
                      className="h-[40px] px-4 rounded-xl bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-50 text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {sending ? (
                        <CircularProgress size={15} color="inherit" />
                      ) : (
                        <SendOutlinedIcon sx={{ fontSize: "17px" }} />
                      )}
                      <span>{isVi ? "Gửi" : "Send"}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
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
    </AdminShell>
  );
}
