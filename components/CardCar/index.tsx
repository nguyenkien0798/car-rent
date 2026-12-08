"use client";

import React from "react";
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
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { getCookie, setCookie } from "cookies-next";
import { appendQueryString } from "@/utils/helpers";

const CardCar = ({
  list,
  dictionary,
  params,
  isListCategory,
}: {
  list: DataCardCar;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  isListCategory?: boolean;
}) => {
  const router = useRouter();
  const { dataPickUpAndDropOff } = useSelector(
    (state: RootState) => state.product,
  );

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
    <div className="h-full">
      <div
        className={`mh:flex mh:flex-col xs:hidden p-[24px] ${isListCategory ? "1xl:w-[320px]" : ""} ${params.lang === "vi" ? "mh:w-[314px]" : "mh:w-[306px]"} h-full bg-white rounded-[10px]`}
      >
        <div className="flex justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[16px] font-bold truncate" title={list.name}>
              {list.name}
            </p>
            <p className="mt-[4px] text-[14px] text-[#90A3BF] font-bold truncate">
              {list.type}
            </p>
          </div>
          <div className="shrink-0">
            {Math.random() > 0.5 ? (
              <FavoriteIcon sx={{ color: "red" }} />
            ) : (
              <FavoriteBorderIcon />
            )}
          </div>
        </div>
        <div
          onClick={handleRedirectCarDetail}
          className="relative my-[28px] w-full h-[140px] flex items-center justify-center overflow-hidden rounded-[8px] cursor-pointer"
        >
          <Image
            src={list.thumbnail_url || ImageCar}
            alt={list.name}
            width={260}
            height={140}
            className="w-full h-full object-contain"
          />
          <Image
            src={ShadowCar}
            alt=""
            width={260}
            height={40}
            className="absolute bottom-0 left-0 right-0 w-full pointer-events-none"
          />
        </div>
        <div className="flex justify-between gap-2">
          <div className="flex items-center">
            <LocalGasStationIcon sx={{ color: "#90A3BF" }} />
            <p className="ml-[6px] font-bold text-[14px] text-[#90A3BF]">
              {list.gasoline}L
            </p>
          </div>
          <div className="flex items-center">
            <Image src={Manual} alt="manual" width={24} height={24} />
            <p className="ml-[6px] font-bold text-[14px] text-[#90A3BF]">
              {list.steering}
            </p>
          </div>
          <div className="flex items-center">
            <PeopleAltIcon sx={{ color: "#90A3BF" }} />
            <p className="ml-[6px] font-bold text-[14px] text-[#90A3BF]">
              {list.capacity} {dictionary.person}
            </p>
          </div>
        </div>
        <div className="flex justify-between items-center mt-auto pt-[28px]">
          <div className="min-h-[42px] flex flex-col justify-center">
            <p className="text-[16px] font-bold">
              ${list.sale_price > 0 ? list.sale_price : list.price} /{" "}
              <span className="font-bold text-[14px] text-[#90A3BF]">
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
            className="text-[16px] text-white font-semibold bg-[var(--color-primary)] px-[20px] py-[8px] rounded-[5px] hover:bg-[var(--color-primary-hover)] normal-case shrink-0"
          >
            {dictionary.rentalNow}
          </button>
        </div>
      </div>

      {/* Mobile */}
      <div className="mh:hidden xs:flex xs:flex-col p-[24px] xm:w-[380px] xs:w-[327px] h-full min-h-[240px] bg-white rounded-[10px]">
        <div className="flex justify-between">
          <div className="min-w-0">
            <p className="text-[20px] font-bold truncate" title={list.name}>
              {list.name}
            </p>
            <p className="mt-[4px] text-[14px] text-[#90A3BF] font-bold truncate">
              {list.type}
            </p>
          </div>
          {/* <div>
            {list.favorite ? (
              <FavoriteIcon sx={{ color: "red" }} />
            ) : (
              <FavoriteBorderIcon />
            )}
          </div> */}
        </div>
        <div className="flex justify-between items-center my-4 gap-3">
          {/* ------------Car image------------ */}
          <div
            onClick={handleRedirectCarDetail}
            className="relative w-[160px] h-[96px] flex items-center justify-center overflow-hidden rounded-[8px] cursor-pointer shrink-0"
          >
            <Image
              src={list.thumbnail_url || ImageCar}
              alt={list.name}
              width={160}
              height={96}
              className="w-full h-full object-contain"
            />
            <Image
              src={ShadowCar}
              alt=""
              width={160}
              height={32}
              className="absolute bottom-0 left-0 right-0 w-full pointer-events-none"
            />
          </div>
          {/* ------------Car detail------------ */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center">
              <LocalGasStationIcon
                sx={{ fontSize: "14px", color: "#90A3BF" }}
              />
              <p className="ml-[6px] font-bold text-[12px] text-[#90A3BF]">
                {list.gasoline}L
              </p>
            </div>
            <div className="flex items-center">
              <Image src={Manual} alt="manual" width={14} height={14} />
              <p className="ml-[6px] font-bold text-[12px] text-[#90A3BF]">
                {list.steering}
              </p>
            </div>
            <div className="flex items-center">
              <PeopleAltIcon sx={{ fontSize: "14px", color: "#90A3BF" }} />
              <p className="ml-[6px] font-bold text-[12px] text-[#90A3BF]">
                {list.capacity} {dictionary.person}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-auto pt-[16px]">
          <div className="min-h-[42px] flex flex-col justify-center">
            <p className="text-[16px] font-bold">
              ${list.sale_price > 0 ? list.sale_price : list.price} /{" "}
              <span className="font-bold text-[14px] text-[#90A3BF]">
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
            className="text-[12px] text-white font-semibold bg-[var(--color-primary)] px-[16px] py-[10px] rounded-[5px] hover:bg-[var(--color-primary-hover)] normal-case"
          >
            {dictionary.rentalNow}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CardCar;
