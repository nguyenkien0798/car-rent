"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Badge, IconButton, Popover, Skeleton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import AlarmOutlinedIcon from "@mui/icons-material/AlarmOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import EventRepeatOutlinedIcon from "@mui/icons-material/EventRepeatOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { NotificationItem } from "@/types/notification";
import { API_BASE_URL } from "@/services/config";
import { getMe } from "@/services/api/authService";
import { getCurrentUserSuccess } from "@/redux/slice/auth";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/api/notificationService";

export default function NotificationBell({
  dictionary,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["header"];
  lang: Locale;
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMarkingAll, setIsMarkingAll] = useState<boolean>(false);
  const [streamVersion, setStreamVersion] = useState<number>(0);

  const open = Boolean(anchorEl);

  const buildLocalizedLink = useCallback(
    (rawLink?: string | null): string | null => {
      if (!rawLink) return null;
      if (
        rawLink.startsWith(`/${lang}/`) ||
        rawLink === `/${lang}` ||
        rawLink.startsWith("http")
      ) {
        return rawLink;
      }
      return `/${lang}${rawLink.startsWith("/") ? "" : "/"}${rawLink}`;
    },
    [lang],
  );

  const fetchList = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true);
    try {
      const res = await getNotifications({ page: 1, limit: 15 });
      setItems(res?.items ?? []);
      setUnreadCount(res?.unread_count ?? 0);
    } catch {
      // Ignore silent background notification errors
    } finally {
      if (showLoader) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchList(false);

    const handleRefresh = () => {
      fetchList(false);
    };
    const handleTokenRefreshed = () => {
      setStreamVersion((v) => v + 1);
    };

    window.addEventListener("notifications:refresh", handleRefresh);
    window.addEventListener("auth:token-refreshed", handleTokenRefreshed);
    return () => {
      window.removeEventListener("notifications:refresh", handleRefresh);
      window.removeEventListener("auth:token-refreshed", handleTokenRefreshed);
    };
  }, [fetchList]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }
    const token = getCookie("access_token");
    if (!token || typeof token !== "string") return;

    const streamUrl = `${API_BASE_URL}/v1/notifications/stream?token=${encodeURIComponent(token)}`;
    const eventSource = new EventSource(streamUrl);

    const handleIncoming = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data) as {
          notification?: NotificationItem;
          unread_count?: number;
        };
        const incoming = payload?.notification;

        if (typeof payload?.unread_count === "number") {
          setUnreadCount(payload.unread_count);
        } else if (incoming) {
          setUnreadCount((prev) => prev + 1);
        }

        if (incoming) {
          setItems((prev) => [
            incoming,
            ...prev.filter((n) => n.id !== incoming.id),
          ]);

          const targetLink = buildLocalizedLink(incoming.link);
          toast.info(
            <div className="cursor-pointer">
              <p className="font-bold text-[13px]">{incoming.title}</p>
              {incoming.message && (
                <p className="text-[12px] opacity-90 line-clamp-2">
                  {incoming.message}
                </p>
              )}
            </div>,
            {
              onClick: () => {
                if (targetLink) router.push(targetLink);
              },
            },
          );

          if (
            incoming.type === "kyc_approved" ||
            incoming.type === "kyc_rejected" ||
            incoming.type === "loyalty_earned"
          ) {
            getMe()
              .then((me) => {
                if (me) dispatch(getCurrentUserSuccess(me));
              })
              .catch(() => {
                // Ignore silent refresh failure
              });
          }

          if (
            incoming.type === "order_status_updated" ||
            incoming.type === "payment_succeeded" ||
            incoming.type === "order_extended"
          ) {
            window.dispatchEvent(new Event("order:refresh"));
          }
        }
      } catch {
        // Ignore malformed SSE event payload
      }
    };

    const handleChatMessage = (event: MessageEvent) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg) {
          window.dispatchEvent(
            new CustomEvent("chat:message", { detail: msg }),
          );
        }
      } catch {
        // Ignore malformed SSE chat payload
      }
    };

    const handleSosAlert = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data) {
          window.dispatchEvent(new CustomEvent("sos:alert", { detail: data }));
          const sosUrl = `/${lang}/admin/sos`;
          toast.error(
            <div className="cursor-pointer">
              <p className="font-extrabold text-[13px]">
                {lang === "vi"
                  ? "🚨 CẢNH BÁO CỨU HỘ SOS MỚI!"
                  : "🚨 NEW EMERGENCY SOS ALERT!"}
              </p>
              <p className="text-[12px] opacity-95 mt-0.5">
                {data.order_code ? `#${data.order_code} • ` : ""}
                {data.customer_name || data.car_name || ""} —{" "}
                <span className="underline font-bold">
                  {lang === "vi" ? "Xem ngay" : "View now"}
                </span>
              </p>
            </div>,
            {
              autoClose: 10000,
              onClick: () => router.push(sosUrl),
            },
          );
        }
      } catch {
        // Ignore malformed SSE SOS payload
      }
    };

    const handleSosUpdated = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data) {
          window.dispatchEvent(new CustomEvent("sos:updated", { detail: data }));
        }
      } catch {
        // Ignore malformed SSE SOS update payload
      }
    };

    const handleSupportMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data) {
          window.dispatchEvent(
            new CustomEvent("support:message", { detail: data }),
          );
        }
      } catch {
        // Ignore malformed SSE support message payload
      }
    };

    eventSource.addEventListener("notification", handleIncoming);
    eventSource.addEventListener("chat_message", handleChatMessage);
    eventSource.addEventListener("sos_alert", handleSosAlert);
    eventSource.addEventListener("sos_updated", handleSosUpdated);
    eventSource.addEventListener("support:message", handleSupportMessage);

    return () => {
      eventSource.removeEventListener("notification", handleIncoming);
      eventSource.removeEventListener("chat_message", handleChatMessage);
      eventSource.removeEventListener("sos_alert", handleSosAlert);
      eventSource.removeEventListener("sos_updated", handleSosUpdated);
      eventSource.removeEventListener("support:message", handleSupportMessage);
      eventSource.close();
    };
  }, [streamVersion, buildLocalizedLink, router, dispatch, lang]);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    fetchList(items.length === 0);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClickItem = async (item: NotificationItem) => {
    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await markNotificationRead(item.id);
      } catch {
        // Re-sync silently next open
      }
    }

    handleClose();

    const normalizedLink = buildLocalizedLink(item.link);
    if (normalizedLink) {
      router.push(normalizedLink);
    }
  };

  const handleMarkAllRead = async () => {
    if (isMarkingAll || unreadCount === 0) return;
    setIsMarkingAll(true);
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore error
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: "#596780",
          width: "44px",
          height: "44px",
          border: "1px solid var(--color-border-accent)",
        }}
        aria-label="notifications"
        title={dictionary.notifications}
      >
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsIcon
            sx={{ color: unreadCount > 0 ? "#EA6A1F" : "#596780" }}
          />
        </Badge>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: {
            mt: 1.5,
            width: { xs: "320px", sm: "380px" },
            maxHeight: "460px",
            borderRadius: "16px",
            boxShadow: "0 14px 40px -12px rgba(43,45,51,0.18)",
            border: "1px solid #F3E5D8",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between bg-[#FAF8F5]">
          <p className="text-[15px] font-bold text-[#2B2D33]">
            {dictionary.notifications}
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-0.5 text-[11px] font-bold text-white bg-[#EA6A1F] rounded-full">
                {unreadCount}
              </span>
            )}
          </p>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={isMarkingAll}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#139BA4] hover:text-[#0E7F87] disabled:opacity-50 cursor-pointer"
            >
              <DoneAllIcon sx={{ fontSize: "15px" }} />
              <span>{dictionary.markAllRead}</span>
            </button>
          )}
        </div>

        {/* List */}
        <div className="overflow-y-auto divide-y divide-zinc-100">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="space-y-1.5">
                  <Skeleton variant="text" width="60%" height={20} />
                  <Skeleton variant="text" width="90%" height={16} />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-10 px-4 text-center text-[13px] text-[#9CA3AF]">
              {dictionary.noNotifications}
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleClickItem(item)}
                className={`w-full text-left px-4 py-3.5 transition-colors hover:bg-[#FAF8F5] cursor-pointer flex items-start gap-3 ${
                  !item.is_read ? "bg-[#FFF7F0]/70" : "bg-white"
                }`}
              >
                <span className="mt-0.5 shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-[#FAF8F5] border border-[#F3EAE2]">
                  {item.type === "sos_alert" || item.type === "sos_updated" ? (
                    <ReportProblemOutlinedIcon
                      sx={{ fontSize: "16px", color: "#DC2626" }}
                    />
                  ) : item.type === "rental_reminder" ? (
                    <AlarmOutlinedIcon sx={{ fontSize: "16px", color: "#EA6A1F" }} />
                  ) : item.type === "loyalty_earned" ? (
                    <WorkspacePremiumOutlinedIcon sx={{ fontSize: "16px", color: "#D97706" }} />
                  ) : item.type === "order_extended" ? (
                    <EventRepeatOutlinedIcon sx={{ fontSize: "16px", color: "#139BA4" }} />
                  ) : item.type === "new_message" ? (
                    <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: "16px", color: "#EA6A1F" }} />
                  ) : item.type === "kyc_approved" || item.type === "kyc_rejected" ? (
                    <VerifiedUserOutlinedIcon sx={{ fontSize: "16px", color: "#139BA4" }} />
                  ) : (
                    <ReceiptLongOutlinedIcon
                      sx={{
                        fontSize: "16px",
                        color: !item.is_read ? "#EA6A1F" : "#9CA3AF",
                      }}
                    />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[13px] leading-snug ${
                      !item.is_read
                        ? "font-bold text-[#2B2D33]"
                        : "font-semibold text-[#4B5563]"
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B7280] leading-relaxed line-clamp-2">
                    {item.message}
                  </p>
                  {item.created_at && (
                    <p className="mt-1 text-[11px] text-[#9CA3AF]">
                      {item.created_at}
                    </p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </Popover>
    </>
  );
}
