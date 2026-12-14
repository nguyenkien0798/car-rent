"use client";

import React, { useState } from "react";
import Image from "next/image";
import ImageCar from "../../public/images/car.png";
import ShadowCar from "../../public/images/shadow.png";
import Manual from "../../public/images/manual.png";

import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import { useRouter } from "next/navigation";
import { Locale } from "@/i18n-config";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { getCookie, setCookie } from "cookies-next";
import { appendQueryString } from "@/utils/helpers";
import { addFavoriteCar, removeFavoriteCar } from "@/services/api/carService";
import { setCarFavoriteStatus } from "@/redux/slice/product";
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
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const { dataPickUpAndDropOff, favoriteCarIds, favoriteIdsLoaded } =
    useSelector((state: RootState) => state.product);

  const isFavorite = favoriteIdsLoaded
    ? favoriteCarIds.includes(list.id)
    : Boolean(list.is_favorite) || favoriteCarIds.includes(list.id);

  const handleToggleFavorite = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation();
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

  const redirectPayment = () => {
    router.push(
      appendQueryString(`/${params.lang}/payment`, {
        cars_id: list.id,
        pickup_location_id:
          dataPickUpAndDropOff?.pickup_location_id || undefined,
        pickup_date: dataPickUpAndDropOff?.pickup_date || undefined,
        dropoff_location_id:
          dataPickUpAndDropOff?.dropoff_location_id || undefined,
        dropoff_date: dataPickUpAndDropOff?.dropoff_date || undefined,
      }),
    );
  };

  const recentCar = getCookie("recent_car");

  const handleRedirectCarDetail = () => {
    if (recentCar) {
      const arr = [...JSON.parse(recentCar)];
      arr.unshift(list);
      setCookie("recent_car", JSON.stringify(arr));
    } else {
      const arrayTemp = [];
      arrayTemp.push(list);
      setCookie("recent_car", JSON.stringify(arrayTemp));
    }
    router.push(`/${params.lang}/cars/${list.id}`);
  };

  return (
    <div className="w-full h-full">
      <div className="flex flex-col w-full h-full p-5 bg-white rounded-[var(--radius-card)] shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0">
            <p
              className="text-[16px] sm:text-[18px] font-bold truncate"
              title={list.name}
            >
              {list.name}
            </p>
            <p className="mt-1 text-[13px] sm:text-[14px] text-[#90A3BF] font-semibold truncate">
              {list.type}
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={isTogglingFavorite}
            aria-label="Toggle favorite"
            className="shrink-0 p-1 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isFavorite ? (
              <FavoriteIcon sx={{ color: "#EF4444", fontSize: "22px" }} />
            ) : (
              <FavoriteBorderIcon sx={{ color: "#90A3BF", fontSize: "22px" }} />
            )}
          </button>
        </div>

        <div
          onClick={handleRedirectCarDetail}
          className="relative my-5 w-full h-[135px] sm:h-[145px] flex items-center justify-center overflow-hidden rounded-[var(--radius-inner)] cursor-pointer"
        >
          <Image
            src={list.thumbnail_url || ImageCar}
            alt={list.name}
            width={260}
            height={140}
            className="w-full h-full object-contain transition-transform duration-200 hover:scale-105"
          />
          <Image
            src={ShadowCar}
            alt=""
            width={260}
            height={40}
            className="absolute bottom-0 left-0 right-0 w-full pointer-events-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[#90A3BF]">
          <div className="flex items-center whitespace-nowrap">
            <LocalGasStationIcon sx={{ color: "#90A3BF", fontSize: "18px" }} />
            <p className="ml-1.5 font-semibold text-[13px]">{list.gasoline}L</p>
          </div>
          <div className="flex items-center whitespace-nowrap">
            <Image src={Manual} alt="manual" width={18} height={18} />
            <p className="ml-1.5 font-semibold text-[13px]">{list.steering}</p>
          </div>
          <div className="flex items-center whitespace-nowrap">
            <PeopleAltIcon sx={{ color: "#90A3BF", fontSize: "18px" }} />
            <p className="ml-1.5 font-semibold text-[13px]">
              {list.capacity} {dictionary.person}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center gap-2 mt-auto pt-5">
          <div className="min-h-[40px] flex flex-col justify-center">
            <p className="text-[16px] sm:text-[17px] font-bold whitespace-nowrap">
              ${list.sale_price > 0 ? list.sale_price : list.price} /{" "}
              <span className="font-semibold text-[13px] text-[#90A3BF]">
                {dictionary.day}
              </span>
            </p>
            {list.sale_price > 0 && (
              <p className="text-[12px] text-[#90A3BF] line-through">
                ${list.price}
              </p>
            )}
          </div>
          <button
            onClick={redirectPayment}
            className="h-[var(--btn-height-sm)] inline-flex items-center justify-center text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] px-3.5 rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] transition-colors normal-case whitespace-nowrap shrink-0"
          >
            {dictionary.rentalNow}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CardCar;
