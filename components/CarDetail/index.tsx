"use client";

import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { CarDetail } from "@/types/product";
import { Dialog, IconButton, Rating } from "@mui/material";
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
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import CloseIcon from "@mui/icons-material/Close";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import { getCountdownParts } from "../CampaignBanner";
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
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [, setCountdownTick] = useState(0);

  const activeCampaign = productCarDetail?.active_campaign ?? null;

  useEffect(() => {
    if (!activeCampaign?.end_at) return;
    const timer = setInterval(() => setCountdownTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [activeCampaign?.end_at]);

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
    Boolean(activeCampaign) ||
    (Boolean(productCarDetail?.sale_price) &&
      productCarDetail.sale_price > 0 &&
      productCarDetail.sale_price < productCarDetail.price);

  const originalRate = activeCampaign
    ? activeCampaign.original_price
    : (productCarDetail?.price ?? 0);

  const dailyRate = activeCampaign
    ? activeCampaign.campaign_price
    : hasSale
      ? productCarDetail.sale_price
      : (productCarDetail?.price ?? 0);

  const discountPercent =
    originalRate > dailyRate && originalRate > 0
      ? Math.round(((originalRate - dailyRate) / originalRate) * 100)
      : 0;

  const campaignCountdown = activeCampaign?.end_at
    ? getCountdownParts(activeCampaign.end_at)
    : null;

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
          onClick={() => imageSlider && setLightboxOpen(true)}
          className={`${
            thumbnails.length > 1 ? "lg:col-span-9" : "lg:col-span-12"
          } group relative w-full h-[250px] sm:h-[380px] lg:h-[440px] bg-gradient-to-br from-[#FAF8F5] via-white to-[#F3EAE2]/60 rounded-[22px] overflow-hidden shadow-[0_8px_28px_-12px_rgba(30,36,48,0.12)] border border-[#F3E5D8] cursor-zoom-in`}
        >
          {imageSlider && (
            <img
              src={imageSlider}
              alt={
                imageTitle
                  ? `${productCarDetail?.name} - ${imageTitle}`
                  : productCarDetail?.name || "Car image"
              }
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          )}

          {/* Top-left discount & image counter */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            {hasSale && (
              <span className="px-3 py-1 text-[12px] font-extrabold text-white bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] rounded-full shadow-md">
                -{discountPercent}% OFF
              </span>
            )}
            {thumbnails.length > 1 && (
              <span className="px-3 py-1 text-[11.5px] font-bold text-white bg-black/55 backdrop-blur-xs rounded-full">
                {imageActive + 1} / {thumbnails.length}
              </span>
            )}
          </div>

          <span className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 text-[#1E2430] shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomInIcon sx={{ fontSize: "20px" }} />
          </span>

          {(imageTitle || imageContent) && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute left-5 right-5 bottom-5 text-white">
                {imageTitle && (
                  <p className="text-[17px] sm:text-[22px] font-extrabold leading-snug drop-shadow-sm">
                    {imageTitle}
                  </p>
                )}
                {imageContent && (
                  <p className="mt-1 text-[12.5px] sm:text-[14px] text-white/90 leading-relaxed max-w-[540px] line-clamp-2">
                    {imageContent}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {thumbnails.length > 1 && (
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 lg:grid-rows-3 gap-3 lg:h-[440px]">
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
                  className={`relative w-full h-[84px] sm:h-[115px] lg:h-full overflow-hidden rounded-[16px] bg-white transition-all cursor-pointer border-2 ${
                    isActive
                      ? "border-[#EA6A1F] shadow-md opacity-100"
                      : "border-transparent opacity-75 hover:opacity-100 hover:border-[#FADAC1]"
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
        <div className="lg:col-span-8 bg-white rounded-[22px] p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(30,36,48,0.08)] border border-[#F3E5D8]">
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

          {/* Campaign Promotion Box */}
          {activeCampaign && (
            <div className="mt-5 p-4 rounded-[16px] bg-gradient-to-r from-[#FFF3EB] via-[#FFF8F3] to-[#FEF2F2] border border-[#FADAC1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#EA6A1F] text-white text-[11px] font-extrabold">
                    <LocalFireDepartmentIcon sx={{ fontSize: "14px" }} />
                    <span>
                      {activeCampaign.badge_text ||
                        (activeCampaign.discount_type === "percent"
                          ? `-${activeCampaign.discount_value}%`
                          : `-$${activeCampaign.discount_value}`)}
                    </span>
                  </span>
                  <span className="text-[14px] font-extrabold text-[#9A3412]">
                    {activeCampaign.name}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-[#C85312] font-semibold">
                  {isVi
                    ? `Tiết kiệm $${activeCampaign.discount_amount}/ngày khi thuê trong thời gian chiến dịch`
                    : `Save $${activeCampaign.discount_amount}/day during this campaign`}
                </p>
              </div>

              {campaignCountdown && !campaignCountdown.expired && (
                <div className="shrink-0 flex items-center gap-1.5 text-[12px] font-mono font-extrabold">
                  <span className="px-2 py-1 rounded-lg bg-[#1E2430] text-white">
                    {String(campaignCountdown.days).padStart(2, "0")}d
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-[#1E2430] text-white">
                    {String(campaignCountdown.hours).padStart(2, "0")}h
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-[#1E2430] text-white">
                    {String(campaignCountdown.minutes).padStart(2, "0")}m
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-[#EA6A1F] text-white">
                    {String(campaignCountdown.seconds).padStart(2, "0")}s
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Highlight Price */}
          <div className="mt-5 flex items-baseline flex-wrap gap-2.5">
            <span className="text-[28px] sm:text-[32px] font-extrabold text-[#EA6A1F] leading-none">
              ${dailyRate}
            </span>
            <span className="text-[14px] text-[#6B7280] font-semibold">
              / {dictionary.day}
            </span>
            {hasSale && originalRate > dailyRate && (
              <>
                <span className="text-[15px] text-[#9CA3AF] line-through">
                  ${originalRate}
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
        <aside className="lg:col-span-4 lg:sticky lg:top-6 bg-white rounded-[22px] shadow-[0_14px_36px_-12px_rgba(30,36,48,0.14)] border border-[#F3E5D8] overflow-hidden">
          {/* Dark Price Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-[#1E2430] to-[#2B3344] text-white flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-300">
                {isVi ? "Giá thuê ưu đãi" : "Daily Rate"}
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-[28px] font-extrabold text-[#EA6A1F] leading-none">
                  ${dailyRate}
                </span>
                <span className="text-[13px] text-zinc-300 font-semibold">
                  / {dictionary.day}
                </span>
              </div>
            </div>
            {hasSale && originalRate > dailyRate && (
              <div className="text-right">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EA6A1F] text-white text-[11px] font-extrabold">
                  -{discountPercent}%
                </span>
                <p className="mt-1 text-[12px] text-zinc-400 line-through">
                  ${originalRate}/{dictionary.day}
                </p>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6">
            <div>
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

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-[#596780] mb-1">
                  {dictionary.pickUp}
                </label>
                <div className="flex items-center gap-2 h-[40px] px-2.5 bg-[#FAF8F5] border border-zinc-200 rounded-[10px] focus-within:border-[#EA6A1F] focus-within:bg-white">
                  <CalendarTodayOutlinedIcon
                    sx={{
                      fontSize: "14px",
                      color: "#EA6A1F",
                      flexShrink: 0,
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
                    className="flex-1 min-w-0 h-full text-[12.5px] font-semibold text-[#1E2430] bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-[#596780] mb-1">
                  {dictionary.dropOff}
                </label>
                <div className="flex items-center gap-2 h-[40px] px-2.5 bg-[#FAF8F5] border border-zinc-200 rounded-[10px] focus-within:border-[#139BA4] focus-within:bg-white">
                  <CalendarTodayOutlinedIcon
                    sx={{
                      fontSize: "14px",
                      color: "#139BA4",
                      flexShrink: 0,
                    }}
                  />
                  <input
                    type="date"
                    min={pickupDate || todayStr}
                    value={dropoffDate}
                    onChange={(e) => setDropoffDate(e.target.value)}
                    className="flex-1 min-w-0 h-full text-[12.5px] font-semibold text-[#1E2430] bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Booked Dates & Conflict Notice */}
            {bookedRanges.length > 0 && (
              <div className="mt-4 p-3 rounded-[12px] bg-[#FFF8F3] border border-[#FADAC1]">
                <p className="text-[11.5px] font-bold text-[#C85312] mb-1.5">
                  {isVi ? "Lịch xe đã được đặt:" : "Unavailable dates:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {bookedRanges.slice(0, 6).map((r, idx) => (
                    <span
                      key={`${r.pickup_date}-${r.dropoff_date}-${idx}`}
                      className="inline-block px-2 py-0.5 rounded-full bg-white border border-[#FADAC1] text-[11px] font-semibold text-[#9A3412]"
                    >
                      {dayjs(r.pickup_date).format("DD/MM")} –{" "}
                      {dayjs(r.dropoff_date).format("DD/MM/YYYY")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {conflictingRange && (
              <div className="mt-3 p-3 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-[12px] font-medium text-[#B91C1C]">
                {isVi
                  ? `Khoảng ngày bạn chọn bị trùng với lịch đã đặt (${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} – ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}). Vui lòng chọn ngày khác.`
                  : `Selected dates overlap with an existing booking (${dayjs(conflictingRange.pickup_date).format("DD/MM/YYYY")} – ${dayjs(conflictingRange.dropoff_date).format("DD/MM/YYYY")}). Please pick different dates.`}
              </div>
            )}

            {/* Live Estimated Total */}
            <div className="mt-4 p-4 rounded-[14px] bg-[#FFF8F3] border border-[#FADAC1] space-y-1.5">
              <div className="flex items-center justify-between text-[13px] text-[#596780]">
                <span>
                  ${dailyRate} &times; {rentalDays} {dictionary.day}
                </span>
                <span className="font-bold text-[#1E2430]">
                  ${estimatedTotal}
                </span>
              </div>
              <div className="pt-2 border-t border-dashed border-[#FADAC1] flex items-center justify-between">
                <span className="text-[13.5px] font-extrabold text-[#1E2430]">
                  {isVi ? "Tạm tính" : "Estimated Total"}
                </span>
                <span className="text-[22px] font-extrabold text-[#EA6A1F] leading-none">
                  ${estimatedTotal}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(conflictingRange)}
              onClick={redirectPayment}
              className="mt-4 w-full h-[48px] inline-flex items-center justify-center gap-2 text-[14.5px] text-white font-bold bg-gradient-to-r from-[#EA6A1F] to-[#D45A14] hover:from-[#D45A14] hover:to-[#BC4E0F] disabled:opacity-50 disabled:cursor-not-allowed rounded-[12px] shadow-[0_8px_20px_-6px_rgba(234,106,31,0.5)] transition-all cursor-pointer"
            >
              <span>{isVi ? "Tiếp tục đặt xe" : dictionary.rentalNow}</span>
              <ArrowForwardIcon sx={{ fontSize: "17px" }} />
            </button>

            <ul className="mt-5 pt-4 border-t border-zinc-100 space-y-2.5">
              {guarantees.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[12.5px] font-medium text-[#596780]"
                >
                  <CheckCircleOutlineIcon
                    sx={{ fontSize: "17px", color: "#139BA4" }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Gallery Lightbox */}
      <Dialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <div className="relative bg-black flex items-center justify-center min-h-[320px]">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#1E2430] flex items-center justify-center cursor-pointer"
          >
            <CloseIcon sx={{ fontSize: "20px" }} />
          </button>
          {imageSlider && (
            <img
              src={imageSlider}
              alt={productCarDetail?.name || "Car photo"}
              className="max-h-[85vh] max-w-full object-contain"
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
