"use client";

import React, { useState } from "react";
import CardCar from "../CardCar";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar, ListCar } from "@/types/product";
import { Locale } from "@/i18n-config";
import { customFetch } from "@/services/http";

export default function RecommendationCar({
  dictionary,
  params,
  listCar,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  listCar: ListCar;
}) {
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [listRecommendCar, setListRecommendCar] = useState<DataCardCar[]>(
    listCar.items,
  );
  const [totalListCar, setTotalListCar] = useState<number>(
    listCar.pagination.total,
  );

  const handleShowMore = async () => {
    if (isLoadingMore) return;
    const nextPage = page + 1;
    setIsLoadingMore(true);

    try {
      const listData = await customFetch<{ data: ListCar }>("/v1/cars", {
        query: { filter: "recommended", limit: 8, page: nextPage },
        lang: params.lang,
      });
      const newItems = listData.data?.items ?? [];
      setListRecommendCar((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        return [...prev, ...newItems.filter((c) => !seen.has(c.id))];
      });
      setTotalListCar(listData.data?.pagination?.total ?? totalListCar);
      setPage(nextPage);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <section className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 pt-10 sm:pt-12">
      <div className="border-t border-black/[0.06] pt-10 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#EA6A1F] mb-1.5">
              {dictionary.recommendEyebrow}
            </p>
            <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#1E2430] tracking-tight leading-tight">
              {dictionary.titleRecommendationCar}
            </h2>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#1E2430]/[0.06] text-[12.5px] font-semibold text-[#4B5563]">
            {totalListCar} {dictionary.car}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {listRecommendCar?.map((item: DataCardCar, index: number) => (
            <CardCar
              list={item}
              key={`${item.id}-${index}`}
              dictionary={dictionary}
              params={params}
            />
          ))}
        </div>

        {/* Show More */}
        {listRecommendCar?.length < totalListCar && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleShowMore}
              disabled={isLoadingMore}
              className="h-11 inline-flex items-center justify-center px-7 rounded-full bg-[#EA6A1F] hover:bg-[#D45A14] text-white text-[14px] font-bold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {dictionary.btnShowMore}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
