"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Switch,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { DataCardCar } from "@/types/product";
import { getCars } from "@/services/api/carService";
import AdminShell from "../AdminShell";
import Notify from "@/components/Notify";
import {
  AdminCampaign,
  AdminCampaignStatus,
  CampaignCarOverride,
  CampaignDiscountType,
  createAdminCampaign,
  deleteAdminCampaign,
  getAdminCampaignDetail,
  getAdminCampaigns,
  updateAdminCampaign,
} from "@/services/api/campaignService";

const PAGE_SIZE = 10;

const getErrorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || fallback;

const toDateTimeLocal = (iso?: string | null) => {
  if (!iso) return "";
  const d = dayjs(iso);
  return d.isValid() ? d.format("YYYY-MM-DDTHH:mm") : "";
};

const computePreviewPrice = (
  basePrice: number,
  discountType: CampaignDiscountType,
  discountVal: number,
  maxDiscount: number | null,
) => {
  if (!Number.isFinite(discountVal) || discountVal <= 0) return basePrice;
  let off = 0;
  if (discountType === "percent") {
    off = basePrice * (discountVal / 100);
    if (maxDiscount && maxDiscount > 0) {
      off = Math.min(off, maxDiscount);
    }
  } else {
    off = Math.min(discountVal, basePrice);
  }
  return Math.max(0, Number((basePrice - off).toFixed(2)));
};

export default function CampaignsAdmin({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";

  const [campaigns, setCampaigns] = useState<AdminCampaign[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AdminCampaignStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<AdminCampaign | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [name, setName] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [description, setDescription] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [discountType, setDiscountType] =
    useState<CampaignDiscountType>("percent");
  const [discountValue, setDiscountValue] = useState("15");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [priority, setPriority] = useState("0");
  const [isActive, setIsActive] = useState(true);

  // Car selector state
  const [allCars, setAllCars] = useState<DataCardCar[]>([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [carSearch, setCarSearch] = useState("");
  const [selectedCarIds, setSelectedCarIds] = useState<number[]>([]);
  const [customDiscounts, setCustomDiscounts] = useState<Record<number, string>>(
    {},
  );

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminCampaigns({
        page,
        limit: PAGE_SIZE,
        search: searchQuery,
        status: statusFilter,
      });
      setCampaigns(res?.items ?? []);
      setTotal(res?.pagination?.total ?? 0);
    } catch (err) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải danh sách chiến dịch" : "Failed to load campaigns",
        ),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter, isVi]);

  useEffect(() => {
    if (isLoadingUser || !isAdmin) return;
    loadCampaigns();
  }, [isLoadingUser, isAdmin, loadCampaigns]);

  const ensureCarsLoaded = useCallback(async () => {
    if (allCars.length > 0) return;
    setLoadingCars(true);
    try {
      const res = await getCars({ limit: 100, offset: 1 }, lang);
      setAllCars(res?.items ?? []);
    } catch {
      setAllCars([]);
    } finally {
      setLoadingCars(false);
    }
  }, [allCars.length, lang]);

  const openCreateModal = () => {
    ensureCarsLoaded();
    setEditingId(null);
    setName("");
    setBadgeText("");
    setDescription("");
    setBannerUrl("");
    setBannerFile(null);
    setBannerPreview("");
    setDiscountType("percent");
    setDiscountValue("15");
    setMaxDiscount("");
    setStartAt(dayjs().format("YYYY-MM-DDTHH:mm"));
    setEndAt(dayjs().add(7, "day").format("YYYY-MM-DDTHH:mm"));
    setPriority("1");
    setIsActive(true);
    setSelectedCarIds([]);
    setCustomDiscounts({});
    setCarSearch("");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = async (campaign: AdminCampaign) => {
    ensureCarsLoaded();
    setEditingId(campaign.id);
    setFormError("");
    setCarSearch("");
    setModalOpen(true);
    setLoadingDetail(true);

    try {
      const detail = await getAdminCampaignDetail(campaign.id);
      setName(detail.name || "");
      setBadgeText(detail.badge_text || "");
      setDescription(detail.description || "");
      setBannerUrl(detail.banner_url || "");
      setBannerFile(null);
      setBannerPreview(detail.banner_url || "");
      setDiscountType(detail.discount_type || "percent");
      setDiscountValue(String(detail.discount_value ?? 0));
      setMaxDiscount(
        detail.max_discount != null ? String(detail.max_discount) : "",
      );
      setStartAt(toDateTimeLocal(detail.start_at));
      setEndAt(toDateTimeLocal(detail.end_at));
      setPriority(String(detail.priority ?? 0));
      setIsActive(Boolean(detail.is_active));

      const cars = detail.cars ?? [];
      if (cars.length > 0) {
        setSelectedCarIds(cars.map((c) => c.id));
        const overrides: Record<number, string> = {};
        cars.forEach((c) => {
          if (c.custom_discount_value != null) {
            overrides[c.id] = String(c.custom_discount_value);
          }
        });
        setCustomDiscounts(overrides);
      } else {
        setSelectedCarIds(detail.car_ids ?? []);
        setCustomDiscounts({});
      }
    } catch (err) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Không thể tải chi tiết chiến dịch" : "Failed to load campaign",
        ),
        type: "error",
      });
      setModalOpen(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleToggleActive = async (campaign: AdminCampaign) => {
    if (togglingId) return;
    setTogglingId(campaign.id);
    try {
      await updateAdminCampaign(campaign.id, {
        is_active: !campaign.is_active,
      });
      Notify({
        message: isVi
          ? `Đã ${!campaign.is_active ? "bật" : "tắt"} chiến dịch "${campaign.name}"`
          : `Campaign "${campaign.name}" ${!campaign.is_active ? "enabled" : "disabled"}`,
        type: "success",
      });
      loadCampaigns();
    } catch (err) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Cập nhật trạng thái thất bại" : "Failed to toggle campaign",
        ),
        type: "error",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteAdminCampaign(deleteTarget.id);
      Notify({
        message: isVi ? "Đã xóa chiến dịch" : "Campaign deleted",
        type: "success",
      });
      setDeleteTarget(null);
      loadCampaigns();
    } catch (err) {
      Notify({
        message: getErrorMessage(
          err,
          isVi ? "Xóa chiến dịch thất bại" : "Failed to delete campaign",
        ),
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredCars = useMemo(() => {
    const q = carSearch.trim().toLowerCase();
    if (!q) return allCars;
    return allCars.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.brand || "").toLowerCase().includes(q) ||
        (c.type || "").toLowerCase().includes(q),
    );
  }, [allCars, carSearch]);

  const toggleCarId = (carId: number) => {
    setSelectedCarIds((prev) =>
      prev.includes(carId)
        ? prev.filter((id) => id !== carId)
        : [...prev, carId],
    );
  };

  const handleSelectAllFiltered = () => {
    const idsToAdd = filteredCars.map((c) => c.id);
    setSelectedCarIds((prev) => Array.from(new Set([...prev, ...idsToAdd])));
  };

  const handleClearAllCars = () => {
    setSelectedCarIds([]);
  };

  const handleSave = async () => {
    setFormError("");
    if (!name.trim()) {
      setFormError(
        isVi ? "Vui lòng nhập tên chiến dịch" : "Please enter campaign name",
      );
      return;
    }
    const val = Number(discountValue);
    if (discountType === "percent" && (!Number.isFinite(val) || val < 1 || val > 90)) {
      setFormError(
        isVi
          ? "Mức giảm phần trăm phải từ 1% đến 90%"
          : "Percent discount must be between 1 and 90",
      );
      return;
    }
    if (discountType === "fixed" && (!Number.isFinite(val) || val <= 0)) {
      setFormError(
        isVi
          ? "Mức giảm cố định phải lớn hơn 0"
          : "Fixed discount must be greater than 0",
      );
      return;
    }
    if (!startAt || !endAt || dayjs(endAt).valueOf() <= dayjs(startAt).valueOf()) {
      setFormError(
        isVi
          ? "Thời gian kết thúc phải sau thời gian bắt đầu"
          : "End date must be after start date",
      );
      return;
    }
    if (selectedCarIds.length === 0) {
      setFormError(
        isVi
          ? "Vui lòng chọn ít nhất 1 xe được áp dụng giảm giá"
          : "Please select at least 1 car for this campaign",
      );
      return;
    }

    const carOverrides: CampaignCarOverride[] = selectedCarIds
      .map((carId) => {
        const raw = customDiscounts[carId]?.trim();
        if (!raw) return null;
        const num = Number(raw);
        if (!Number.isFinite(num) || num <= 0) return null;
        return { car_id: carId, custom_discount_value: num };
      })
      .filter(Boolean) as CampaignCarOverride[];

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        badge_text: badgeText.trim() || undefined,
        description: description.trim() || undefined,
        banner_url: bannerFile ? undefined : bannerUrl || undefined,
        banner: bannerFile,
        discount_type: discountType,
        discount_value: val,
        max_discount:
          maxDiscount.trim() && Number(maxDiscount) > 0
            ? Number(maxDiscount)
            : null,
        start_at: new Date(startAt).toISOString(),
        end_at: new Date(endAt).toISOString(),
        priority: Number(priority) || 0,
        is_active: isActive,
        car_ids: selectedCarIds,
        car_overrides: carOverrides,
      };

      if (editingId) {
        await updateAdminCampaign(editingId, payload);
        Notify({
          message: isVi
            ? "Đã cập nhật chiến dịch thành công!"
            : "Campaign updated successfully!",
          type: "success",
        });
      } else {
        await createAdminCampaign(payload);
        Notify({
          message: isVi
            ? "Đã tạo chiến dịch giảm giá mới!"
            : "Campaign created successfully!",
          type: "success",
        });
      }
      setModalOpen(false);
      loadCampaigns();
    } catch (err) {
      const msg = getErrorMessage(
        err,
        isVi ? "Lưu chiến dịch thất bại" : "Failed to save campaign",
      );
      setFormError(msg);
      Notify({ message: msg, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const statusMeta = (status: AdminCampaignStatus) => {
    const map: Record<
      AdminCampaignStatus,
      { label: string; badgeCls: string }
    > = {
      active: {
        label: isVi ? "Đang chạy" : "Active",
        badgeCls: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
      },
      upcoming: {
        label: isVi ? "Sắp diễn ra" : "Upcoming",
        badgeCls: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
      },
      ended: {
        label: isVi ? "Đã kết thúc" : "Ended",
        badgeCls: "bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]",
      },
      inactive: {
        label: isVi ? "Đang tắt" : "Inactive",
        badgeCls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
      },
    };
    return map[status] ?? map.inactive;
  };

  const filterTabs: { value: AdminCampaignStatus | ""; label: string }[] = [
    { value: "", label: isVi ? "Tất cả" : "All" },
    { value: "active", label: isVi ? "Đang chạy" : "Active" },
    { value: "upcoming", label: isVi ? "Sắp diễn ra" : "Upcoming" },
    { value: "ended", label: isVi ? "Đã kết thúc" : "Ended" },
    { value: "inactive", label: isVi ? "Đang tắt" : "Inactive" },
  ];

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AdminShell lang={lang} active="campaigns">
      <div className="bg-white rounded-[20px] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-[20px] sm:text-[22px] font-extrabold text-[#1E2430] flex items-center gap-2">
              <LocalFireDepartmentIcon sx={{ color: "#EA6A1F" }} />
              <span>
                {isVi
                  ? "Chiến dịch giảm giá & Ngày lễ"
                  : "Promotional Campaigns"}
              </span>
            </h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {isVi
                ? `Tổng cộng ${total} chiến dịch • Chọn chính xác danh sách xe được áp dụng giảm giá theo từng đợt`
                : `Total ${total} campaign(s) • Assign specific vehicles to time-based discounts`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                setSearchQuery(searchInput);
              }}
              className="relative"
            >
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
                placeholder={isVi ? "Tìm tên chiến dịch..." : "Search campaign..."}
                className="h-[38px] pl-9 pr-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-[10px] focus:outline-none focus:border-[#EA6A1F] w-[200px]"
              />
            </form>

            <button
              type="button"
              onClick={openCreateModal}
              className="h-[38px] px-4 rounded-[10px] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <AddIcon sx={{ fontSize: "18px" }} />
              <span>{isVi ? "Tạo chiến dịch" : "New Campaign"}</span>
            </button>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                    : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-[#FAF8F5]" />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="py-12 text-center text-[14px] text-[#6B7280]">
            {isVi ? "Chưa có chiến dịch nào" : "No campaigns found"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#F3EAE2] text-[11.5px] uppercase text-[#6B7280]">
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Chiến dịch" : "Campaign"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Mức giảm" : "Discount"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Thời gian áp dụng" : "Schedule"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">
                    {isVi ? "Xe áp dụng" : "Cars"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">
                    {isVi ? "Ưu tiên" : "Priority"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold">
                    {isVi ? "Trạng thái" : "Status"}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    {isVi ? "Thao tác" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((camp) => {
                  const meta = statusMeta(camp.status);
                  return (
                    <tr
                      key={camp.id}
                      className="border-b border-zinc-100 last:border-none hover:bg-[#FAF8F5]/60 text-[13px]"
                    >
                      <td className="py-3.5 px-3 align-middle">
                        <div className="flex items-center gap-3">
                          {camp.banner_url ? (
                            <img
                              src={camp.banner_url}
                              alt={camp.name}
                              className="w-12 h-9 rounded-lg object-cover border border-zinc-200 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-9 rounded-lg bg-[#FFF3EB] text-[#EA6A1F] flex items-center justify-center shrink-0">
                              <LocalFireDepartmentIcon sx={{ fontSize: "18px" }} />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#1E2430] truncate max-w-[210px]">
                              {camp.name}
                            </p>
                            {camp.badge_text && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-[#FFF3EB] text-[#C85312] text-[10.5px] font-bold">
                                {camp.badge_text}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-middle">
                        <p className="font-extrabold text-[#EA6A1F]">
                          {camp.discount_type === "percent"
                            ? `-${camp.discount_value}%`
                            : `-$${camp.discount_value}`}
                        </p>
                        {camp.max_discount ? (
                          <p className="text-[11px] text-[#6B7280]">
                            Max ${camp.max_discount}/{isVi ? "ngày" : "day"}
                          </p>
                        ) : null}
                      </td>
                      <td className="py-3.5 px-3 align-middle text-[12px] text-[#4B5563]">
                        <p>{dayjs(camp.start_at).format("DD/MM/YYYY HH:mm")}</p>
                        <p className="text-[#6B7280]">
                          → {dayjs(camp.end_at).format("DD/MM/YYYY HH:mm")}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-middle text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F7F8] text-[#0E7C84] text-[12px] font-bold">
                          <DirectionsCarOutlinedIcon sx={{ fontSize: "14px" }} />
                          <span>{camp.car_count}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-3 align-middle text-center font-bold text-[#2B2D33]">
                        {camp.priority}
                      </td>
                      <td className="py-3.5 px-3 align-middle">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeCls}`}
                          >
                            {meta.label}
                          </span>
                          <Switch
                            size="small"
                            checked={camp.is_active}
                            disabled={togglingId === camp.id}
                            onChange={() => handleToggleActive(camp)}
                            color="warning"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-3 align-middle text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(camp)}
                            className="p-1.5 rounded-lg text-[#0E7C84] hover:bg-[#E8F7F8] cursor-pointer"
                            title={isVi ? "Sửa" : "Edit"}
                          >
                            <EditOutlinedIcon sx={{ fontSize: "18px" }} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(camp)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                            title={isVi ? "Xóa" : "Delete"}
                          >
                            <DeleteOutlineIcon sx={{ fontSize: "18px" }} />
                          </button>
                        </div>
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

      {/* Create / Edit Campaign Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingId
            ? isVi
              ? "Chỉnh sửa chiến dịch giảm giá"
              : "Edit Promotional Campaign"
            : isVi
              ? "Tạo chiến dịch giảm giá mới"
              : "Create Promotional Campaign"}
        </DialogTitle>
        <DialogContent dividers>
          {loadingDetail ? (
            <div className="py-12 flex justify-center">
              <CircularProgress size={26} sx={{ color: "#EA6A1F" }} />
            </div>
          ) : (
            <div className="space-y-5">
              {formError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[13px] font-medium text-[#B91C1C]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Tên chiến dịch *" : "Campaign Name *"}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      isVi ? "VD: Ưu đãi Lễ 30/4 - 1/5" : "e.g. Holiday Flash Sale"
                    }
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Nhãn hiển thị (Badge)" : "Display Badge"}
                  </label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder={isVi ? "VD: Lễ 30/4 -20%" : "e.g. Holiday -20%"}
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                  {isVi ? "Mô tả chiến dịch" : "Description"}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>

              {/* Banner Upload */}
              <div>
                <label className="block text-[12px] font-bold text-[#2B2D33] mb-1.5">
                  {isVi ? "Ảnh Banner chiến dịch (tùy chọn)" : "Banner Image (optional)"}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#FFF3EB] border border-dashed border-zinc-300 hover:border-[#EA6A1F] text-[12.5px] font-bold text-[#4B5563] cursor-pointer">
                    <CloudUploadOutlinedIcon
                      sx={{ fontSize: "18px", color: "#EA6A1F" }}
                    />
                    <span>{isVi ? "Tải ảnh Banner" : "Upload Banner"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        if (f) {
                          setBannerFile(f);
                          setBannerPreview(URL.createObjectURL(f));
                        }
                      }}
                    />
                  </label>
                  {bannerPreview && (
                    <img
                      src={bannerPreview}
                      alt="Banner preview"
                      className="h-14 w-28 rounded-xl object-cover border border-zinc-200"
                    />
                  )}
                </div>
              </div>

              {/* Discount Rules */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Loại giảm giá *" : "Discount Type *"}
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as CampaignDiscountType)
                    }
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  >
                    <option value="percent">
                      {isVi ? "Phần trăm (%)" : "Percent (%)"}
                    </option>
                    <option value="fixed">
                      {isVi ? "Số tiền cố định ($/ngày)" : "Fixed ($/day)"}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {discountType === "percent"
                      ? isVi
                        ? "Giá trị giảm (1–90%) *"
                        : "Discount (1–90%) *"
                      : isVi
                        ? "Số tiền giảm ($/ngày) *"
                        : "Amount ($/day) *"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={discountType === "percent" ? 90 : undefined}
                    step="any"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Giảm tối đa/ngày ($)" : "Max Discount/day ($)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    placeholder={isVi ? "Không giới hạn" : "No cap"}
                    className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
              </div>

              {/* Schedule & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Bắt đầu *" : "Start At *"}
                  </label>
                  <input
                    type="datetime-local"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full h-[40px] px-3 text-[12.5px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                    {isVi ? "Kết thúc *" : "End At *"}
                  </label>
                  <input
                    type="datetime-local"
                    value={endAt}
                    onChange={(e) => setEndAt(e.target.value)}
                    className="w-full h-[40px] px-3 text-[12.5px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                  />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div className="flex-1">
                    <label className="block text-[12px] font-bold text-[#2B2D33] mb-1">
                      {isVi ? "Độ ưu tiên" : "Priority"}
                    </label>
                    <input
                      type="number"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full h-[40px] px-3 text-[13px] bg-[#FAF8F5] border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 h-[40px] text-[12.5px] font-bold text-[#2B2D33] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 accent-[#EA6A1F]"
                    />
                    <span>{isVi ? "Kích hoạt" : "Active"}</span>
                  </label>
                </div>
              </div>

              {/* Car Selector with Custom Override & Live Price Preview */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#F3EAE2] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-extrabold text-[#1E2430]">
                      {isVi
                        ? `Chọn xe được áp dụng giảm giá (${selectedCarIds.length} xe đã chọn) *`
                        : `Select Cars for Campaign (${selectedCarIds.length} selected) *`}
                    </p>
                    <p className="text-[11.5px] text-[#6B7280]">
                      {isVi
                        ? "Chỉ những xe được tick chọn bên dưới mới được giảm giá trong đợt này."
                        : "Only checked vehicles below will receive this campaign discount."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllFiltered}
                      className="px-2.5 py-1 rounded-lg bg-[#E8F7F8] text-[#0E7C84] text-[11.5px] font-bold cursor-pointer hover:bg-[#139BA4] hover:text-white transition-colors"
                    >
                      {isVi ? "Chọn tất cả" : "Select all"}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAllCars}
                      className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200 text-[#6B7280] text-[11.5px] font-bold cursor-pointer hover:text-red-600"
                    >
                      {isVi ? "Bỏ chọn" : "Clear"}
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={carSearch}
                  onChange={(e) => setCarSearch(e.target.value)}
                  placeholder={
                    isVi
                      ? "Tìm tên xe hoặc hãng xe..."
                      : "Filter by car name or brand..."
                  }
                  className="w-full h-[36px] px-3 text-[12.5px] bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-[#EA6A1F]"
                />

                {loadingCars ? (
                  <div className="py-6 flex justify-center">
                    <CircularProgress size={20} sx={{ color: "#EA6A1F" }} />
                  </div>
                ) : (
                  <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
                    {filteredCars.map((car) => {
                      const checked = selectedCarIds.includes(car.id);
                      const basePrice =
                        car.sale_price > 0 && car.sale_price < car.price
                          ? car.sale_price
                          : car.price;
                      const customRaw = customDiscounts[car.id] ?? "";
                      const effectiveDiscountVal =
                        customRaw.trim() && Number(customRaw) > 0
                          ? Number(customRaw)
                          : Number(discountValue) || 0;
                      const previewPrice = computePreviewPrice(
                        basePrice,
                        discountType,
                        effectiveDiscountVal,
                        maxDiscount.trim() ? Number(maxDiscount) : null,
                      );

                      return (
                        <div
                          key={car.id}
                          className={`p-2.5 rounded-xl border flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
                            checked
                              ? "bg-white border-[#EA6A1F] shadow-xs"
                              : "bg-white/60 border-zinc-200/80"
                          }`}
                        >
                          <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCarId(car.id)}
                              className="w-4 h-4 accent-[#EA6A1F] shrink-0"
                            />
                            <img
                              src={car.thumbnail_url}
                              alt={car.name}
                              className="w-12 h-8 object-contain rounded bg-[#FAF8F5] p-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[13px] font-bold text-[#1E2430] truncate">
                                {car.name}
                              </p>
                              <p className="text-[11px] text-[#6B7280]">
                                {car.brand || car.type} • ${basePrice}/
                                {isVi ? "ngày" : "day"}
                              </p>
                            </div>
                          </label>

                          {checked && (
                            <div className="flex items-center gap-2 shrink-0 ml-auto">
                              <input
                                type="number"
                                min={1}
                                max={
                                  discountType === "percent" ? 90 : undefined
                                }
                                step="any"
                                value={customRaw}
                                onChange={(e) =>
                                  setCustomDiscounts((prev) => ({
                                    ...prev,
                                    [car.id]: e.target.value,
                                  }))
                                }
                                placeholder={
                                  discountType === "percent"
                                    ? `${discountValue}%`
                                    : `$${discountValue}`
                                }
                                title={
                                  isVi
                                    ? "Mức giảm riêng cho xe này (để trống = dùng mức chung)"
                                    : "Custom discount for this car (blank = campaign default)"
                                }
                                className="w-[74px] h-[32px] px-2 text-[12px] bg-[#FAF8F5] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#EA6A1F]"
                              />
                              <div className="text-right min-w-[82px]">
                                <span className="text-[11px] text-[#9CA3AF] line-through mr-1">
                                  ${basePrice}
                                </span>
                                <span className="text-[13px] font-extrabold text-[#047857]">
                                  ${previewPrice}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setModalOpen(false)}
            disabled={saving}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || loadingDetail}
            variant="contained"
            sx={{
              backgroundColor: "var(--color-primary)",
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "var(--color-primary-hover)",
                boxShadow: "none",
              },
            }}
          >
            {saving ? (
              <CircularProgress size={18} color="inherit" />
            ) : editingId ? (
              isVi ? (
                "Cập nhật chiến dịch"
              ) : (
                "Update Campaign"
              )
            ) : isVi ? (
              "Tạo chiến dịch"
            ) : (
              "Create Campaign"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {isVi ? "Xác nhận xóa chiến dịch" : "Delete Campaign"}
        </DialogTitle>
        <DialogContent>
          <p className="text-[13.5px] text-[#4B5563]">
            {isVi
              ? `Bạn có chắc chắn muốn xóa chiến dịch "${deleteTarget?.name}"? Các xe thuộc chiến dịch sẽ quay về giá gốc.`
              : `Are you sure you want to delete "${deleteTarget?.name}"? Assigned cars will revert to regular prices.`}
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            sx={{ textTransform: "none", color: "#596780" }}
          >
            {isVi ? "Hủy" : "Cancel"}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={deleting}
            variant="contained"
            color="error"
            sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}
          >
            {deleting ? (
              <CircularProgress size={18} color="inherit" />
            ) : isVi ? (
              "Xóa chiến dịch"
            ) : (
              "Delete"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminShell>
  );
}
