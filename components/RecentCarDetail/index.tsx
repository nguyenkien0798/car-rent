/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import CardCar from "../CardCar";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar } from "@/types/product";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";

export default function RecentCarDetail({
  dictionary,
  params,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const router = useRouter()
  const [listCarRecent, setListCarRecent] = React.useState<any[]>([]);

  const recentCar = getCookie("recent_car");

  React.useEffect(() => {
    if (recentCar) {
      const arr = [];
      arr.push(JSON.parse(recentCar));
      setListCarRecent(arr);
    }
  }, [recentCar]);

  const listCar = listCarRecent[0] && listCarRecent[0].length > 4 ? listCarRecent[0]?.slice(0, 4) : listCarRecent[0]

  return (
    <div>
      {listCarRecent.length > 0 ? (
        <div className="max-w-[1312px] mx-auto pb-[32px] px-4 sm:px-6 1xl:px-0">
          <div className="flex justify-between items-center h-[44px] mb-2">
            <p className="text-[#90A3BF] text-[16px] font-semibold">
              {dictionary.titleRecentCar}
            </p>
            <p onClick={() => router.push(`/${params.lang}/category`)} className="text-[16px] text-[var(--color-primary)] hover:underline font-semibold cursor-pointer">
              {dictionary.viewAll}
            </p>
          </div>
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {listCar?.map((item: DataCardCar, index: number) => (
              <CardCar
                list={item}
                key={`${item.id}-${index}`}
                dictionary={dictionary}
                params={params}
              />
            ))}
          </div>

          <div className="flex sm:hidden gap-4 overflow-x-auto no-scrollbar pb-2">
            {listCar?.map((item: DataCardCar, index: number) => (
              <div key={`${item.id}-${index}`} className="min-w-[285px] w-[285px] shrink-0">
                <CardCar
                  list={item}
                  dictionary={dictionary}
                  params={params}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}
