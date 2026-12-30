"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import ImageCar from "../../public/images/car.png";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Locale } from "@/i18n-config";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { getCookie, setCookie } from "cookies-next";
import { appendQueryString } from "@/utils/helpers";
import { addFavoriteCar, removeFavoriteCar } from "@/services/api/carService";
import { setCarFavoriteStatus, toggleCompareCar } from "@/redux/slice/product";
import Notify from "../Notify";

const CardCar = ({
  list,
  dictionary,
  params,
  onFavoriteChange,
  variant = "default",
  rank,
}: {
  list: DataCardCar;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  isListCategory?: boolean;
  onFavoriteChange?: (carId: number, isFavorite: boolean) => void;
  variant?: "default" | "dark" | "horizontal";
  rank?: number;
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [mounted, setMounted] = useState(false);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const {
    dataPickUpAndDropOff,
    favoriteCarIds,
    favoriteIdsLoaded,
    compareCars,
  } = useSelector((state: RootState) => state.product);

  const isInCompare = mounted && compareCars.some((c) => c.id === list.id);

  const handleToggleCompare = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isInCompare && compareCars.length >= 3) {
      Notify({
        message:
          params.lang === "vi"
            ? "Chỉ có thể so sánh tối đa 3 xe cùng lúc!"
            : "You can compare up to 3 cars at a time!",
        type: "warning",
      });
      return;
    }
    dispatch(toggleCompareCar(list));
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const isFavorite = mounted
    ? favoriteIdsLoaded
      ? favoriteCarIds.includes(list.id)
      : Boolean(list.is_favorite) || favoriteCarIds.includes(list.id)
    : Boolean(list.is_favorite);

  const handleToggleFavorite = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
    e.preventDefault();
    if (isTogglingFavorite) return;

    const accessToken = getCookie("access_token");
    if (!accessToken) {
      Notify({ message: dictionary.pleaseSignInFavorite, type: "warning" });
      const callbackUrl = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      router.push(`/${params.lang}/login?callbackUrl=${callbackUrl}`);
      return;
    }

    const nextFavorite = !isFavorite;
    setIsTogglingFavorite(true);
    dispatch(setCarFavoriteStatus({ carId: list.id, isFavorite: nextFavorite }));

    try {
      const res = nextFavorite
        ? await addFavoriteCar(list.id)
        : await removeFavoriteCar(list.id);
      const confirmedFavorite = res?.is_favorite ?? nextFavorite;
      dispatch(
        setCarFavoriteStatus({
          carId: list.id,
          isFavorite: confirmedFavorite,
        }),
      );
      Notify({
        message: confirmedFavorite
          ? dictionary.addFavoriteSuccess
          : dictionary.removeFavoriteSuccess,
        type: "success",
      });
      onFavoriteChange?.(list.id, confirmedFavorite);
    } catch {
      dispatch(setCarFavoriteStatus({ carId: list.id, isFavorite }));
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  const paymentHref = appendQueryString(`/${params.lang}/payment`, {
    cars_id: list.id,
    pickup_location_id: dataPickUpAndDropOff?.pickup_location_id || undefined,
    pickup_date: dataPickUpAndDropOff?.pickup_date || undefined,
    dropoff_location_id: dataPickUpAndDropOff?.dropoff_location_id || undefined,
    dropoff_date: dataPickUpAndDropOff?.dropoff_date || undefined,
  });

  const carDetailHref = `/${params.lang}/cars/${list.id}`;

  const saveRecentCar = () => {
    const recentCar = getCookie("recent_car");
    if (recentCar) {
      const arr = [...JSON.parse(recentCar)];
      arr.unshift(list);
      setCookie("recent_car", JSON.stringify(arr));
    } else {
      const arrayTemp = [];
      arrayTemp.push(list);
      setCookie("recent_car", JSON.stringify(arrayTemp));
    }
  };

  const activeCampaign = list.active_campaign ?? null;
  const hasSale =
    Boolean(activeCampaign) ||
    (list.sale_price > 0 && list.price > 0 && list.sale_price < list.price);
  const originalPrice = activeCampaign
    ? activeCampaign.original_price
    : list.price;
  const displayPrice = activeCampaign
    ? activeCampaign.campaign_price
    : list.sale_price > 0
      ? list.sale_price
      : list.price;
  const discountPercent =
    !activeCampaign && hasSale
      ? Math.round(((list.price - list.sale_price) / list.price) * 100)
      : 0;
  const campaignBadgeLabel = activeCampaign
    ? activeCampaign.badge_text ||
      (activeCampaign.discount_type === "percent"
        ? `-${activeCampaign.discount_value}%`
        : `-$${activeCampaign.discount_value}`)
    : "";

  const eyebrowText = list.brand ? `${list.brand} · ${list.type}` : list.type;

  const renderActionButtons = (surface: "light" | "dark") => (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={handleToggleCompare}
        aria-label="Compare car"
        title={params.lang === "vi" ? "So sánh xe" : "Compare car"}
        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
          isInCompare
            ? "bg-[#139BA4] border-[#139BA4] text-white"
            : surface === "dark"
              ? "bg-white/10 border-white/15 text-white/80 hover:bg-white/20"
              : "bg-white/90 border-black/[0.08] text-[#6B7280] hover:border-[#139BA4] hover:text-[#139BA4]"
        }`}
      >
        <CompareArrowsIcon style={{ fontSize: 17 }} />
      </button>
      <button
        type="button"
        onClick={handleToggleFavorite}
        disabled={isTogglingFavorite}
        aria-label="Toggle favorite"
        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer disabled:opacity-50 ${
          isFavorite
            ? surface === "dark"
              ? "bg-red-500/20 border-red-400/50 text-red-400"
              : "bg-[#FEF2F2] border-[#FECACA] text-[#EF4444]"
            : surface === "dark"
              ? "bg-white/10 border-white/15 text-white/80 hover:bg-white/20"
              : "bg-white/90 border-black/[0.08] text-[#6B7280] hover:border-red-200 hover:text-[#EF4444]"
        }`}
      >
        {isFavorite ? (
          <FavoriteIcon style={{ fontSize: 17 }} />
        ) : (
          <FavoriteBorderIcon style={{ fontSize: 17 }} />
        )}
      </button>
    </div>
  );

  // =========================================================================
  // Variant 1: Bento Flagship Dark Card (Popular #1)
  // =========================================================================
  if (variant === "dark") {
    return (
      <div
        className="w-full h-full group relative rounded-[28px] overflow-hidden flex flex-col justify-between p-6 sm:p-7 min-h-[420px] shadow-[0_24px_50px_-20px_rgba(22,24,31,0.45)]"
        style={{
          background:
            "radial-gradient(circle at 75% 22%, rgba(234,106,31,0.34) 0%, rgba(234,106,31,0) 48%), radial-gradient(circle at 18% 85%, rgba(19,155,164,0.22) 0%, rgba(19,155,164,0) 50%), #16181F",
        }}
      >
        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA6A1F]/95 text-white text-[12px] font-bold shadow-sm">
              <LocalFireDepartmentIcon style={{ fontSize: 15 }} />
              <span className="truncate">
                {activeCampaign
                  ? campaignBadgeLabel
                  : dictionary.popularFlagshipBadge}
              </span>
            </span>
            {!activeCampaign && hasSale && (
              <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white text-[12px] font-bold">
                -{discountPercent}%
              </span>
            )}
          </div>
          {renderActionButtons("dark")}
        </div>

        {/* Center Image Stage */}
        <Link
          href={carDetailHref}
          onClick={saveRecentCar}
          className="relative my-5 flex items-center justify-center cursor-pointer"
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[82%] h-8 rounded-full car-ground-shadow-dark pointer-events-none" />
          <Image
            src={list.thumbnail_url || ImageCar}
            alt={list.name}
            width={440}
            height={240}
            className="relative z-10 w-full max-h-[210px] object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Bottom Info */}
        <div className="relative z-10">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-white/60 truncate">
            {eyebrowText}
          </p>
          <Link
            href={carDetailHref}
            onClick={saveRecentCar}
            className="mt-1.5 block text-[22px] sm:text-[24px] font-extrabold text-white tracking-tight truncate group-hover:text-[#FDBA74] transition-colors"
            title={list.name}
          >
            {list.name}
          </Link>

          <div className="mt-3.5 flex items-center gap-4 flex-wrap text-[12.5px] font-medium text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <PeopleAltIcon style={{ fontSize: 16 }} />
              {list.capacity} {dictionary.person}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SettingsOutlinedIcon style={{ fontSize: 16 }} />
              {list.steering}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <LocalGasStationIcon style={{ fontSize: 16 }} />
              {list.gasoline}L
            </span>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[28px] sm:text-[30px] font-extrabold text-white leading-none">
                  ${displayPrice}
                </span>
                <span className="text-[12px] font-medium text-white/60">
                  /{dictionary.day}
                </span>
              </div>
              {hasSale && originalPrice > displayPrice && (
                <p className="mt-1 text-[12px] text-white/45 line-through">
                  ${originalPrice}/{dictionary.day}
                </p>
              )}
            </div>

            <Link
              href={paymentHref}
              className="h-11 inline-flex items-center justify-center gap-1.5 px-6 rounded-full bg-gradient-to-r from-[#EA6A1F] to-[#F58238] hover:from-[#D45A14] hover:to-[#EA6A1F] text-white text-[13.5px] font-bold shadow-lg transition-all whitespace-nowrap shrink-0"
            >
              <span>{dictionary.rentalNow}</span>
              <ArrowForwardIcon style={{ fontSize: 16 }} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // Variant 2: Bento Right-Column Compact Horizontal Card (Popular #2-#4)
  // =========================================================================
  if (variant === "horizontal") {
    return (
      <article className="w-full flex-1 group flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-4 sm:p-5 bg-white rounded-[24px] border border-black/[0.06] hover:border-[#EA6A1F]/40 shadow-[0_2px_14px_-8px_rgba(30,36,48,0.08)] hover:shadow-[0_14px_30px_-14px_rgba(234,106,31,0.18)] transition-all duration-300">
        {/* Left Image Stage */}
        <Link
          href={carDetailHref}
          onClick={saveRecentCar}
          className="relative w-full sm:w-[205px] h-[126px] shrink-0 rounded-[16px] bg-[#F4F5F7] flex items-center justify-center p-3 overflow-hidden cursor-pointer"
        >
          {typeof rank === "number" && (
            <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full text-[11.5px] font-bold bg-[#1E2430]/[0.08] text-[#1E2430]">
              #{String(rank).padStart(2, "0")}
            </span>
          )}
          {activeCampaign ? (
            <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11.5px] font-bold text-white bg-[#EA6A1F]">
              <LocalFireDepartmentIcon style={{ fontSize: 12 }} />
              <span>{campaignBadgeLabel}</span>
            </span>
          ) : hasSale ? (
            <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full text-[11.5px] font-bold text-white bg-[#EA6A1F]">
              -{discountPercent}%
            </span>
          ) : null}

          <Image
            src={list.thumbnail_url || ImageCar}
            alt={list.name}
            width={220}
            height={120}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Right Body */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#6B7280] truncate">
                {eyebrowText}
              </p>
              <Link
                href={carDetailHref}
                onClick={saveRecentCar}
                className="mt-0.5 block text-[17px] sm:text-[18px] font-extrabold text-[#1E2430] truncate group-hover:text-[#EA6A1F] transition-colors"
                title={list.name}
              >
                {list.name}
              </Link>
            </div>
            {renderActionButtons("light")}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[12.5px] font-medium text-[#6B7280] flex items-center gap-2 flex-wrap">
              <span>
                {list.capacity} {dictionary.person}
              </span>
              <span className="text-[#D1D5DB]">•</span>
              <span>{list.steering}</span>
              <span className="text-[#D1D5DB]">•</span>
              <span>{list.gasoline}L</span>
            </p>

            <div className="flex items-center gap-3 ml-auto">
              <div className="text-right">
                <div className="flex items-baseline gap-1">
                  <span className="text-[20px] font-extrabold text-[#1E2430] leading-none">
                    ${displayPrice}
                  </span>
                  <span className="text-[12px] font-medium text-[#6B7280]">
                    /{dictionary.day}
                  </span>
                </div>
                {hasSale && originalPrice > displayPrice && (
                  <p className="mt-0.5 text-[11.5px] text-[#9CA3AF] line-through">
                    ${originalPrice}
                  </p>
                )}
              </div>
              <Link
                href={paymentHref}
                aria-label={dictionary.rentalNow}
                title={dictionary.rentalNow}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[#1E2430] group-hover:bg-[#EA6A1F] hover:!bg-[#D45A14] text-white transition-colors shrink-0"
              >
                <ArrowForwardIcon style={{ fontSize: 17 }} />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // =========================================================================
  // Variant 3: Default Editorial Minimalist Card
  // =========================================================================
  return (
    <div className="w-full h-full group">
      <article className="flex flex-col w-full h-full bg-white rounded-[22px] border border-black/[0.06] hover:border-black/[0.12] shadow-[0_2px_12px_-6px_rgba(30,36,48,0.06)] hover:shadow-[0_20px_40px_-18px_rgba(30,36,48,0.16)] hover:-translate-y-1 transition-all duration-300 overflow-hidden">
        {/* Studio Image Stage */}
        <div className="relative w-full h-[182px] sm:h-[188px] bg-[#F4F5F7] overflow-hidden">
          {/* Single top-left sale / campaign badge */}
          {activeCampaign ? (
            <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-bold text-white bg-[#EA6A1F] rounded-full shadow-sm pointer-events-none">
              <LocalFireDepartmentIcon style={{ fontSize: 13 }} />
              <span>{campaignBadgeLabel}</span>
            </span>
          ) : hasSale ? (
            <span className="absolute top-3.5 left-3.5 z-10 px-2.5 py-1 text-[11.5px] font-bold text-white bg-[#EA6A1F] rounded-full shadow-sm pointer-events-none">
              -{discountPercent}%
            </span>
          ) : null}

          {/* Top-right floating actions */}
          <div className="absolute top-3.5 right-3.5 z-10">
            {renderActionButtons("light")}
          </div>

          <Link
            href={carDetailHref}
            onClick={saveRecentCar}
            className="relative w-full h-full flex items-center justify-center p-5 cursor-pointer"
          >
            {/* Ground shadow */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[70%] h-5 rounded-full car-ground-shadow pointer-events-none" />

            <Image
              src={list.thumbnail_url || ImageCar}
              alt={list.name}
              width={280}
              height={160}
              className="relative z-[1] w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Card Body */}
        <div className="flex-1 flex flex-col p-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#6B7280] truncate">
            {eyebrowText}
          </p>
          <Link
            href={carDetailHref}
            onClick={saveRecentCar}
            className="mt-1.5 block text-[17px] sm:text-[18px] font-extrabold text-[#1E2430] tracking-tight truncate group-hover:text-[#EA6A1F] transition-colors"
            title={list.name}
          >
            {list.name}
          </Link>

          {/* Single-line inline specs */}
          <p className="mt-2.5 flex items-center gap-2 flex-wrap text-[12.5px] font-medium text-[#6B7280]">
            <span>
              {list.capacity} {dictionary.person}
            </span>
            <span className="text-[#D1D5DB]">•</span>
            <span>{list.steering}</span>
            <span className="text-[#D1D5DB]">•</span>
            <span>{list.gasoline}L</span>
          </p>

          {/* Price & CTA Footer */}
          <div className="mt-auto pt-5 flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
              <span className="text-[21px] sm:text-[22px] font-extrabold tracking-tight text-[#1E2430] leading-none">
                ${displayPrice}
              </span>
              <span className="text-[12px] font-medium text-[#6B7280]">
                /{dictionary.day}
              </span>
              {hasSale && originalPrice > displayPrice && (
                <span className="text-[12px] text-[#9CA3AF] line-through">
                  ${originalPrice}
                </span>
              )}
            </div>

            <Link
              href={paymentHref}
              className="h-9 inline-flex items-center justify-center gap-1.5 px-4 rounded-full bg-[#1E2430] group-hover:bg-[#EA6A1F] hover:!bg-[#D45A14] text-white text-[12.5px] font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{dictionary.rentalNow}</span>
              <ArrowForwardIcon style={{ fontSize: 15 }} />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
};

export default CardCar;
