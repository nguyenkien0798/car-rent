"use client";

import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { CarDetail } from "@/types/product";
import { IconButton, Rating } from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import LocalGasStationOutlinedIcon from "@mui/icons-material/LocalGasStationOutlined";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCookie } from "cookies-next";
import { appendQueryString } from "@/utils/helpers";
import { addFavoriteCar, removeFavoriteCar } from "@/services/api/carService";
import { setCarFavoriteStatus } from "@/redux/slice/product";
import Notify from "../Notify";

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
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const { dataPickUpAndDropOff, favoriteCarIds, favoriteIdsLoaded } =
    useSelector((state: RootState) => state.product);

  const carIdNum = productCarDetail?.id ?? Number(car_id);
  const isFavorite = favoriteIdsLoaded
    ? favoriteCarIds.includes(carIdNum)
    : Boolean(productCarDetail?.is_favorite) ||
      favoriteCarIds.includes(carIdNum);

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
    router.push(
      appendQueryString(`/${lang}/payment`, {
        cars_id: car_id,
        pickup_location_id:
          dataPickUpAndDropOff?.pickup_location_id || undefined,
        pickup_date: dataPickUpAndDropOff?.pickup_date || undefined,
        dropoff_location_id:
          dataPickUpAndDropOff?.dropoff_location_id || undefined,
        dropoff_date: dataPickUpAndDropOff?.dropoff_date || undefined,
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

  const specs = [
    {
      label: dictionary.typeCar,
      value: productCarDetail?.car_type || "-",
      icon: (
        <DirectionsCarOutlinedIcon
          sx={{ fontSize: "20px", color: "var(--color-primary)" }}
        />
      ),
    },
    {
      label: dictionary.steering,
      value: productCarDetail?.steering || "-",
      icon: (
        <SettingsOutlinedIcon
          sx={{ fontSize: "20px", color: "var(--color-primary)" }}
        />
      ),
    },
    {
      label: dictionary.capacity,
      value: `${productCarDetail?.capacity ?? 0} ${dictionary.person}`,
      icon: (
        <PeopleAltOutlinedIcon
          sx={{ fontSize: "20px", color: "var(--color-primary)" }}
        />
      ),
    },
    {
      label: dictionary.gasoline,
      value: `${productCarDetail?.gasoline ?? 0}L`,
      icon: (
        <LocalGasStationOutlinedIcon
          sx={{ fontSize: "20px", color: "var(--color-primary)" }}
        />
      ),
    },
  ];

  return (
    <div className="px-4 sm:px-6 1xl:px-0 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative w-full h-[240px] xm:h-[300px] sm:h-[360px] lg:h-[400px] bg-white rounded-[var(--radius-card)] overflow-hidden shadow-sm">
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
                    <p className="mt-1 text-[12px] sm:text-[14px] text-white/90 leading-relaxed max-w-[480px] line-clamp-2">
                      {imageContent}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {productCarDetail?.images?.length > 1 && (
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {productCarDetail.images.map((item, index) => {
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
                    className={`relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-inner)] bg-white transition-all cursor-pointer ${
                      isActive
                        ? "ring-2 ring-[var(--color-primary)] ring-offset-2 opacity-100 shadow-sm"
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

        {/* Right: Car Info Card */}
        <div className="lg:col-span-5 flex flex-col p-6 sm:p-7 bg-white rounded-[var(--radius-card)] shadow-sm">
          {/* Header: Badge + Name + Rating + Favorite */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {productCarDetail?.car_type && (
                <span className="inline-block mb-2 px-3 py-1 text-[12px] font-semibold text-[var(--color-primary)] bg-[var(--color-primary-soft)] rounded-full">
                  {productCarDetail.car_type}
                </span>
              )}
              <h1 className="text-[22px] sm:text-[28px] text-[#1A202C] font-bold leading-tight">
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

            <IconButton
              onClick={handleToggleFavorite}
              disabled={isTogglingFavorite}
              aria-label="Toggle favorite"
              sx={{
                border: "1px solid var(--color-border-accent)",
                width: "40px",
                height: "40px",
                flexShrink: 0,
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

          {/* Description */}
          {productCarDetail?.description && (
            <p className="mt-5 text-[14px] sm:text-[15px] text-[#596780] leading-relaxed">
              {productCarDetail.description}
            </p>
          )}

          {/* Specs Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-center gap-3 p-3.5 bg-[#F8F7F9] rounded-[var(--radius-inner)]"
              >
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
                  {spec.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] text-[#90A3BF] font-medium truncate">
                    {spec.label}
                  </p>
                  <p className="text-[14px] text-[#1A202C] font-semibold truncate">
                    {spec.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Price & CTA */}
          <div className="mt-auto pt-6 mt-6 border-t border-zinc-100 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1.5">
                <p className="text-[24px] sm:text-[28px] text-[#1A202C] font-bold leading-none">
                  $
                  {hasSale
                    ? productCarDetail.sale_price
                    : productCarDetail?.price}
                </p>
                <span className="text-[13px] text-[#90A3BF] font-semibold">
                  / {dictionary.day}
                </span>
              </div>
              {hasSale && (
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-[13px] text-[#90A3BF] line-through">
                    ${productCarDetail.price}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-bold text-[var(--color-primary)] bg-[var(--color-primary-soft)] rounded-full">
                    -{discountPercent}%
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={redirectPayment}
              className="h-[var(--btn-height-lg)] inline-flex items-center justify-center text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] px-6 rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] transition-colors normal-case whitespace-nowrap"
            >
              {dictionary.rentalNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
