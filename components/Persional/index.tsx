"use client";

import React from "react";

import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import FavoriteIcon from "@mui/icons-material/Favorite";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SettingsIcon from "@mui/icons-material/Settings";
import Avatar from "../Avatar";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import SwitchLanguage from "../SwitchLanguage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { User } from "@/types/auth";

const Persional = ({
  dictionary,
  lang,
  user,
}: {
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["header"];
  user?: User;
}) => {
  const router = useRouter();
  const { favoriteCarIds } = useSelector((state: RootState) => state.product);

  return (
    <div>
      {user ? (
        <div className="flex justify-end items-center gap-3 sm:gap-4">
          <IconButton
            onClick={() => router.push(`/${lang}/favorites`)}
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
          <div className="ml:flex justify-end xs:hidden gap-4">
            <IconButton
              sx={{
                color: "#596780",
                width: "44px",
                height: "44px",
                border: "1px solid var(--color-border-accent)",
              }}
              aria-label="notifications"
            >
              <NotificationsIcon />
            </IconButton>
            <IconButton
              sx={{
                color: "#596780",
                width: "44px",
                height: "44px",
                border: "1px solid var(--color-border-accent)",
              }}
              aria-label="settings"
            >
              <SettingsIcon />
            </IconButton>
          </div>
          <div>
            <SwitchLanguage lang={lang} />
          </div>
          <div>
            <Avatar user={user} dictionary={dictionary} lang={lang}/>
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
