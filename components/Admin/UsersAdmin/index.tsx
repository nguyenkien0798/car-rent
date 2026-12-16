"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pagination, Switch } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminUserItem,
  getAdminUsers,
  updateAdminUser,
} from "@/services/api/adminService";

const PAGE_SIZE = 20;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export default function UsersAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user: currentUser, isLoadingUser } = useSelector(
    (state: RootState) => state.auth,
  );
  const isAdmin = currentUser?.role === "admin";

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<"" | "user" | "admin">("");
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminUsers({
        page,
        limit: PAGE_SIZE,
        search: searchQuery,
        role: roleFilter,
        is_active: activeFilter,
      });
      setUsers(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách người dùng" : "Failed to load users",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, roleFilter, activeFilter, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadUsers();
  }, [isLoadingUser, isAdmin, loadUsers]);

  const handleUpdateUser = async (
    target: AdminUserItem,
    patch: { role?: "user" | "admin"; is_active?: boolean },
  ) => {
    setUpdatingId(target.id);
    try {
      const updated = await updateAdminUser(target.id, patch);
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, ...updated } : u)),
      );
      Notify({
        message: isVi ? "Đã cập nhật người dùng" : "User updated",
        type: "success",
      });
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật người dùng thất bại" : "Failed to update user",
        ),
        type: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const kycLabels: Record<string, { label: string; cls: string }> = {
    approved: {
      label: isVi ? "Đã duyệt" : "Approved",
      cls: "bg-[#E8F7F8] text-[#0E7C84]",
    },
    pending: {
      label: isVi ? "Chờ duyệt" : "Pending",
      cls: "bg-[#FFF3EB] text-[#C85312]",
    },
    rejected: {
      label: isVi ? "Từ chối" : "Rejected",
      cls: "bg-[#FEF2F2] text-[#B91C1C]",
    },
    none: {
      label: isVi ? "Chưa gửi" : "None",
      cls: "bg-zinc-100 text-[#6B7280]",
    },
  };

  return (
    <AdminShell lang={lang} active="users">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {isVi ? "Quản lý người dùng" : "User Management"}
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi ? `Tổng cộng ${total} tài khoản` : `Total ${total} users`}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearchQuery(searchInput);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as "" | "user" | "admin");
                setPage(1);
              }}
              className="h-[38px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            >
              <option value="">{isVi ? "Tất cả quyền" : "All Roles"}</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            <select
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value as "" | "true" | "false");
                setPage(1);
              }}
              className="h-[38px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
            >
              <option value="">{isVi ? "Mọi trạng thái" : "All Status"}</option>
              <option value="true">{isVi ? "Hoạt động" : "Active"}</option>
              <option value="false">{isVi ? "Đã khóa" : "Locked"}</option>
            </select>

            <div className="relative flex-1 sm:w-[220px]">
              <SearchIcon
                sx={{
                  fontSize: "18px",
                  color: "#9CA3AF",
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  isVi ? "Tìm email, tên, SĐT..." : "Search email, name..."
                }
                className="w-full h-[38px] pl-9 pr-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <button
              type="submit"
              className="h-[38px] px-4 rounded-[var(--radius-input)] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-semibold transition-colors"
            >
              {isVi ? "Tìm" : "Search"}
            </button>
          </form>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Không tìm thấy người dùng nào" : "No users found"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Người dùng" : "User"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "SĐT" : "Phone"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">KYC</th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Ngày tạo" : "Created"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Quyền" : "Role"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Hoạt động" : "Active"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = String(u.id) === String(currentUser?.id);
                  const kyc = kycLabels[u.kyc_status || "none"] ?? kycLabels.none;
                  return (
                    <tr
                      key={u.id}
                      className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/60 transition-colors"
                    >
                      <td className="py-3 px-3">
                        <p className="text-[14px] font-bold text-[#2B2D33]">
                          {u.full_name || "-"}{" "}
                          {isSelf && (
                            <span className="ml-1 text-[11px] font-semibold text-[#EA6A1F]">
                              ({isVi ? "Bạn" : "You"})
                            </span>
                          )}
                        </p>
                        <p className="text-[12px] text-[#6B7280]">{u.email}</p>
                      </td>
                      <td className="py-3 px-3 text-[13px] text-[#596780]">
                        {u.phone || "-"}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${kyc.cls}`}
                        >
                          {kyc.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[12px] text-[#6B7280]">
                        {u.created_at
                          ? dayjs(u.created_at).format("DD/MM/YYYY")
                          : "-"}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          disabled={isSelf || updatingId === u.id}
                          onChange={(e) =>
                            handleUpdateUser(u, {
                              role: e.target.value as "user" | "admin",
                            })
                          }
                          className="h-[32px] px-2.5 text-[12px] font-semibold rounded-lg border border-[#F3EAE2] bg-[#FAF8F5] disabled:opacity-50"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Switch
                          size="small"
                          checked={Boolean(u.is_active)}
                          disabled={isSelf || updatingId === u.id}
                          onChange={(e) =>
                            handleUpdateUser(u, { is_active: e.target.checked })
                          }
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#139BA4",
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                              { backgroundColor: "#139BA4" },
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pageCount > 1 && (
          <div className="mt-5 flex justify-center">
            <Pagination
              count={pageCount}
              page={page}
              onChange={(_, val) => setPage(val)}
              color="primary"
            />
          </div>
        )}
      </div>
    </AdminShell>
  );
}
