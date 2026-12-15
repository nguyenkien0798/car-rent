"use client";

import React, { useEffect } from "react";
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
  const [page, setPage] = React.useState(1);
  const [listRecommendCar, setListRecommendCar] = React.useState<DataCardCar[]>(
    listCar.items,
  );
  const [totalListCar, setTotalListCar] = React.useState<number>(
    listCar.pagination.total,
  );

  useEffect(() => {
    if (page > 1) {
      fetchData();
    }
  }, [page]);

  const handleShowMore = () => {
    setPage(page + 1);
  };

  const getData = async () => {
    const listData = await customFetch<{ data: ListCar }>("/v1/cars", {
      query: { filter: "recommended", limit: 8, page },
      lang: params.lang,
    });
    setListRecommendCar(listData.data.items);
    setTotalListCar(listData.data.pagination.total);

    return listData.data;
  };

  const fetchData = async () => {
    const res = await getData();
    setListRecommendCar([...listRecommendCar, ...res.items]);
  };

  return (
    <div className="max-w-[1312px] mx-auto pt-6 sm:pt-8 px-4 sm:px-6 1xl:px-0">
      <div className="app-section-box p-4 sm:p-6">
        <div className="flex items-center justify-between h-[40px] mb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#EA6A1F] to-[#139BA4]" />
            <h2 className="text-[#1A202C] text-[16px] sm:text-[18px] font-bold">
              {dictionary.titleRecommendationCar}
            </h2>
          </div>
          <p className="text-[14px] text-[#596780] font-medium">
            {totalListCar} {dictionary.car}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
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
              onClick={handleShowMore}
              className="h-[var(--btn-height)] inline-flex items-center justify-center px-5 text-[length:var(--font-size-btn)] text-white font-semibold bg-[var(--color-primary)] rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] transition-colors normal-case"
            >
              {dictionary.btnShowMore}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
