"use client";

import React from "react";
import Link from "next/link";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import CardCar from "../CardCar";

export default function CarTypeSection({
  title,
  typeId,
  viewAllHref,
  total,
  cars,
  dictionary,
  params,
}: {
  title: string;
  typeId?: number;
  viewAllHref?: string;
  total?: number;
  cars: DataCardCar[];
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const targetHref =
    viewAllHref ||
    `/${params.lang}/category${typeId ? `?type_ids=${typeId}` : ""}`;

  if (!cars || cars.length === 0) {
    return null;
  }

  return (
    <section className="max-w-[1312px] mx-auto pt-6 sm:pt-8 px-4 sm:px-6 1xl:px-0">
      <div className="app-section-box p-4 sm:p-6">
        <div className="flex justify-between items-center h-[40px] mb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#EA6A1F] to-[#139BA4]" />
            <h2 className="text-[#2B2D33] text-[16px] sm:text-[18px] font-bold">
              {title}
            </h2>
            {typeof total === "number" && total > 0 && (
              <span className="px-2.5 py-0.5 text-[12px] font-semibold text-[#EA6A1F] bg-[#FFF3EB] rounded-full">
                {total} {dictionary.car}
              </span>
            )}
          </div>
          <Link
            href={targetHref}
            className="text-[14px] sm:text-[15px] text-[#139BA4] hover:text-[#0E7F87] hover:underline font-semibold cursor-pointer"
          >
            {dictionary.viewAll}
          </Link>
        </div>

        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {cars.map((item, index) => (
            <CardCar
              list={item}
              key={`${item.id}-${index}`}
              dictionary={dictionary}
              params={params}
            />
          ))}
        </div>

        <div className="flex sm:hidden gap-4 overflow-x-auto no-scrollbar pb-2">
          {cars.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="min-w-[285px] w-[285px] shrink-0"
            >
              <CardCar list={item} dictionary={dictionary} params={params} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
