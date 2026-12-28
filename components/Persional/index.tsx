"use client";

import React, { useEffect, useState } from "react";
import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import Avatar from "../Avatar";
import NotificationBell from "../NotificationBell";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import SwitchLanguage from "../SwitchLanguage";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { User } from "@/types/auth";
import {
  SupportSsePayload,
  getMySupportConversation,
} from "@/services/api/supportService";

const Persional = ({
  dictionary,
  lang,
  user,
}: {
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["header"];
  user?: User;
}) => {
  const { favoriteCarIds } = useSelector((state: RootState) => state.product);
  const [supportUnread, setSupportUnread] = useState(0);
  const isVi = lang === "vi";

  useEffect(() => {
    if (!user || user.role === "admin") {
      setSupportUnread(0);
      return;
    }

    let cancelled = false;
    getMySupportConversation({ limit: 1, offset: 0 })
      .then((res) => {
        if (!cancelled) {
          setSupportUnread(res?.conversation?.unread_by_user ?? 0);
        }
      })
      .catch(() => {
        // Ignore silent badge error
      });

    const handleSupportMessage = (event: Event) => {
      const payload = (event as CustomEvent<SupportSsePayload>).detail;
      if (typeof payload?.unread_by_user === "number") {
        setSupportUnread(payload.unread_by_user);
      }
    };

    const handleSupportUnread = (event: Event) => {
      const detail = (event as CustomEvent<{ unread_by_user?: number }>).detail;
      if (typeof detail?.unread_by_user === "number") {
        setSupportUnread(detail.unread_by_user);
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

  return (
    <div>
      {user ? (
        <div className="flex justify-end items-center gap-2.5 sm:gap-3.5">
          {/* Emergency SOS 24/7 Pill (desktop) */}
          <Link
            href={`/${lang}/sos`}
            title={isVi ? "Cứu hộ SOS 24/7" : "Emergency SOS 24/7"}
            className="hidden ml:inline-flex items-center gap-1.5 h-[40px] px-3 rounded-full bg-[#FEF2F2] hover:bg-[#DC2626] text-[#B91C1C] hover:text-white border border-[#FECACA] text-[12.5px] font-extrabold transition-colors"
          >
            <ReportProblemOutlinedIcon sx={{ fontSize: "17px" }} />
            <span>SOS 24/7</span>
          </Link>

          {/* Support Chat Icon with Unread Badge */}
          <IconButton
            component={Link}
            href={
              user.role === "admin"
                ? `/${lang}/admin/support`
                : `/${lang}/messages`
            }
            sx={{
              color: "#596780",
              width: "44px",
              height: "44px",
              border: "1px solid var(--color-border-accent)",
            }}
            aria-label="support messages"
            title={isVi ? "Tin nhắn hỗ trợ" : "Support Chat"}
          >
            <Badge badgeContent={supportUnread} color="error" max={99}>
              <ChatBubbleOutlineOutlinedIcon
                sx={{
                  color: supportUnread > 0 ? "#EA6A1F" : "#596780",
                  fontSize: "21px",
                }}
              />
            </Badge>
          </IconButton>

          <IconButton
            component={Link}
            href={`/${lang}/favorites`}
            sx={{
              color: "#596780",
              width: "44px",
              height: "44px",
              border: "1px solid var(--color-border-accent)",
            }}
            aria-label="favorite"
            title={dictionary.favoriteCars}
          >
            <Badge
              badgeContent={favoriteCarIds.length}
              color="error"
              max={99}
            >
              <FavoriteIcon
                sx={{
                  color: favoriteCarIds.length > 0 ? "#EF4444" : "#596780",
                }}
              />
            </Badge>
          </IconButton>

          <NotificationBell dictionary={dictionary} lang={lang} />

          <div>
            <SwitchLanguage lang={lang} />
          </div>
          <div>
            <Avatar user={user} dictionary={dictionary} lang={lang} />
          </div>
        </div>
      ) : (
        <div className="flex justify-end items-center gap-3">
          <div>
            <SwitchLanguage lang={lang} />
          </div>
          <Link
            href={`/${lang}/login`}
            className="inline-flex items-center justify-center h-[var(--btn-height)] px-4 text-[length:var(--font-size-btn)] text-[#FFFFFF] font-semibold bg-[var(--color-primary)] rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            {dictionary.signIn}
          </Link>
        </div>
      )}
    </div>
  );
};

export default Persional;
