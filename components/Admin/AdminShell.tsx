"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import LocalFireDepartmentOutlinedIcon from "@mui/icons-material/LocalFireDepartmentOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { getAdminSosList } from "@/services/api/sosService";
import { getAdminSupportConversations } from "@/services/api/supportService";

export type AdminSection =
  | "dashboard"
  | "cars"
  | "orders"
  | "coupons"
  | "campaigns"
  | "users"
  | "reviews"
  | "kyc"
  | "sos"
  | "support";

interface AdminShellProps {
  lang: Locale;
  active: AdminSection;
  children: React.ReactNode;
}

export default function AdminShell({
  lang,
  active,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";
  const [openSosCount, setOpenSosCount] = useState(0);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  useEffect(() => {
    if (isLoadingUser) return;
    if (!isAdmin) {
      router.replace(`/${lang}`);
    }
  }, [isLoadingUser, isAdmin, lang, router]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    let cancelled = false;

    const refreshSosCount = () => {
      getAdminSosList({ page: 1, limit: 1, status: "open" })
        .then((res) => {
          if (!cancelled) setOpenSosCount(res?.pagination?.total ?? 0);
        })
        .catch(() => {
          // Ignore silent badge refresh error
        });
    };

    const refreshSupportCount = () => {
      getAdminSupportConversations({ page: 1, limit: 1 })
        .then((res) => {
          if (!cancelled) {
            setUnreadSupportCount(res?.total_unread_conversations ?? 0);
          }
        })
        .catch(() => {
          // Ignore silent badge refresh error
        });
    };

    refreshSosCount();
    refreshSupportCount();
    window.addEventListener("sos:alert", refreshSosCount);
    window.addEventListener("sos:updated", refreshSosCount);
    window.addEventListener("support:message", refreshSupportCount);
    window.addEventListener("support:admin-unread", refreshSupportCount);
    return () => {
      cancelled = true;
      window.removeEventListener("sos:alert", refreshSosCount);
      window.removeEventListener("sos:updated", refreshSosCount);
      window.removeEventListener("support:message", refreshSupportCount);
      window.removeEventListener("support:admin-unread", refreshSupportCount);
    };
  }, [isLoadingUser, isAdmin]);

  if (isLoadingUser || !isAdmin) {
    return (
      <div className="flex flex-col lg:flex-row gap-6 animate-pulse">
        <div className="w-full lg:w-[240px] h-[260px] rounded-[var(--radius-card)] bg-[#1E2430]/80 shrink-0" />
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-[88px] rounded-[var(--radius-card)] bg-white shadow-sm"
              />
            ))}
          </div>
          <div className="h-[360px] rounded-[var(--radius-card)] bg-white shadow-sm" />
        </div>
      </div>
    );
  }

  const navItems: {
    key: AdminSection;
    href: string;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      key: "dashboard",
      href: `/${lang}/admin`,
      label: isVi ? "Tổng quan" : "Dashboard",
      icon: <DashboardOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "cars",
      href: `/${lang}/admin/cars`,
      label: isVi ? "Quản lý xe" : "Manage Cars",
      icon: <DirectionsCarOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "orders",
      href: `/${lang}/admin/orders`,
      label: isVi ? "Quản lý đơn thuê" : "Orders",
      icon: <ReceiptLongOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "coupons",
      href: `/${lang}/admin/coupons`,
      label: isVi ? "Mã giảm giá" : "Coupons",
      icon: <LocalOfferOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "campaigns",
      href: `/${lang}/admin/campaigns`,
      label: isVi ? "Chiến dịch giảm giá" : "Campaigns",
      icon: <LocalFireDepartmentOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "users",
      href: `/${lang}/admin/users`,
      label: isVi ? "Người dùng" : "Users",
      icon: <PeopleAltOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "reviews",
      href: `/${lang}/admin/reviews`,
      label: isVi ? "Đánh giá" : "Reviews",
      icon: <RateReviewOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "kyc",
      href: `/${lang}/admin/kyc`,
      label: isVi ? "Duyệt KYC" : "KYC Review",
      icon: <VerifiedUserOutlinedIcon sx={{ fontSize: "19px" }} />,
    },
    {
      key: "sos",
      href: `/${lang}/admin/sos`,
      label: isVi ? "Cứu hộ SOS" : "SOS Rescue",
      icon: <ReportProblemOutlinedIcon sx={{ fontSize: "19px" }} />,
      badge: openSosCount,
    },
    {
      key: "support",
      href: `/${lang}/admin/support`,
      label: isVi ? "Hộp thư hỗ trợ" : "Support Inbox",
      icon: <SupportAgentOutlinedIcon sx={{ fontSize: "19px" }} />,
      badge: unreadSupportCount,
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      <aside className="w-full lg:w-[240px] shrink-0 bg-[#1E2430] text-white rounded-[var(--radius-card)] p-5 shadow-md lg:sticky lg:top-6">
        <div className="pb-4 mb-4 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-[1.5px] text-zinc-400 font-semibold">
            Admin Panel
          </p>
          <p className="mt-1 text-[18px] font-extrabold">
            Rent<span className="text-[#EA6A1F]">Go</span>
          </p>
        </div>

        <nav className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = item.key === active;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-input)] text-[14px] transition-colors shrink-0 ${
                  isActive
                    ? "bg-[#EA6A1F] text-white font-semibold"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white font-medium"
                }`}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-red-600 text-white">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <div className="hidden lg:block my-2 border-t border-white/10" />

          <Link
            href={`/${lang}`}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-input)] text-zinc-300 hover:bg-white/10 hover:text-white text-[14px] font-medium transition-colors shrink-0"
          >
            <HomeOutlinedIcon sx={{ fontSize: "19px" }} />
            <span>{isVi ? "Về trang chủ" : "Back to Home"}</span>
          </Link>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 w-full space-y-6">{children}</div>
    </div>
  );
}
