"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Badge, IconButton, Popover, Skeleton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import { useRouter } from "next/navigation";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { NotificationItem } from "@/types/notification";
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
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMarkingAll, setIsMarkingAll] = useState<boolean>(false);

  const open = Boolean(anchorEl);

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
    window.addEventListener("notifications:refresh", handleRefresh);
    return () => {
      window.removeEventListener("notifications:refresh", handleRefresh);
    };
  }, [fetchList]);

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

    if (item.link) {
      const normalizedLink = item.link.startsWith(`/${lang}/`) ||
        item.link === `/${lang}` ||
        item.link.startsWith("http")
        ? item.link
        : `/${lang}${item.link.startsWith("/") ? "" : "/"}${item.link}`;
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
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                    !item.is_read ? "bg-[#EA6A1F]" : "bg-transparent"
                  }`}
                />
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
