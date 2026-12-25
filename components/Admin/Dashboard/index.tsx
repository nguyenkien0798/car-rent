"use client";

import React, { useEffect, useState } from "react";
import AttachMoneyOutlinedIcon from "@mui/icons-material/AttachMoneyOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { downloadCsv } from "@/utils/csv";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import {
  AdminStatsResponse,
  OrderStatus,
  getAdminStats,
} from "@/services/api/adminService";
import Notify from "@/components/Notify";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [
  CURRENT_YEAR - 2,
  CURRENT_YEAR - 1,
  CURRENT_YEAR,
  CURRENT_YEAR + 1,
];

export default function AdminDashboard({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [year, setYear] = useState<number>(CURRENT_YEAR);
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    let cancelled = false;
    setLoading(true);
    getAdminStats(year)
      .then((res) => {
        if (!cancelled) setStats(res);
      })
      .catch((err) => {
        if (!cancelled) {
          Notify({
            message:
              err?.response?.data?.message ||
              (isVi
                ? "Không thể tải dữ liệu thống kê"
                : "Failed to load dashboard stats"),
            type: "error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [year, isLoadingUser, isAdmin, isVi]);

  const summary = stats?.summary;
  const monthly = stats?.monthly_revenue ?? [];
  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);

  const statusMeta: {
    key: OrderStatus;
    label: string;
    color: string;
    bg: string;
  }[] = [
    {
      key: "completed",
      label: isVi ? "Hoàn tất" : "Completed",
      color: "#059669",
      bg: "bg-[#ECFDF5] text-[#047857]",
    },
    {
      key: "returned",
      label: isVi ? "Đã trả xe" : "Returned",
      color: "#7E22CE",
      bg: "bg-[#F3E8FF] text-[#7E22CE]",
    },
    {
      key: "picked_up",
      label: isVi ? "Đã giao xe" : "Picked Up",
      color: "#D97706",
      bg: "bg-[#FEF3C7] text-[#B45309]",
    },
    {
      key: "confirmed",
      label: isVi ? "Đã xác nhận" : "Confirmed",
      color: "#4338CA",
      bg: "bg-[#EEF2FF] text-[#4338CA]",
    },
    {
      key: "paid",
      label: isVi ? "Đã thanh toán" : "Paid",
      color: "#139BA4",
      bg: "bg-[#E8F7F8] text-[#0E7C84]",
    },
    {
      key: "pending",
      label: isVi ? "Đang chờ" : "Pending",
      color: "#EA6A1F",
      bg: "bg-[#FFF3EB] text-[#C85312]",
    },
    {
      key: "open",
      label: isVi ? "Mới tạo" : "Open",
      color: "#3B82F6",
      bg: "bg-[#EFF6FF] text-[#1D4ED8]",
    },
    {
      key: "cancelled",
      label: isVi ? "Đã hủy" : "Cancelled",
      color: "#EF4444",
      bg: "bg-[#FEF2F2] text-[#B91C1C]",
    },
  ];

  const totalStatusCount = statusMeta.reduce(
    (sum, s) => sum + (stats?.orders_by_status?.[s.key] ?? 0),
    0,
  );

  const kpiCards = [
    {
      label: isVi ? "Tổng doanh thu" : "Total Revenue",
      value: `$${(summary?.revenue_total ?? 0).toLocaleString()}`,
      sub: isVi
        ? `Tháng này: $${(summary?.revenue_this_month ?? 0).toLocaleString()}`
        : `This month: $${(summary?.revenue_this_month ?? 0).toLocaleString()}`,
      icon: (
        <AttachMoneyOutlinedIcon sx={{ fontSize: "22px", color: "#EA6A1F" }} />
      ),
      bg: "bg-[#FFF3EB]",
    },
    {
      label: isVi ? "Tổng đơn thuê" : "Total Orders",
      value: (summary?.total_orders ?? 0).toLocaleString(),
      sub: isVi
        ? `Tháng này: ${summary?.orders_this_month ?? 0} đơn`
        : `This month: ${summary?.orders_this_month ?? 0}`,
      icon: (
        <ReceiptLongOutlinedIcon sx={{ fontSize: "22px", color: "#139BA4" }} />
      ),
      bg: "bg-[#E8F7F8]",
    },
    {
      label: isVi ? "Tổng số xe" : "Total Cars",
      value: (summary?.total_cars ?? 0).toLocaleString(),
      sub: isVi
        ? `Tỷ lệ sử dụng: ${summary?.utilization_rate ?? 0}%`
        : `Utilization: ${summary?.utilization_rate ?? 0}%`,
      icon: (
        <DirectionsCarOutlinedIcon
          sx={{ fontSize: "22px", color: "#EA6A1F" }}
        />
      ),
      bg: "bg-[#FFF3EB]",
    },
    {
      label: isVi ? "Người dùng" : "Total Users",
      value: (summary?.total_users ?? 0).toLocaleString(),
      sub: isVi ? "Tài khoản đã đăng ký" : "Registered accounts",
      icon: (
        <PeopleAltOutlinedIcon sx={{ fontSize: "22px", color: "#139BA4" }} />
      ),
      bg: "bg-[#E8F7F8]",
    },
  ];

  const handleExportRevenueCsv = () => {
    if (!monthly.length) return;
    downloadCsv(
      `rentgo-revenue-${year}.csv`,
      isVi
        ? ["Tháng", "Số đơn thanh toán", "Doanh thu ($)"]
        : ["Month", "Paid Orders", "Revenue ($)"],
      monthly.map((m) => [
        isVi ? `Tháng ${m.month}/${year}` : `Month ${m.month}/${year}`,
        m.orders,
        m.revenue,
      ]),
    );
  };

  return (
    <AdminShell lang={lang} active="dashboard">
      {/* Header + Year Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-extrabold text-[#2B2D33]">
            {isVi ? "Tổng quan hệ thống" : "Dashboard Overview"}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            {isVi
              ? "Theo dõi doanh thu, đơn thuê và hiệu suất xe theo thời gian thực"
              : "Track revenue, bookings, and fleet performance"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading || !monthly.length}
            onClick={handleExportRevenueCsv}
            className="h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-[var(--radius-input)] bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white disabled:opacity-50 text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <DownloadOutlinedIcon sx={{ fontSize: "17px" }} />
            <span>{isVi ? "Xuất CSV" : "Export CSV"}</span>
          </button>
          <span className="text-[13px] font-medium text-[#596780]">
            {isVi ? "Năm:" : "Year:"}
          </span>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-[38px] px-3 text-[13px] font-semibold text-[#2B2D33] bg-white border border-[#F3E5D8] rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
          >
            {YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading
          ? [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-[104px] rounded-[var(--radius-card)] bg-white border border-[#F3E5D8] animate-pulse"
              />
            ))
          : kpiCards.map((card) => (
              <div
                key={card.label}
                className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-4 sm:p-5 flex items-start gap-3.5"
              >
                <div
                  className={`w-11 h-11 rounded-2xl ${card.bg} flex items-center justify-center shrink-0`}
                >
                  {card.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] text-[#6B7280] font-medium truncate">
                    {card.label}
                  </p>
                  <p className="text-[22px] font-extrabold text-[#2B2D33] leading-tight mt-0.5">
                    {card.value}
                  </p>
                  <p className="text-[11px] text-[#596780] mt-1 truncate">
                    {card.sub}
                  </p>
                </div>
              </div>
            ))}
      </div>

      {/* Charts & Status Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="xl:col-span-8 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-[17px] font-bold text-[#2B2D33] flex items-center gap-2">
                <TrendingUpIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
                <span>
                  {isVi
                    ? `Doanh thu theo tháng (${year})`
                    : `Monthly Revenue (${year})`}
                </span>
              </h2>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                {isVi
                  ? "Chỉ tính từ các đơn hàng đã thanh toán"
                  : "Calculated from paid orders only"}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="h-[230px] rounded-[var(--radius-inner)] bg-[#FAF8F5] animate-pulse" />
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[520px] h-[230px] flex items-end gap-2.5 pt-6 pb-2 px-2 bg-[#FAF8F5] rounded-[var(--radius-inner)] border border-[#F3EAE2]">
                {monthly.map((m) => {
                  const pct =
                    maxRevenue > 0
                      ? Math.max(
                          m.revenue > 0 ? 8 : 2,
                          Math.round((m.revenue / maxRevenue) * 100),
                        )
                      : 2;
                  return (
                    <div
                      key={m.month}
                      className="flex-1 flex flex-col items-center h-full justify-end group"
                    >
                      <div className="text-[11px] font-semibold text-[#596780] mb-1 opacity-80 group-hover:opacity-100 group-hover:text-[#EA6A1F] transition-colors">
                        {m.revenue > 0 ? `$${m.revenue}` : ""}
                      </div>
                      <div className="w-full max-w-[34px] flex-1 flex items-end">
                        <div
                          title={`${isVi ? "Tháng" : "Month"} ${m.month}: $${m.revenue.toLocaleString()} (${m.orders} ${isVi ? "đơn" : "orders"})`}
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-t-lg transition-all ${
                            m.revenue > 0
                              ? "bg-gradient-to-t from-[#EA6A1F] to-[#F59E0B] group-hover:from-[#D45A14] group-hover:to-[#EA6A1F]"
                              : "bg-zinc-200"
                          }`}
                        />
                      </div>
                      <span className="mt-2 text-[11px] font-semibold text-[#6B7280]">
                        {isVi ? `T${m.month}` : `M${m.month}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Orders by Status */}
        <div className="xl:col-span-4 bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
          <h2 className="text-[17px] font-bold text-[#2B2D33] mb-4">
            {isVi ? "Trạng thái đơn thuê" : "Orders by Status"}
          </h2>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-[#FAF8F5] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {statusMeta.map((s) => {
                const count = stats?.orders_by_status?.[s.key] ?? 0;
                const pct =
                  totalStatusCount > 0
                    ? Math.round((count / totalStatusCount) * 100)
                    : 0;
                return (
                  <div key={s.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${s.bg}`}
                      >
                        {s.label}
                      </span>
                      <span className="font-bold text-[#2B2D33]">
                        {count}{" "}
                        <span className="text-[11px] font-normal text-[#6B7280]">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#FAF8F5] rounded-full overflow-hidden">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor: s.color,
                        }}
                        className="h-full rounded-full transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Cars Table */}
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <h2 className="text-[17px] font-bold text-[#2B2D33] mb-4">
          {isVi ? "Top 5 xe doanh thu cao nhất" : "Top 5 Revenue Cars"}
        </h2>

        {loading ? (
          <div className="h-[180px] rounded-[var(--radius-inner)] bg-[#FAF8F5] animate-pulse" />
        ) : !stats?.top_cars?.length ? (
          <p className="text-[14px] text-[#6B7280] py-6 text-center">
            {isVi ? "Chưa có dữ liệu đơn thanh toán" : "No paid order data yet"}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Tên xe" : "Car"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Hãng xe" : "Brand"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Lượt thuê" : "Orders"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Doanh thu" : "Revenue"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.top_cars.map((car, index) => (
                  <tr
                    key={car.car_id}
                    className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/70 transition-colors"
                  >
                    <td className="py-3 px-3 text-[13px] font-bold text-[#EA6A1F]">
                      #{index + 1}
                    </td>
                    <td className="py-3 px-3 text-[14px] font-semibold text-[#2B2D33]">
                      {car.car_name}
                    </td>
                    <td className="py-3 px-3 text-[13px] text-[#596780]">
                      {car.brand || "-"}
                    </td>
                    <td className="py-3 px-3 text-[13px] font-semibold text-[#2B2D33] text-right">
                      {car.total_orders}
                    </td>
                    <td className="py-3 px-3 text-[14px] font-extrabold text-[#139BA4] text-right">
                      ${car.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
