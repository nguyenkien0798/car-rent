"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Pagination,
  Switch,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminCoupon,
  AdminCouponPayload,
  CouponDiscountType,
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  updateAdminCoupon,
} from "@/services/api/adminService";

const PAGE_SIZE = 10;

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

interface CouponFormState {
  code: string;
  discount_type: CouponDiscountType;
  discount_value: string;
  min_order_amount: string;
  max_discount: string;
  usage_limit: string;
  expires_at: string;
  is_active: boolean;
}

const emptyForm: CouponFormState = {
  code: "",
  discount_type: "percent",
  discount_value: "10",
  min_order_amount: "",
  max_discount: "",
  usage_limit: "",
  expires_at: "",
  is_active: true,
};

export default function CouponsAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CouponFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminCoupons({
        page,
        limit: PAGE_SIZE,
        search: searchQuery,
        is_active: activeFilter,
      });
      setCoupons(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải mã giảm giá" : "Failed to load coupons",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, activeFilter, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadCoupons();
  }, [isLoadingUser, isAdmin, loadCoupons]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (coupon: AdminCoupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: String(coupon.discount_value ?? ""),
      min_order_amount:
        coupon.min_order_amount != null ? String(coupon.min_order_amount) : "",
      max_discount:
        coupon.max_discount != null ? String(coupon.max_discount) : "",
      usage_limit:
        coupon.usage_limit != null ? String(coupon.usage_limit) : "",
      expires_at: coupon.expires_at
        ? dayjs(coupon.expires_at).format("YYYY-MM-DD")
        : "",
      is_active: Boolean(coupon.is_active),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const code = form.code.trim().toUpperCase();
    const discountValue = Number(form.discount_value);

    if (!code) {
      Notify({
        message: isVi ? "Vui lòng nhập mã giảm giá" : "Please enter coupon code",
        type: "warning",
      });
      return;
    }
    if (!discountValue || discountValue <= 0) {
      Notify({
        message: isVi
          ? "Giá trị giảm phải lớn hơn 0"
          : "Discount value must be greater than 0",
        type: "warning",
      });
      return;
    }
    if (form.discount_type === "percent" && discountValue > 100) {
      Notify({
        message: isVi
          ? "Phần trăm giảm không được vượt quá 100%"
          : "Percent discount cannot exceed 100%",
        type: "warning",
      });
      return;
    }

    const payload: AdminCouponPayload = {
      code,
      discount_type: form.discount_type,
      discount_value: discountValue,
      min_order_amount: form.min_order_amount
        ? Number(form.min_order_amount)
        : null,
      max_discount: form.max_discount ? Number(form.max_discount) : null,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      expires_at: form.expires_at
        ? dayjs(form.expires_at).endOf("day").toISOString()
        : null,
      is_active: form.is_active,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminCoupon(editingId, payload);
      } else {
        await createAdminCoupon(payload);
      }
      Notify({
        message: isVi ? "Lưu mã giảm giá thành công" : "Coupon saved",
        type: "success",
      });
      setDialogOpen(false);
      loadCoupons();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể lưu mã giảm giá" : "Failed to save coupon",
        ),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon: AdminCoupon) => {
    setTogglingId(coupon.id);
    try {
      const updated = await updateAdminCoupon(coupon.id, {
        is_active: !coupon.is_active,
      });
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === coupon.id ? { ...c, is_active: updated.is_active } : c,
        ),
      );
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật thất bại" : "Update failed",
        ),
        type: "error",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (coupon: AdminCoupon) => {
    const confirmed = window.confirm(
      isVi
        ? `Bạn có chắc muốn xóa mã "${coupon.code}"?`
        : `Delete coupon "${coupon.code}"?`,
    );
    if (!confirmed) return;

    try {
      await deleteAdminCoupon(coupon.id);
      Notify({
        message: isVi ? "Đã xóa mã giảm giá" : "Coupon deleted",
        type: "success",
      });
      loadCoupons();
    } catch (err: unknown) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể xóa mã giảm giá" : "Failed to delete coupon",
        ),
        type: "error",
      });
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="coupons">
      <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {isVi ? "Quản lý mã giảm giá" : "Coupon Management"}
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi ? `Tổng cộng ${total} mã giảm giá` : `Total ${total} coupons`}
            </p>
          </div>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
            sx={{
              backgroundColor: "var(--color-primary)",
              borderRadius: "var(--radius-input)",
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {isVi ? "Thêm mã giảm giá" : "Add Coupon"}
          </Button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            {(
              [
                { value: "", label: isVi ? "Tất cả" : "All" },
                { value: "true", label: isVi ? "Đang bật" : "Active" },
                { value: "false", label: isVi ? "Đang tắt" : "Inactive" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setActiveFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
                  activeFilter === tab.value
                    ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                    : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearchQuery(searchInput);
            }}
            className="flex items-center gap-2"
          >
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
                placeholder={isVi ? "Tìm mã coupon..." : "Search coupon..."}
                className="w-full h-[38px] pl-9 pr-3 text-[13px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>
            <button
              type="submit"
              className="h-[38px] px-4 rounded-[var(--radius-input)] bg-[#139BA4] hover:bg-[#0E7C84] text-white text-[13px] font-semibold transition-colors"
            >
              {isVi ? "Tìm" : "Search"}
            </button>
          </form>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : coupons.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Chưa có mã giảm giá nào" : "No coupons found"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[12px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Mã" : "Code"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Mức giảm" : "Discount"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Điều kiện" : "Conditions"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Đã dùng" : "Usage"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Hết hạn" : "Expires"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Kích hoạt" : "Active"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Thao tác" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/60 transition-colors"
                  >
                    <td className="py-3 px-3">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-[#FFF3EB] text-[#EA6A1F] font-bold text-[13px] tracking-wide">
                        {c.code}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[14px] font-bold text-[#2B2D33]">
                      {c.discount_type === "percent"
                        ? `${c.discount_value}%`
                        : `$${c.discount_value}`}
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#596780]">
                      <div>
                        {isVi ? "Đơn tối thiểu:" : "Min:"}{" "}
                        {c.min_order_amount ? `$${c.min_order_amount}` : "-"}
                      </div>
                      {c.max_discount ? (
                        <div>
                          {isVi ? "Giảm tối đa:" : "Max:"} ${c.max_discount}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-3 text-[13px] font-semibold text-[#2B2D33]">
                      {c.used_count ?? 0} / {c.usage_limit ?? "∞"}
                    </td>
                    <td className="py-3 px-3 text-[12px] text-[#596780]">
                      {c.expires_at
                        ? dayjs(c.expires_at).format("DD/MM/YYYY")
                        : isVi
                          ? "Không giới hạn"
                          : "No expiry"}
                    </td>
                    <td className="py-3 px-3">
                      <Switch
                        size="small"
                        checked={Boolean(c.is_active)}
                        disabled={togglingId === c.id}
                        onChange={() => handleToggleActive(c)}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: "#139BA4",
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                            { backgroundColor: "#139BA4" },
                        }}
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <IconButton size="small" onClick={() => openEdit(c)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(c)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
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

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingId
            ? isVi
              ? "Cập nhật mã giảm giá"
              : "Edit Coupon"
            : isVi
              ? "Thêm mã giảm giá mới"
              : "Create Coupon"}
        </DialogTitle>
        <DialogContent dividers>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Mã coupon *" : "Coupon Code *"}
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) =>
                  setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                }
                placeholder="RENTGO20"
                className="w-full h-[40px] px-3 text-[13px] uppercase font-semibold bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Loại giảm giá" : "Discount Type"}
              </label>
              <select
                value={form.discount_type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discount_type: e.target.value as CouponDiscountType,
                  }))
                }
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              >
                <option value="percent">
                  {isVi ? "Phần trăm (%)" : "Percent (%)"}
                </option>
                <option value="fixed">
                  {isVi ? "Số tiền cố định ($)" : "Fixed Amount ($)"}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Giá trị giảm *" : "Discount Value *"}
              </label>
              <input
                type="number"
                min={1}
                max={form.discount_type === "percent" ? 100 : undefined}
                value={form.discount_value}
                onChange={(e) =>
                  setForm((f) => ({ ...f, discount_value: e.target.value }))
                }
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Đơn tối thiểu ($)" : "Min Order Amount ($)"}
              </label>
              <input
                type="number"
                min={0}
                value={form.min_order_amount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, min_order_amount: e.target.value }))
                }
                placeholder="50"
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Giảm tối đa ($)" : "Max Discount ($)"}
              </label>
              <input
                type="number"
                min={0}
                value={form.max_discount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, max_discount: e.target.value }))
                }
                placeholder="100"
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Giới hạn lượt dùng" : "Usage Limit"}
              </label>
              <input
                type="number"
                min={1}
                value={form.usage_limit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, usage_limit: e.target.value }))
                }
                placeholder="100"
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1">
                {isVi ? "Ngày hết hạn" : "Expiration Date"}
              </label>
              <input
                type="date"
                value={form.expires_at}
                onChange={(e) =>
                  setForm((f) => ({ ...f, expires_at: e.target.value }))
                }
                className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
              />
            </div>

            <div className="flex items-center gap-2 pt-4">
              <Switch
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
                sx={{
                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#139BA4" },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                    backgroundColor: "#139BA4",
                  },
                }}
              />
              <span className="text-[13px] font-semibold text-[#2B2D33]">
                {isVi ? "Kích hoạt ngay" : "Active"}
              </span>
            </div>
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              backgroundColor: "var(--color-primary)",
              borderRadius: "var(--radius-input)",
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {saving
              ? isVi
                ? "Đang lưu..."
                : "Saving..."
              : isVi
                ? "Lưu"
                : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminShell>
  );
}
