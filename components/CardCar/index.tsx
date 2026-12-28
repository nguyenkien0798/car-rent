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
import {
  setCarFavoriteStatus,
  toggleCompareCar,
} from "@/redux/slice/product";
import Notify from "../Notify";

const CardCar = ({
  list,
  dictionary,
  params,
  onFavoriteChange,
}: {
  list: DataCardCar;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  isListCategory?: boolean;
  onFavoriteChange?: (carId: number, isFavorite: boolean) => void;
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
    pickup_location_id:
      dataPickUpAndDropOff?.pickup_location_id || undefined,
    pickup_date: dataPickUpAndDropOff?.pickup_date || undefined,
    dropoff_location_id:
      dataPickUpAndDropOff?.dropoff_location_id || undefined,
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

  return (
    <div className="w-full h-full group">
      <div className="flex flex-col w-full h-full bg-white rounded-[20px] border border-[#F3E5D8] hover:border-[#EA6A1F]/60 shadow-[0_4px_20px_-8px_rgba(30,36,48,0.08)] hover:shadow-[0_16px_36px_-12px_rgba(234,106,31,0.18)] hover:-translate-y-1 transition-all duration-300 overflow-hidden">
        {/* Image Stage */}
        <Link
          href={carDetailHref}
          onClick={saveRecentCar}
          className="relative w-full h-[178px] sm:h-[190px] bg-gradient-to-b from-[#FAF8F5] via-[#FDFBF8] to-white flex items-center justify-center p-4 overflow-hidden cursor-pointer"
        >
          {/* Top-left badges */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 flex-wrap max-w-[72%]">
            {activeCampaign ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-extrabold text-white bg-gradient-to-r from-[#DC2626] via-[#EA6A1F] to-[#F59E0B] rounded-full shadow-sm">
                <LocalFireDepartmentIcon sx={{ fontSize: "13px" }} />
                <span>{campaignBadgeLabel}</span>
              </span>
            ) : hasSale ? (
              <span className="px-2.5 py-0.5 text-[11px] font-extrabold text-white bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] rounded-full shadow-xs">
                -{discountPercent}%
              </span>
            ) : null}
            {list.brand && (
              <span className="px-2.5 py-0.5 text-[11px] font-bold text-[#0E7C84] bg-white/95 border border-[#D4EFF1] rounded-full shadow-xs">
                {list.brand}
              </span>
            )}
          </div>

          {/* Top-right floating actions */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleCompare}
              aria-label="Compare car"
              title={params.lang === "vi" ? "So sánh xe" : "Compare car"}
              className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-xs transition-all cursor-pointer ${
                isInCompare
                  ? "bg-[#139BA4] border-[#139BA4] text-white"
                  : "bg-white/95 border-[#EFE3D7] text-[#6B7280] hover:border-[#139BA4] hover:text-[#139BA4]"
              }`}
            >
              <CompareArrowsIcon sx={{ fontSize: "17px" }} />
            </button>
            <button
              type="button"
              onClick={handleToggleFavorite}
              disabled={isTogglingFavorite}
              aria-label="Toggle favorite"
              className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-xs transition-all cursor-pointer disabled:opacity-50 ${
                isFavorite
                  ? "bg-[#FEF2F2] border-[#FECACA] text-[#EF4444]"
                  : "bg-white/95 border-[#EFE3D7] text-[#6B7280] hover:border-red-300 hover:text-[#EF4444]"
              }`}
            >
              {isFavorite ? (
                <FavoriteIcon sx={{ fontSize: "17px" }} />
              ) : (
                <FavoriteBorderIcon sx={{ fontSize: "17px" }} />
              )}
            </button>
          </div>

          <Image
            src={list.thumbnail_url || ImageCar}
            alt={list.name}
            width={280}
            height={160}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_12px_14px_rgba(30,36,48,0.12)]"
          />
        </Link>

        {/* Card Body */}
        <div className="flex-1 flex flex-col px-4 sm:px-5 pb-4 sm:pb-5 pt-2">
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-0.5 text-[11px] text-[#C85312] bg-[#FFF3EB] font-bold rounded-full">
              {list.type}
            </span>
            <Link
              href={carDetailHref}
              onClick={saveRecentCar}
              className="mt-1.5 block text-[17px] sm:text-[18px] font-extrabold text-[#1E2430] group-hover:text-[#EA6A1F] transition-colors truncate"
              title={list.name}
            >
              {list.name}
            </Link>
          </div>

          {/* 3-Column Spec Pills */}
          <div className="mt-3.5 grid grid-cols-3 gap-1.5">
            <div className="flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] bg-[#FAF8F5] border border-[#F3EAE2] text-[#4B5563]">
              <LocalGasStationIcon sx={{ color: "#EA6A1F", fontSize: "15px" }} />
              <span className="font-semibold text-[11.5px] truncate">
                {list.gasoline}L
              </span>
            </div>
            <div className="flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] bg-[#FAF8F5] border border-[#F3EAE2] text-[#4B5563]">
              <SettingsOutlinedIcon sx={{ color: "#6B7280", fontSize: "15px" }} />
              <span className="font-semibold text-[11.5px] truncate">
                {list.steering}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] bg-[#FAF8F5] border border-[#F3EAE2] text-[#4B5563]">
              <PeopleAltIcon sx={{ color: "#139BA4", fontSize: "15px" }} />
              <span className="font-semibold text-[11.5px] truncate">
                {list.capacity} {dictionary.person}
              </span>
            </div>
          </div>

          {/* Price & CTA Footer */}
          <div className="mt-auto pt-4 mt-4 border-t border-dashed border-[#EFE3D7] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <span className="text-[20px] font-extrabold text-[#1E2430] leading-none">
                  ${displayPrice}
                </span>
                <span className="text-[12px] font-semibold text-[#9CA3AF]">
                  /{dictionary.day}
                </span>
              </div>
              {hasSale && originalPrice > displayPrice && (
                <p className="mt-0.5 text-[11.5px] text-[#9CA3AF] line-through">
                  ${originalPrice}/{dictionary.day}
                </p>
              )}
            </div>

            <Link
              href={paymentHref}
              className="h-[38px] inline-flex items-center justify-center gap-1 px-4 rounded-[10px] bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[13px] font-bold shadow-xs transition-all whitespace-nowrap shrink-0"
            >
              <span>{dictionary.rentalNow}</span>
              <ArrowForwardIcon sx={{ fontSize: "15px" }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardCar;
