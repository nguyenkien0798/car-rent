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
    <div className="max-w-[1312px] mx-auto pt-[32px] px-4 sm:px-6 1xl:px-0">
      <div className="flex items-center h-[44px] mb-2">
        <p className="text-[#90A3BF] text-[16px] font-semibold">
          {dictionary.titleRecommendationCar}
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
      <div className="relative mt-[64px] mb-[24px] flex justify-center">
        {listRecommendCar?.length >= totalListCar ? (
          ""
        ) : (
          <button
            onClick={handleShowMore}
            className="px-[20px] py-[10px] text-white font-semibold bg-[var(--color-primary)] rounded-[var(--radius-btn)] hover:bg-[var(--color-primary-hover)] normal-case"
          >
            {dictionary.btnShowMore}
          </button>
        )}
        <p className="absolute top-[25%] right-0 text-[14px] text-[#90A3BF]">
          {totalListCar} {dictionary.car}
        </p>
      </div>
    </div>
  );
}
