"use client";

import Link from "next/link";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Locale } from "@/i18n-config";
import CardCar from "../CardCar";
import { getDictionary } from "@/get-dictionary";
import { ListCar } from "@/types/product";

export default function PopularCar({
  dictionary,
  params,
  listCar,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
  listCar: ListCar;
}) {
  if (!listCar?.items?.length) {
    return null;
  }

  const [heroCar, ...sideCars] = listCar.items;

  return (
    <section className="max-w-[1312px] mx-auto pt-8 sm:pt-12 pb-2 px-4 sm:px-6 1xl:px-0">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#EA6A1F] mb-1.5">
            {dictionary.popularEyebrow}
          </p>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#1E2430] tracking-tight leading-tight">
            {dictionary.titlePopularCar}
          </h2>
        </div>
        <Link
          href={`/${params.lang}/category`}
          className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#139BA4] hover:text-[#0E7F87] transition-colors"
        >
          <span>{dictionary.viewAll}</span>
          <ArrowForwardIcon style={{ fontSize: 16 }} />
        </Link>
      </div>

      {sideCars.length === 0 ? (
        <div className="max-w-[540px]">
          <CardCar
            list={heroCar}
            variant="dark"
            dictionary={dictionary}
            params={params}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5">
            <CardCar
              list={heroCar}
              variant="dark"
              dictionary={dictionary}
              params={params}
            />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
            {sideCars.slice(0, 3).map((item, index) => (
              <CardCar
                key={`${item.id}-${index}`}
                list={item}
                variant="horizontal"
                rank={index + 2}
                dictionary={dictionary}
                params={params}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
