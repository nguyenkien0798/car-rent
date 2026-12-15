'use client'

import { Locale } from "@/i18n-config";
import CardCar from "../CardCar";
import { getDictionary } from "@/get-dictionary";
import Link from "next/link";
import { ListCar } from "@/types/product";

export default function PopularCar({
  dictionary,
  params,
  listCar
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: {lang: Locale}
  listCar: ListCar
}) {
  return (
    <div className="max-w-[1312px] mx-auto pt-6 sm:pt-8 px-4 sm:px-6 1xl:px-0">
      <div className="app-section-box p-4 sm:p-6">
        <div className="flex justify-between items-center h-[40px] mb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#EA6A1F] to-[#139BA4]" />
            <h2 className="text-[#1A202C] text-[16px] sm:text-[18px] font-bold">
              {dictionary.titlePopularCar}
            </h2>
          </div>
          <Link
            href={`/${params.lang}/category`}
            className="text-[14px] sm:text-[15px] text-[#139BA4] hover:text-[#0E7F87] hover:underline font-semibold cursor-pointer"
          >
            {dictionary.viewAll}
          </Link>
        </div>
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {listCar?.items?.map((item, index) => (
            <CardCar
              list={item}
              key={`${item.id}-${index}`}
              dictionary={dictionary}
              params={params}
            />
          ))}
        </div>

        <div className="flex sm:hidden gap-4 overflow-x-auto no-scrollbar pb-2">
          {listCar?.items?.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="min-w-[285px] w-[285px] shrink-0"
            >
              <CardCar list={item} dictionary={dictionary} params={params} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
