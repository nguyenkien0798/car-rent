'use client'

import React, { useEffect, useState } from 'react'
import CardCar from "../CardCar";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar, ListCar } from "@/types/product";
import { useRouter } from 'next/navigation';

export default function RecommendationCarDetail({
  dictionary,
  params,
  listCar
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: {lang: Locale};
  listCar: ListCar
}) {
  const router = useRouter()
  const [listCarRecommend, setListCarRecommend] = useState<DataCardCar[]>([])

  useEffect(() => {
    setListCarRecommend(listCar.items)
  }, [])
  
  return (
    <div className="max-w-[1312px] mx-auto pb-[32px] px-4 sm:px-6 1xl:px-0">
      <div className="flex justify-between items-center h-[44px] mb-2">
        <p className="text-[#90A3BF] text-[16px] font-semibold">
          {dictionary.titleRecommendationCar}
        </p>
        <p onClick={() => router.push(`/${params.lang}/category`)} className="text-[16px] text-[var(--color-primary)] hover:underline font-semibold cursor-pointer">
          {dictionary.viewAll}
        </p>
      </div>
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
        {listCarRecommend?.map((item, index) => (
          <CardCar list={item} key={`${item.id}-${index}`} dictionary={dictionary} params={params}/>
        ))}
      </div>

      <div className="flex sm:hidden gap-4 overflow-x-auto no-scrollbar pb-2">
        {listCarRecommend?.map((item, index) => (
          <div key={`${item.id}-${index}`} className="min-w-[285px] w-[285px] shrink-0">
            <CardCar list={item} dictionary={dictionary} params={params}/>
          </div>
        ))}
      </div>
    </div>
  );
}
