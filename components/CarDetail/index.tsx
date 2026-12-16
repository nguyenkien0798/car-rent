"use client";

import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { CarDetail } from "@/types/product";
import { IconButton, Rating } from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import LocalGasStationOutlinedIcon from "@mui/icons-material/LocalGasStationOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCookie } from "cookies-next";
import dayjs from "dayjs";
import { appendQueryString } from "@/utils/helpers";
import {
  CarBookedRange,
  addFavoriteCar,
  getCarAvailability,
  removeFavoriteCar,
} from "@/services/api/carService";
import {
  saveDataPickUpAndDropOff,
  setCarFavoriteStatus,
} from "@/redux/slice/product";
import Notify from "../Notify";
import AvailabilityCalendar from "./AvailabilityCalendar";
import LocationsMap from "../LocationsMap";

export default function ProductCarDetail({
  dictionary,
  car_id,
  productCarDetail,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  car_id: string;
  lang: Locale;
  productCarDetail: CarDetail;
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const todayStr = dayjs().format("YYYY-MM-DD");

  const [imageActive, setImageActive] = useState<number>(0);
  const [imageSlider, setImageSlider] = useState<string>(
    productCarDetail?.images?.[0]?.image_url || "",
  );
  const [imageTitle, setImageTitle] = useState<string>(
    productCarDetail?.images?.[0]?.title || "",
  );
  const [imageContent, setImageContent] = useState<string>(
    productCarDetail?.images?.[0]?.content || "",
  );
  const [mounted, setMounted] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const [bookedRanges, setBookedRanges] = useState<CarBookedRange[]>([]);
  const [estimatedKm, setEstimatedKm] = useState<number>(150);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { dataPickUpAndDropOff, favoriteCarIds, favoriteIdsLoaded } =
    useSelector((state: RootState) => state.product);

  const [pickupDate, setPickupDate] = useState<string>(todayStr);
  const [dropoffDate, setDropoffDate] = useState<string>(
    dayjs().add(1, "day").format("YYYY-MM-DD"),
  );

  useEffect(() => {
    if (dataPickUpAndDropOff?.pickup_date) {
      const parsed = dayjs(dataPickUpAndDropOff.pickup_date);
      if (parsed.isValid()) setPickupDate(parsed.format("YYYY-MM-DD"));
    }
    if (dataPickUpAndDropOff?.dropoff_date) {
      const parsed = dayjs(dataPickUpAndDropOff.dropoff_date);
      if (parsed.isValid()) setDropoffDate(parsed.format("YYYY-MM-DD"));
    }
  }, [dataPickUpAndDropOff]);

  const carIdNum = productCarDetail?.id ?? Number(car_id);

  useEffect(() => {
    if (!carIdNum) return;
    let cancelled = false;
    getCarAvailability(carIdNum)
      .then((res) => {
        if (!cancelled) setBookedRanges(res?.booked_ranges ?? []);
      })
      .catch(() => {
        if (!cancelled) setBookedRanges([]);
      });
    return () => {
      cancelled = true;
    };
  }, [carIdNum]);

  const conflictingRange = bookedRanges.find((range) => {
    const startA = dayjs(pickupDate);
    const endA = dayjs(dropoffDate || pickupDate);
    const startB = dayjs(range.pickup_date);
    const endB = dayjs(range.dropoff_date);
    if (
      !startA.isValid() ||
      !endA.isValid() ||
      !startB.isValid() ||
      !endB.isValid()
    ) {
      return false;
    }
    return (
      startA.format("YYYY-MM-DD") <= endB.format("YYYY-MM-DD") &&
      endA.format("YYYY-MM-DD") >= startB.format("YYYY-MM-DD")
    );
  });
  const isFavorite = mounted
    ? favoriteIdsLoaded
      ? favoriteCarIds.includes(carIdNum)
      : Boolean(productCarDetail?.is_favorite) ||
        favoriteCarIds.includes(carIdNum)
    : Boolean(productCarDetail?.is_favorite);

  const handleShareCar = async () => {
    if (typeof window === "undefined") return;
    const shareUrl = window.location.href;
    const shareTitle = `${productCarDetail?.name || "RentGo"} | RentGo`;
    const shareText = isVi
      ? `Xem xe ${productCarDetail?.name || ""} cho thuê trên RentGo`
      : `Check out ${productCarDetail?.name || ""} for rent on RentGo`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      Notify({
        message: isVi ? "Đã sao chép liên kết xe!" : "Car link copied!",
        type: "success",
      });
    } catch {
      // User cancelled native share sheet or clipboard unavailable
    }
  };

  const handleToggleFavorite = async () => {
    if (isTogglingFavorite || !carIdNum) return;

    const accessToken = getCookie("access_token");
    if (!accessToken) {
      Notify({ message: dictionary.pleaseSignInFavorite, type: "warning" });
      const callbackUrl = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      router.push(`/${lang}/login?callbackUrl=${callbackUrl}`);
      return;
    }

    const nextFavorite = !isFavorite;
    setIsTogglingFavorite(true);
    dispatch(setCarFavoriteStatus({ carId: carIdNum, isFavorite: nextFavorite }));

    try {
      const res = nextFavorite
        ? await addFavoriteCar(carIdNum)
        : await removeFavoriteCar(carIdNum);
      const confirmedFavorite = res?.is_favorite ?? nextFavorite;
      dispatch(
        setCarFavoriteStatus({
          carId: carIdNum,
          isFavorite: confirmedFavorite,
        }),
      );
      Notify({
        message: confirmedFavorite
          ? dictionary.addFavoriteSuccess
          : dictionary.removeFavoriteSuccess,
        type: "success",
      });
    } catch {
      dispatch(setCarFavoriteStatus({ carId: carIdNum, isFavorite }));
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  useEffect(() => {
    if (productCarDetail?.images?.length) {
      setImageActive(0);
      setImageSlider(productCarDetail.images[0]?.image_url || "");
      setImageTitle(productCarDetail.images[0]?.title || "");
      setImageContent(productCarDetail.images[0]?.content || "");
    }
  }, [productCarDetail]);

  const redirectPayment = () => {
    if (conflictingRange) {
      Notify({
        message: isVi
          ? `Xe đã được đặt từ ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} đến ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Vui lòng chọn ngày khác.`
          : `This car is already booked from ${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} to ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}. Please choose other dates.`,
        type: "error",
      });
      return;
    }

    const parsedPickup = pickupDate ? dayjs(pickupDate) : dayjs();
    const parsedDropoff = dropoffDate ? dayjs(dropoffDate) : parsedPickup;

    dispatch(
      saveDataPickUpAndDropOff({
        pickup_location_id: dataPickUpAndDropOff?.pickup_location_id || "",
        pickup_date: parsedPickup.toString(),
        dropoff_location_id: dataPickUpAndDropOff?.dropoff_location_id || "",
        dropoff_date: parsedDropoff.toString(),
      }),
    );

    router.push(
      appendQueryString(`/${lang}/payment`, {
        cars_id: car_id,
        pickup_location_id:
          dataPickUpAndDropOff?.pickup_location_id || undefined,
        pickup_date: parsedPickup.toString(),
        dropoff_location_id:
          dataPickUpAndDropOff?.dropoff_location_id || undefined,
        dropoff_date: parsedDropoff.toString(),
      }),
    );
  };

  const hasSale =
    Boolean(productCarDetail?.sale_price) &&
    productCarDetail.sale_price > 0 &&
    productCarDetail.sale_price < productCarDetail.price;

  const discountPercent = hasSale
    ? Math.round(
        ((productCarDetail.price - productCarDetail.sale_price) /
          productCarDetail.price) *
          100,
      )
    : 0;

  const dailyRate = hasSale
    ? productCarDetail.sale_price
    : (productCarDetail?.price ?? 0);

  const rentalDays = (() => {
    const start = dayjs(pickupDate);
    const end = dayjs(dropoffDate);
    if (!start.isValid() || !end.isValid()) return 1;
    const diff = end.diff(start, "day");
    return diff > 0 ? diff : 1;
  })();

  const estimatedTotal = dailyRate * rentalDays;
  const estimatedFuelLiters = Math.round((estimatedKm * 8) / 100);
  const estimatedFuelCost = Number((estimatedFuelLiters * 1.0).toFixed(1));
  const estimatedTripBudget = Number(
    (estimatedTotal + estimatedFuelCost).toFixed(1),
  );

  const specs = [
    {
      label: dictionary.typeCar,
      value: productCarDetail?.car_type || "-",
      icon: (
        <DirectionsCarOutlinedIcon
          sx={{ fontSize: "20px", color: "#EA6A1F" }}
        />
      ),
    },
    {
      label: dictionary.steering,
      value: productCarDetail?.steering || "-",
      icon: (
        <SettingsOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
      ),
    },
    {
      label: dictionary.capacity,
      value: `${productCarDetail?.capacity ?? 0} ${dictionary.person}`,
      icon: (
        <PeopleAltOutlinedIcon sx={{ fontSize: "20px", color: "#139BA4" }} />
      ),
    },
    {
      label: dictionary.gasoline,
      value: `${productCarDetail?.gasoline ?? 0}L`,
      icon: (
        <LocalGasStationOutlinedIcon
          sx={{ fontSize: "20px", color: "#EA6A1F" }}
        />
      ),
    },
  ];

  const isVi = lang === "vi";
  const guarantees = isVi
    ? ["Miễn phí hủy trước 24h", "Hỗ trợ 24/7", "Thanh toán an toàn"]
    : [
        "Free cancellation up to 24h",
        "24/7 customer support",
        "Secure payment",
      ];

  const thumbnails = (productCarDetail?.images || []).slice(0, 3);

  return (
    <div className="px-4 sm:px-6 1xl:px-0 pb-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center flex-wrap gap-1 text-[13px] text-[#6B7280]"
      >
        <Link
          href={`/${lang}`}
          className="hover:text-[var(--color-primary)] transition-colors"
        >
          {isVi ? "Trang chủ" : "Home"}
        </Link>
        <ChevronRightIcon sx={{ fontSize: "16px", color: "#9CA3AF" }} />
        <Link
          href={`/${lang}/category`}
          className="hover:text-[var(--color-primary)] transition-colors"
        >
          {isVi ? "Xe cho thuê" : "Cars"}
        </Link>
        <ChevronRightIcon sx={{ fontSize: "16px", color: "#9CA3AF" }} />
        <span className="font-semibold text-[#2B2D33] truncate max-w-[260px]">
          {productCarDetail?.name}
        </span>
      </nav>

      {/* Top Gallery: Large Image Left + 3 Vertical Thumbnails Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className={`${
            thumbnails.length > 1 ? "lg:col-span-9" : "lg:col-span-12"
          } relative w-full h-[240px] sm:h-[360px] lg:h-[430px] bg-white rounded-[var(--radius-card)] overflow-hidden shadow-sm border border-[#F3E5D8]/70`}
        >
          {imageSlider && (
            <img
              src={imageSlider}
              alt={
                imageTitle
                  ? `${productCarDetail?.name} - ${imageTitle}`
                  : productCarDetail?.name || "Car image"
              }
              className="w-full h-full object-cover"
            />
          )}

          {(imageTitle || imageContent) && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute left-5 right-5 bottom-5 text-white">
                {imageTitle && (
                  <p className="text-[16px] sm:text-[22px] font-bold leading-snug drop-shadow-sm">
                    {imageTitle}
                  </p>
                )}
                {imageContent && (
                  <p className="mt-1 text-[12px] sm:text-[14px] text-white/90 leading-relaxed max-w-[520px] line-clamp-2">
                    {imageContent}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {thumbnails.length > 1 && (
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 lg:grid-rows-3 gap-3 lg:h-[430px]">
            {thumbnails.map((item, index) => {
              const isActive = imageActive === index;
              return (
                <button
                  type="button"
                  key={index}
                  onClick={() => {
                    setImageSlider(item.image_url);
                    setImageTitle(item.title || "");
                    setImageContent(item.content || "");
                    setImageActive(index);
                  }}
                  className={`relative w-full h-[80px] sm:h-[110px] lg:h-full overflow-hidden rounded-[var(--radius-inner)] bg-white transition-all cursor-pointer ${
                    isActive
                      ? "ring-2 ring-[#EA6A1F] ring-offset-2 opacity-100 shadow-sm"
                      : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={
                      item.title ||
                      `${productCarDetail?.name} image ${index + 1}`
                    }
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom 2-Column Layout: Car Info Left + Sticky Booking Card Right */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Car Info */}
        <div className="lg:col-span-8 bg-white rounded-[var(--radius-card)] p-6 sm:p-7 shadow-sm border border-[#F3E5D8]/80">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2 mb-1.5">
                {productCarDetail?.brand && (
                  <span className="px-2.5 py-0.5 text-[12px] font-semibold text-[#139BA4] bg-[#E8F7F8] rounded-full">
                    {productCarDetail.brand}
                  </span>
                )}
                {productCarDetail?.car_type && (
                  <span className="px-2.5 py-0.5 text-[12px] font-semibold text-[#EA6A1F] bg-[#FFF3EB] rounded-full">
                    {productCarDetail.car_type}
                  </span>
                )}
              </div>
              <h1 className="text-[24px] sm:text-[32px] text-[#2B2D33] font-extrabold leading-tight">
                {productCarDetail?.name}
              </h1>
              <div className="mt-2 flex items-center gap-2">
                <Rating
                  name="read-only"
                  value={productCarDetail?.avg_rating ?? 0}
                  precision={0.5}
                  size="small"
                  readOnly
                />
                <span className="text-[13px] text-[#596780] font-medium">
                  {productCarDetail?.avg_rating
                    ? `${Number(productCarDetail.avg_rating).toFixed(1)} • `
                    : ""}
                  {dictionary.reviewer}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <IconButton
                onClick={handleShareCar}
                aria-label={isVi ? "Chia sẻ xe" : "Share car"}
                title={isVi ? "Chia sẻ xe" : "Share car"}
                sx={{
                  border: "1px solid var(--color-border-accent)",
                  width: "42px",
                  height: "42px",
                }}
              >
                <ShareOutlinedIcon sx={{ color: "#139BA4", fontSize: "20px" }} />
              </IconButton>

              <IconButton
                onClick={handleToggleFavorite}
                disabled={isTogglingFavorite}
                aria-label="Toggle favorite"
                sx={{
                  border: "1px solid var(--color-border-accent)",
                  width: "42px",
                  height: "42px",
                }}
              >
                {isFavorite ? (
                  <FavoriteIcon sx={{ color: "#EF4444", fontSize: "20px" }} />
                ) : (
                  <FavoriteBorderIcon
                    sx={{ color: "#90A3BF", fontSize: "20px" }}
                  />
                )}
              </IconButton>
            </div>
          </div>

          {/* Highlight Price */}
          <div className="mt-5 flex items-baseline flex-wrap gap-2.5">
            <span className="text-[28px] sm:text-[32px] font-extrabold text-[#EA6A1F] leading-none">
              $
              {hasSale ? productCarDetail.sale_price : productCarDetail?.price}
            </span>
            <span className="text-[14px] text-[#6B7280] font-semibold">
              / {dictionary.day}
            </span>
            {hasSale && (
              <>
                <span className="text-[15px] text-[#9CA3AF] line-through">
                  ${productCarDetail.price}
                </span>
                <span className="px-2.5 py-0.5 text-[12px] font-bold text-white bg-[#EA6A1F] rounded-full">
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          {/* Specs Grid */}
          <div className="mt-6 pt-6 border-t border-zinc-100">
            <h2 className="text-[16px] font-bold text-[#2B2D33] mb-4">
              {isVi ? "Thông tin xe" : "Car Specifications"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center gap-2.5 p-3 bg-[#FAF8F5] rounded-[var(--radius-inner)] border border-[#F3EAE2]"
                >
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0">
                    {spec.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6B7280] font-medium truncate">
                      {spec.label}
                    </p>
                    <p className="text-[13px] text-[#2B2D33] font-bold truncate">
                      {spec.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          {productCarDetail?.description && (
            <div className="mt-6 pt-6 border-t border-zinc-100">
              <h2 className="text-[16px] font-bold text-[#2B2D33] mb-2.5">
                {isVi ? "Mô tả" : "Description"}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#596780] leading-relaxed">
                {productCarDetail.description}
              </p>
            </div>
          )}

          {/* Trip Fuel & Cost Estimator */}
          <div className="mt-6 pt-6 border-t border-zinc-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-[16px] font-bold text-[#2B2D33]">
                {isVi
                  ? "Ước tính chi phí chuyến đi"
                  : "Trip Cost & Fuel Estimator"}
              </h2>
              <span className="text-[12px] font-semibold text-[#139BA4] bg-[#E8F7F8] px-2.5 py-0.5 rounded-full">
                {estimatedKm} km &bull; {rentalDays} {dictionary.day}
              </span>
            </div>

            <div className="p-4 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-[13px] mb-1.5">
                  <span className="font-medium text-[#596780]">
                    {isVi ? "Quãng đường dự kiến:" : "Estimated distance:"}
                  </span>
                  <span className="font-bold text-[#2B2D33]">
                    {estimatedKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={25}
                  value={estimatedKm}
                  onChange={(e) => setEstimatedKm(Number(e.target.value))}
                  className="w-full accent-[#EA6A1F] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#9CA3AF]">
                  <span>0 km</span>
                  <span>500 km</span>
                  <span>1,000 km</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#EFE3D7]">
                <div className="p-2.5 rounded-xl bg-white border border-[#F3EAE2]">
                  <p className="text-[11px] text-[#6B7280]">
                    {isVi ? "Tiền thuê xe" : "Car Rental"}
                  </p>
                  <p className="text-[15px] font-bold text-[#2B2D33]">
                    ${estimatedTotal}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#F3EAE2]">
                  <p className="text-[11px] text-[#6B7280]">
                    {isVi
                      ? `Nhiên liệu (~${estimatedFuelLiters}L)`
                      : `Est. Fuel (~${estimatedFuelLiters}L)`}
                  </p>
                  <p className="text-[15px] font-bold text-[#139BA4]">
                    ~${estimatedFuelCost}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FFF3EB] border border-[#FADAC1]">
                  <p className="text-[11px] text-[#9A3412] font-semibold">
                    {isVi ? "Tổng dự kiến" : "Est. Trip Total"}
                  </p>
                  <p className="text-[16px] font-extrabold text-[#EA6A1F]">
                    ~${estimatedTripBudget}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pickup & Drop-off Locations Map */}
          <div className="mt-6 pt-6 border-t border-zinc-100">
            <LocationsMap
              isVi={isVi}
              selectedLocationId={dataPickUpAndDropOff?.pickup_location_id}
            />
          </div>
        </div>

        {/* Right: Sticky Booking Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6 bg-white rounded-[var(--radius-card)] p-6 shadow-md border border-[#F3E5D8]">
          <h2 className="text-[18px] font-bold text-[#2B2D33]">
            {isVi ? "Đặt xe ngay" : "Book this car"}
          </h2>

          <div className="mt-4">
            <AvailabilityCalendar
              pickupDate={pickupDate}
              dropoffDate={dropoffDate}
              bookedRanges={bookedRanges}
              isVi={isVi}
              onSelectRange={(nextPickup, nextDropoff) => {
                setPickupDate(nextPickup);
                setDropoffDate(nextDropoff);
              }}
            />
          </div>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1.5">
                {dictionary.pickUp}
              </label>
              <div className="relative flex items-center">
                <CalendarTodayOutlinedIcon
                  sx={{
                    fontSize: "15px",
                    color: "#6B7280",
                    position: "absolute",
                    left: "12px",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="date"
                  min={todayStr}
                  value={pickupDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPickupDate(val);
                    if (dropoffDate && val > dropoffDate) {
                      setDropoffDate(val);
                    }
                  }}
                  className="w-full h-[40px] pl-9 pr-3 text-[13px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#596780] mb-1.5">
                {dictionary.dropOff}
              </label>
              <div className="relative flex items-center">
                <CalendarTodayOutlinedIcon
                  sx={{
                    fontSize: "15px",
                    color: "#6B7280",
                    position: "absolute",
                    left: "12px",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="date"
                  min={pickupDate || todayStr}
                  value={dropoffDate}
                  onChange={(e) => setDropoffDate(e.target.value)}
                  className="w-full h-[40px] pl-9 pr-3 text-[13px] text-[#2B2D33] bg-[#FAF8F5] border border-zinc-200 rounded-[var(--radius-input)] focus:outline-none focus:border-[#EA6A1F]"
                />
              </div>
            </div>
          </div>

          {/* Booked Dates & Conflict Notice */}
          {bookedRanges.length > 0 && (
            <div className="mt-4 p-3 rounded-[var(--radius-inner)] bg-[#FFF8F3] border border-[#FADAC1]">
              <p className="text-[12px] font-semibold text-[#C85312] mb-1.5">
                {isVi ? "Lịch xe đã được đặt:" : "Unavailable dates:"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {bookedRanges.slice(0, 6).map((r, idx) => (
                  <span
                    key={`${r.pickup_date}-${r.dropoff_date}-${idx}`}
                    className="inline-block px-2 py-0.5 rounded-full bg-white border border-[#FADAC1] text-[11px] font-medium text-[#9A3412]"
                  >
                    {dayjs(r.pickup_date).format("DD/MM")} –{" "}
                    {dayjs(r.dropoff_date).format("DD/MM/YYYY")}
                  </span>
                ))}
              </div>
            </div>
          )}

          {conflictingRange && (
            <div className="mt-3 p-3 rounded-[var(--radius-inner)] bg-[#FEF2F2] border border-[#FECACA] text-[12px] font-medium text-[#B91C1C]">
              {isVi
                ? `Khoảng ngày bạn chọn bị trùng với lịch đã đặt (${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} – ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}). Vui lòng chọn ngày khác.`
                : `Selected dates overlap with an existing booking (${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} – ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}). Please pick different dates.`}
            </div>
          )}

          {/* Live Estimated Total */}
          <div className="mt-4 p-3.5 rounded-[var(--radius-inner)] bg-[#FAF8F5] border border-[#F3EAE2] space-y-1.5">
            <div className="flex items-center justify-between text-[13px] text-[#596780]">
              <span>
                ${dailyRate} &times; {rentalDays} {dictionary.day}
              </span>
              <span className="font-semibold text-[#2B2D33]">
                ${estimatedTotal}
              </span>
            </div>
            <div className="pt-1.5 border-t border-[#EFE3D7] flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#2B2D33]">
                {isVi ? "Tạm tính" : "Estimated Total"}
              </span>
              <span className="text-[18px] font-extrabold text-[#EA6A1F]">
                ${estimatedTotal}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(conflictingRange)}
            onClick={redirectPayment}
            className="mt-4 w-full h-[42px] inline-flex items-center justify-center gap-2 text-[length:var(--font-size-btn)] text-white font-semibold bg-[#EA6A1F] hover:bg-[#D45A14] disabled:opacity-50 disabled:cursor-not-allowed rounded-[var(--radius-btn)] shadow-sm transition-colors cursor-pointer"
          >
            <span>{isVi ? "Tiếp tục đặt xe" : dictionary.rentalNow}</span>
            <ArrowForwardIcon sx={{ fontSize: "16px" }} />
          </button>

          <ul className="mt-5 pt-4 border-t border-zinc-100 space-y-2.5">
            {guarantees.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-[13px] text-[#596780]"
              >
                <CheckCircleOutlineIcon
                  sx={{ fontSize: "17px", color: "#139BA4" }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
