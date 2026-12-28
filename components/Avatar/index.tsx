"use client";

import React from "react";
import DefaultAvatar from "../../public/images/avatar-default.png";
import { Popover, Typography } from "@mui/material";
import ListAltIcon from "@mui/icons-material/ListAlt";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { User } from "@/types/auth";
import { getDictionary } from "@/get-dictionary";
import { useDispatch } from "react-redux";
import { logout } from "@/redux/slice/auth";
import { clearFavoriteCarIds } from "@/redux/slice/product";
import { usePathname, useRouter } from "next/navigation";
import { Locale } from "@/i18n-config";

const PROTECTED_SEGMENTS = [
  "admin",
  "payment",
  "orders",
  "favorites",
  "profile",
  "messages",
  "sos",
];

const Avatar = ({
  user,
  dictionary,
  lang,
}: {
  user?: User;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["header"];
  lang: Locale;
}) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const handlePopoverOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  const handleLogoutUser = () => {
    dispatch(logout());
    dispatch(clearFavoriteCarIds());
    const firstSegment = pathname.split("/")[2];
    if (PROTECTED_SEGMENTS.includes(firstSegment)) {
      router.push(`/${lang}/`);
    }
  };

  const isAdmin = user?.role?.toLowerCase() === "admin";

  const redirectAdminPage = () => {
    router.push(`/${lang}/admin`);
  };

  const redirectFavoritesPage = () => {
    router.push(`/${lang}/favorites`);
  };

  const redirectOrdersPage = () => {
    router.push(`/${lang}/orders`);
  };

  return (
    <div className="cursor-pointer">
      <img
        className="w-[44px] h-[44px] rounded-full object-cover border border-[#F3E5D8]"
        src={user?.avatar_url || DefaultAvatar.src}
        alt="Avatar"
        onClick={handlePopoverOpen}
      />

      <Popover
        id="mouse-over-popover"
        sx={{ mt: 2 }}
        open={open}
        anchorEl={anchorEl}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        onClose={handlePopoverClose}
        disableRestoreFocus
      >
        <div className="py-[16px]">
          <p
            onClick={() => {
              router.push(`/${lang}/profile`);
              handlePopoverClose();
            }}
            className="flex items-center px-[16px] pb-[12px] cursor-pointer"
          >
            <AccountCircleIcon />
            <Typography className="px-[16px]">
              {user?.full_name || dictionary.profile}
            </Typography>
          </p>
          {isAdmin && (
            <p
              onClick={() => {
                redirectAdminPage();
                handlePopoverClose();
              }}
              className="flex items-center px-[16px] pb-[12px] cursor-pointer text-[#EA6A1F]"
            >
              <AdminPanelSettingsOutlinedIcon />
              <Typography className="px-[16px] font-semibold">
                {lang === "vi" ? "Quản trị (Admin)" : "Admin Panel"}
              </Typography>
            </p>
          )}
          <p
            onClick={() => {
              redirectFavoritesPage();
              handlePopoverClose();
            }}
            className="flex items-center px-[16px] pb-[12px] cursor-pointer"
          >
            <FavoriteBorderIcon />
            <Typography className="px-[16px]">
              {dictionary.favoriteCars}
            </Typography>
          </p>
          <p
            onClick={() => {
              redirectOrdersPage();
              handlePopoverClose();
            }}
            className="flex items-center px-[16px] pb-[12px] cursor-pointer"
          >
            <ListAltIcon />
            <Typography className="px-[16px]">{dictionary.myOrder}</Typography>
          </p>
          <p
            onClick={() => {
              router.push(
                isAdmin ? `/${lang}/admin/support` : `/${lang}/messages`,
              );
              handlePopoverClose();
            }}
            className="flex items-center px-[16px] pb-[12px] cursor-pointer"
          >
            <ChatBubbleOutlineOutlinedIcon />
            <Typography className="px-[16px]">
              {lang === "vi" ? "Tin nhắn hỗ trợ" : "Support Chat"}
            </Typography>
          </p>
          <p
            onClick={() => {
              router.push(`/${lang}/sos`);
              handlePopoverClose();
            }}
            className="flex items-center px-[16px] pb-[12px] cursor-pointer text-[#DC2626]"
          >
            <ReportProblemOutlinedIcon />
            <Typography className="px-[16px] font-semibold">
              {lang === "vi" ? "Cứu hộ SOS 24/7" : "Emergency SOS 24/7"}
            </Typography>
          </p>
          <p
            className="flex items-center px-[16px] cursor-pointer"
            onClick={() => {
              handleLogoutUser();
              handlePopoverClose();
            }}
          >
            <LogoutIcon />
            <Typography className="px-[16px]">{dictionary.logOut}</Typography>
          </p>
        </div>
      </Popover>
    </div>
  );
};

export default Avatar;
