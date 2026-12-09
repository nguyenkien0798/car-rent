"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pagination, Skeleton } from "@mui/material";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar } from "@/types/product";
import { getFavoriteCars } from "@/services/api/carService";
import { setFavoriteCarIds } from "@/redux/slice/product";
import CardCar from "../CardCar";
import NoData from "../../public/images/no-data.png";

const PAGE_LIMIT = 12;

function FavoriteCarsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          className="flex flex-col w-full p-5 bg-white rounded-[var(--radius-card)] shadow-sm"
        >
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1">
              <Skeleton variant="text" width="70%" height={28} />
              <Skeleton variant="text" width="40%" height={20} />
            </div>
            <Skeleton variant="circular" width={28} height={28} />
          </div>
          <Skeleton
            variant="rounded"
            width="100%"
            height={140}
            sx={{ my: 2.5, borderRadius: "var(--radius-inner)" }}
          />
          <div className="flex justify-between gap-2">
            <Skeleton variant="text" width={60} height={22} />
            <Skeleton variant="text" width={70} height={22} />
            <Skeleton variant="text" width={70} height={22} />
          </div>
          <div className="flex justify-between items-center mt-5">
            <Skeleton variant="text" width={90} height={32} />
            <Skeleton
              variant="rounded"
              width={105}
              height={38}
              sx={{ borderRadius: "var(--radius-btn)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FavoriteCars({
  dictionary,
  lang,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  lang: Locale;
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [cars, setCars] = useState<DataCardCar[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchFavorites = useCallback(
    async (targetPage: number) => {
      setIsLoading(true);
      try {
        const res = await getFavoriteCars({
          page: targetPage,
          limit: PAGE_LIMIT,
        });
        const items = res?.items || [];
        setCars(items);
        setTotal(res?.pagination?.total ?? items.length);
        if (targetPage === 1 && (res?.pagination?.total ?? 0) <= PAGE_LIMIT) {
          dispatch(setFavoriteCarIds(items.map((item) => item.id)));
        }
      } catch {
        setCars([]);
        setTotal(0);
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch],
  );

  useEffect(() => {
    fetchFavorites(page);
  }, [page, fetchFavorites]);

  const handleFavoriteChange = (carId: number, isFavorite: boolean) => {
    if (!isFavorite) {
      setCars((prev) => prev.filter((item) => item.id !== carId));
      setTotal((prev) => Math.max(0, prev - 1));
    }
  };

  const totalPage = total ? Math.ceil(total / PAGE_LIMIT) : 0;

  return (
    <div className="max-w-[1312px] mx-auto py-8 px-4 sm:px-6 1xl:px-0 min-h-[60vh]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center text-[var(--color-primary)] hover:opacity-75 transition-opacity"
          >
            <ArrowBackIosIcon sx={{ fontSize: "16px" }} />
            <span className="app-text font-medium">
              {dictionary.orders.back}
            </span>
          </button>
        </div>
        {!isLoading && (
          <p className="text-[14px] text-[#90A3BF] font-medium">
            {total} {dictionary.common.car}
          </p>
        )}
      </div>

      <div className="mb-8 text-center">
        <h1 className="app-title font-bold text-[#1A202C]">
          {dictionary.common.titleFavoriteCars}
        </h1>
      </div>

      {isLoading ? (
        <FavoriteCarsSkeleton />
      ) : cars.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {cars.map((car, index) => (
              <CardCar
                key={`${car.id}-${index}`}
                list={{ ...car, is_favorite: true }}
                dictionary={dictionary.common}
                params={{ lang }}
                onFavoriteChange={handleFavoriteChange}
              />
            ))}
          </div>

          {totalPage > 1 && (
            <div className="mt-8 flex justify-end">
              <Pagination
                count={totalPage}
                page={page}
                onChange={(_, value) => setPage(value)}
              />
            </div>
          )}
        </>
      ) : (
        <div className="my-12 max-w-[375px] mx-auto text-center">
          <div className="flex justify-center">
            <img src={NoData.src} alt="no-data" />
          </div>
          <p className="mt-6 text-[16px] font-semibold text-[#596780]">
            {dictionary.common.noData}
          </p>
          <button
            type="button"
            onClick={() => router.push(`/${lang}/category`)}
            className="mt-5 app-btn-primary px-6 py-2.5"
          >
            {dictionary.common.exploreCars}
          </button>
        </div>
      )}
    </div>
  );
}
