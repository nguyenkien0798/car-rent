"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import AttachMoneyOutlinedIcon from "@mui/icons-material/AttachMoneyOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Locale } from "@/i18n-config";
import Notify from "@/components/Notify";
import AppInput from "@/components/common/AppInput";
import AppSelect from "@/components/common/AppSelect";
import { getCarTags, getCars } from "@/services/api/carService";
import {
  CarForEdit,
  CarPayload,
  LocationOption,
  createCar,
  deleteCar,
  getCarForEdit,
  getLocations,
  updateCar,
  uploadCarImage,
} from "@/services/api/adminCarService";
import { DataCardCar, FilterTag } from "@/types/product";

const PAGE_SIZE = 10;

const labels = {
  en: {
    title: "Manage cars",
    add: "Add car",
    edit: "Edit car",
    name: "Name",
    brand: "Brand",
    description: "Description",
    thumbnail: "Thumbnail URL (or upload)",
    upload: "Upload",
    steering: "Steering",
    gasoline: "Gasoline",
    capacity: "Capacity",
    price: "Price",
    salePrice: "Sale price",
    type: "Car type",
    location: "Location",
    popular: "Popular",
    recommended: "Recommended",
    images: "Images",
    addImage: "Add image",
    imageUrl: "Image URL",
    imageTitle: "Title",
    imageContent: "Content",
    save: "Save",
    cancel: "Cancel",
    remove: "Remove",
    confirmDelete: "Delete this car?",
    saved: "Saved successfully",
    deleted: "Deleted successfully",
    empty: "No cars",
    actions: "Actions",
  },
  vi: {
    title: "Quản lý xe",
    add: "Thêm xe",
    edit: "Sửa xe",
    name: "Tên xe",
    brand: "Hãng xe",
    description: "Mô tả",
    thumbnail: "Link ảnh đại diện (hoặc tải lên)",
    upload: "Tải lên",
    steering: "Hộp số",
    gasoline: "Nhiên liệu",
    capacity: "Số chỗ",
    price: "Giá",
    salePrice: "Giá khuyến mãi",
    type: "Loại xe",
    location: "Địa điểm",
    popular: "Phổ biến",
    recommended: "Đề xuất",
    images: "Hình ảnh",
    addImage: "Thêm ảnh",
    imageUrl: "Link ảnh",
    imageTitle: "Tiêu đề",
    imageContent: "Nội dung",
    save: "Lưu",
    cancel: "Hủy",
    remove: "Xóa",
    confirmDelete: "Xóa xe này?",
    saved: "Lưu thành công",
    deleted: "Xóa thành công",
    empty: "Chưa có xe",
    actions: "Thao tác",
  },
} as const;

const emptyForm: CarPayload = {
  name: "",
  brand: "",
  description: "",
  thumbnail_url: "",
  steering: "Automatic",
  gasoline: 0,
  capacity: 4,
  price: 0,
  sale_price: 0,
  car_type_id: 0,
  location_id: 0,
  is_popular: false,
  is_recommended: false,
  images: [],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const errorMessage = (error: any) =>
  error?.response?.data?.message || error?.message || "Error";

export default function CarsAdmin({ lang }: { lang: Locale }) {
  const t = labels[lang] ?? labels.en;
  const router = useRouter();
  const { user, isLoadingUser } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role?.toLowerCase() === "admin";

  useEffect(() => {
    if (!isLoadingUser && user && !isAdmin) {
      router.replace(`/${lang}/`);
    }
  }, [isLoadingUser, user, isAdmin, lang, router]);

  const [cars, setCars] = useState<DataCardCar[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [tags, setTags] = useState<FilterTag>();
  const [locations, setLocations] = useState<LocationOption[]>([]);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CarPayload>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadCars = useCallback(async () => {
    try {
      const list = await getCars({ limit: PAGE_SIZE, offset: page }, lang);
      setCars(list.items ?? []);
      setTotal(list.pagination?.total ?? 0);
    } catch (error) {
      Notify({ message: errorMessage(error), type: "error" });
    }
  }, [page, lang]);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  useEffect(() => {
    getCarTags(lang)
      .then(setTags)
      .catch((error) =>
        Notify({ message: errorMessage(error), type: "error" }),
      );
    getLocations()
      .then(setLocations)
      .catch((error) =>
        Notify({ message: errorMessage(error), type: "error" }),
      );
  }, [lang]);

  const setField = <K extends keyof CarPayload>(key: K, value: CarPayload[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      car_type_id: tags?.types[0]?.id ?? 0,
      location_id: locations[0]?.id ?? 0,
    });
    setOpen(true);
  };

  const openEdit = async (id: number) => {
    try {
      const car: CarForEdit = await getCarForEdit(id);
      const typeId =
        car.car_type_id ??
        tags?.types.find((item) => item.name === car.car_type)?.id ??
        0;
      setEditingId(id);
      setForm({
        name: car.name,
        brand: car.brand ?? "",
        description: car.description ?? "",
        thumbnail_url: car.thumbnail_url ?? car.images?.[0]?.image_url ?? "",
        steering: car.steering,
        gasoline: car.gasoline,
        capacity: car.capacity,
        price: car.price,
        sale_price: car.sale_price,
        car_type_id: typeId,
        location_id: car.location_id ?? car.location ?? 0,
        is_popular: car.is_popular ?? false,
        is_recommended: car.is_recommended ?? false,
        images: (car.images ?? []).map((image, index) => ({
          image_url: image.image_url,
          title: image.title ?? "",
          content: image.content ?? "",
          sort_order: image.sort_order ?? index + 1,
        })),
      });
      setOpen(true);
    } catch (error) {
      Notify({ message: errorMessage(error), type: "error" });
    }
  };

  const handleUpload = async (
    file: File | undefined,
    onDone: (path: string) => void,
  ) => {
    if (!file) return;
    try {
      onDone(await uploadCarImage(file));
    } catch (error) {
      Notify({ message: errorMessage(error), type: "error" });
    }
  };

  const setImage = (
    index: number,
    key: "image_url" | "title" | "content",
    value: string,
  ) =>
    setField(
      "images",
      form.images.map((image, i) =>
        i === index ? { ...image, [key]: value } : image,
      ),
    );

  const addImage = () =>
    setField("images", [
      ...form.images,
      {
        image_url: "",
        title: "",
        content: "",
        sort_order: form.images.length + 1,
      },
    ]);

  const removeImage = (index: number) =>
    setField(
      "images",
      form.images
        .filter((_, i) => i !== index)
        .map((image, i) => ({ ...image, sort_order: i + 1 })),
    );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId === null) {
        await createCar(form);
      } else {
        await updateCar(editingId, form);
      }
      Notify({ message: t.saved, type: "success" });
      setOpen(false);
      loadCars();
    } catch (error) {
      Notify({ message: errorMessage(error), type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(t.confirmDelete)) return;
    try {
      await deleteCar(id);
      Notify({ message: t.deleted, type: "success" });
      if (cars.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        loadCars();
      }
    } catch (error) {
      Notify({ message: errorMessage(error), type: "error" });
    }
  };

  const numberField = (
    label: string,
    key: "gasoline" | "capacity" | "price" | "sale_price",
  ) => (
    <AppInput
      fieldLabel={label}
      type="number"
      value={form[key]}
      onChange={(e) => setField(key, Number(e.target.value))}
      inputProps={{ min: 0 }}
      required
    />
  );

  const isVi = lang === "vi";
  const kpiCards = [
    {
      label: isVi ? "Tổng số xe" : "Total Cars",
      value: total,
      icon: (
        <DirectionsCarOutlinedIcon sx={{ fontSize: "22px", color: "#EA6A1F" }} />
      ),
      bg: "bg-[#FFF3EB]",
    },
    {
      label: isVi ? "Loại xe" : "Car Types",
      value: tags?.types?.length ?? 0,
      icon: (
        <CategoryOutlinedIcon sx={{ fontSize: "22px", color: "#139BA4" }} />
      ),
      bg: "bg-[#E8F7F8]",
    },
    {
      label: isVi ? "Hãng xe" : "Brands",
      value: tags?.brands?.length ?? 0,
      icon: (
        <StorefrontOutlinedIcon sx={{ fontSize: "22px", color: "#EA6A1F" }} />
      ),
      bg: "bg-[#FFF3EB]",
    },
    {
      label: isVi ? "Giá cao nhất / ngày" : "Max Price / Day",
      value: `$${tags?.price_range?.max ?? 0}`,
      icon: (
        <AttachMoneyOutlinedIcon sx={{ fontSize: "22px", color: "#139BA4" }} />
      ),
      bg: "bg-[#E8F7F8]",
    },
  ];

  if (isLoadingUser || !isAdmin) {
    return (
      <div className="flex flex-col lg:flex-row gap-6 animate-pulse">
        <div className="w-full lg:w-[240px] h-[220px] rounded-[var(--radius-card)] bg-[#1E2430]/80 shrink-0" />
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

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Dark Admin Sidebar */}
      <aside className="w-full lg:w-[240px] shrink-0 bg-[#1E2430] text-white rounded-[var(--radius-card)] p-5 shadow-md lg:sticky lg:top-6">
        <div className="pb-4 mb-4 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-[1.5px] text-zinc-400 font-semibold">
            Admin Panel
          </p>
          <p className="mt-1 text-[18px] font-extrabold">
            DRIVE<span className="text-[#EA6A1F]">X</span>
          </p>
        </div>

        <nav className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar">
          <Link
            href={`/${lang}/admin/cars`}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-input)] bg-[#EA6A1F] text-white text-[14px] font-semibold shrink-0"
          >
            <DirectionsCarOutlinedIcon sx={{ fontSize: "19px" }} />
            <span>{t.title}</span>
          </Link>
          <Link
            href={`/${lang}/orders`}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-input)] text-zinc-300 hover:bg-white/10 hover:text-white text-[14px] font-medium transition-colors shrink-0"
          >
            <ReceiptLongOutlinedIcon sx={{ fontSize: "19px" }} />
            <span>{isVi ? "Đơn thuê" : "Orders"}</span>
          </Link>
          <Link
            href={`/${lang}`}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-input)] text-zinc-300 hover:bg-white/10 hover:text-white text-[14px] font-medium transition-colors shrink-0"
          >
            <HomeOutlinedIcon sx={{ fontSize: "19px" }} />
            <span>{isVi ? "Về trang chủ" : "Back to Home"}</span>
          </Link>
        </nav>
      </aside>

      {/* Main Dashboard Area */}
      <div className="flex-1 min-w-0 w-full space-y-6">
        {/* KPI Overview Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-4 sm:p-5 flex items-center gap-3.5"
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
                <p className="text-[20px] sm:text-[22px] font-extrabold text-[#2B2D33]">
                  {card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Cars Table Card */}
        <div className="bg-white rounded-[var(--radius-card)] border border-[#F3E5D8] shadow-sm p-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#2B2D33]">
              {t.title}
            </h1>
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
            "&:hover": { backgroundColor: "var(--color-primary-hover)", boxShadow: "none" },
          }}
        >
          {t.add}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell />
              <TableCell>{t.name}</TableCell>
              <TableCell>{t.brand}</TableCell>
              <TableCell>{t.type}</TableCell>
              <TableCell>{t.capacity}</TableCell>
              <TableCell>{t.price}</TableCell>
              <TableCell>{t.salePrice}</TableCell>
              <TableCell align="right">{t.actions}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cars.map((car) => (
              <TableRow key={car.id} hover>
                <TableCell>{car.id}</TableCell>
                <TableCell>
                  {car.thumbnail_url && (
                    <img
                      src={car.thumbnail_url}
                      alt={car.name}
                      className="w-[64px] h-[40px] object-contain"
                    />
                  )}
                </TableCell>
                <TableCell>{car.name}</TableCell>
                <TableCell>{car.brand || "-"}</TableCell>
                <TableCell>{car.type}</TableCell>
                <TableCell>{car.capacity}</TableCell>
                <TableCell>${car.price}</TableCell>
                <TableCell>
                  {car.sale_price ? `$${car.sale_price}` : "-"}
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    aria-label={t.edit}
                    onClick={() => openEdit(car.id)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    aria-label={t.remove}
                    color="error"
                    onClick={() => handleDelete(car.id)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {cars.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  {t.empty}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {total > PAGE_SIZE && (
        <div className="flex justify-center mt-4">
          <Pagination
            count={Math.ceil(total / PAGE_SIZE)}
            page={page}
            onChange={(_, value) => setPage(value)}
          />
        </div>
      )}

      <Dialog
        open={open}
        onClose={() => !saving && setOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "14px" },
        }}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontWeight: 700, color: "#1A202C" }}>
            {editingId === null ? t.add : t.edit}
          </DialogTitle>
          <DialogContent dividers className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AppInput
                fieldLabel={t.name}
                placeholder={t.name}
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                required
              />
              <AppInput
                fieldLabel={t.brand}
                placeholder="Toyota, Honda, BMW..."
                value={form.brand}
                onChange={(e) => setField("brand", e.target.value)}
                required
              />
            </div>
            <AppInput
              fieldLabel={t.description}
              placeholder={t.description}
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              multiline
              minRows={2}
            />

            <div className="flex gap-2 items-end">
              <AppInput
                fieldLabel={t.thumbnail}
                placeholder="https://... or /uploads/..."
                value={form.thumbnail_url}
                onChange={(e) => setField("thumbnail_url", e.target.value)}
                required
              />
              <Button
                variant="outlined"
                component="label"
                sx={{
                  height: "46px",
                  borderRadius: "var(--radius-input)",
                  borderColor: "var(--color-primary)",
                  color: "var(--color-primary)",
                  textTransform: "none",
                  fontWeight: 600,
                  flexShrink: 0,
                  px: 2.5,
                }}
              >
                {t.upload}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) =>
                    handleUpload(e.target.files?.[0], (path) =>
                      setField("thumbnail_url", path),
                    )
                  }
                />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AppSelect
                fieldLabel={t.steering}
                value={form.steering}
                onChange={(e) => setField("steering", e.target.value)}
                options={[
                  { value: "Automatic", label: "Automatic" },
                  { value: "Manual", label: "Manual" },
                ]}
              />
              {numberField(t.gasoline, "gasoline")}
              {numberField(t.capacity, "capacity")}
              {numberField(t.price, "price")}
              {numberField(t.salePrice, "sale_price")}
              <AppSelect
                fieldLabel={t.type}
                value={form.car_type_id}
                onChange={(e) =>
                  setField("car_type_id", Number(e.target.value))
                }
                required
                options={(tags?.types ?? []).map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
              />
              <AppSelect
                fieldLabel={t.location}
                value={form.location_id}
                onChange={(e) =>
                  setField("location_id", Number(e.target.value))
                }
                required
                options={locations.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
              />
            </div>

            <div className="flex gap-4">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.is_popular}
                    onChange={(e) => setField("is_popular", e.target.checked)}
                    sx={{
                      color: "#90A3BF",
                      "&.Mui-checked": { color: "var(--color-primary)" },
                    }}
                  />
                }
                label={t.popular}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.is_recommended}
                    onChange={(e) =>
                      setField("is_recommended", e.target.checked)
                    }
                    sx={{
                      color: "#90A3BF",
                      "&.Mui-checked": { color: "var(--color-primary)" },
                    }}
                  />
                }
                label={t.recommended}
              />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <strong className="text-[14px] text-[#1A202C]">
                  {t.images}
                </strong>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={addImage}
                  sx={{
                    color: "var(--color-primary)",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  {t.addImage}
                </Button>
              </div>
              {form.images.map((image, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <AppInput
                    placeholder={t.imageUrl}
                    value={image.image_url}
                    onChange={(e) =>
                      setImage(index, "image_url", e.target.value)
                    }
                    required
                  />
                  <AppInput
                    placeholder={t.imageTitle}
                    value={image.title}
                    onChange={(e) => setImage(index, "title", e.target.value)}
                  />
                  <AppInput
                    placeholder={t.imageContent}
                    value={image.content}
                    onChange={(e) => setImage(index, "content", e.target.value)}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    sx={{
                      height: "46px",
                      borderRadius: "var(--radius-input)",
                      borderColor: "var(--color-primary)",
                      color: "var(--color-primary)",
                      textTransform: "none",
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {t.upload}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        handleUpload(e.target.files?.[0], (path) =>
                          setImage(index, "image_url", path),
                        )
                      }
                    />
                  </Button>
                  <IconButton
                    aria-label={t.remove}
                    color="error"
                    onClick={() => removeImage(index)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </div>
              ))}
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setOpen(false)}
              disabled={saving}
              sx={{
                color: "#596780",
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "var(--radius-input)",
              }}
            >
              {t.cancel}
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                backgroundColor: "var(--color-primary)",
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "var(--radius-input)",
                px: 3,
                boxShadow: "none",
                "&:hover": { backgroundColor: "var(--color-primary-hover)", boxShadow: "none" },
              }}
            >
              {t.save}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
