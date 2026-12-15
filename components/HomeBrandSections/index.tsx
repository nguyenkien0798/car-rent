import React from "react";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import { CAR_REVALIDATE, getCars, getCarTags } from "@/services/api/carService";
import CarTypeSection from "../CarTypeSection";

export function HomeBrandSectionsSkeleton() {
  return (
    <div className="max-w-[1312px] mx-auto pt-6 sm:pt-8 px-4 sm:px-6 1xl:px-0 animate-pulse">
      <div className="app-section-box p-4 sm:p-6">
        <div className="flex justify-between items-center mb-5">
          <div className="h-6 w-36 rounded-md bg-indigo-200/60" />
          <div className="h-5 w-20 rounded-md bg-indigo-200/50" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="p-5 bg-white rounded-[var(--radius-card)] space-y-4 shadow-sm"
            >
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="h-[135px] w-full rounded-[var(--radius-inner)] bg-slate-100" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-6 w-20 rounded bg-slate-200" />
                <div className="h-8 w-24 rounded-[var(--radius-btn)] bg-indigo-200/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function HomeBrandSections({
  dictionary,
  params,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const filterTag = await getCarTags(params.lang, CAR_REVALIDATE).catch(
    () => undefined,
  );

  const topBrands = (filterTag?.brands ?? [])
    .filter((b) => b.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  const brandSections = await Promise.all(
    topBrands.map(async (brand) => {
      try {
        const res = await getCars(
          { brand: brand.name, limit: 4, offset: 1 },
          params.lang,
          CAR_REVALIDATE,
        );
        return { brand, items: res?.items ?? [] };
      } catch {
        return { brand, items: [] as DataCardCar[] };
      }
    }),
  );

  const hasBrandCars = brandSections.some((s) => s.items.length > 0);
  if (hasBrandCars) {
    return (
      <>
        {brandSections.map(
          (section) =>
            section.items.length > 0 && (
              <CarTypeSection
                key={section.brand.name}
                title={section.brand.name}
                viewAllHref={`/${params.lang}/category?brands=${encodeURIComponent(section.brand.name)}`}
                total={section.brand.total}
                cars={section.items}
                dictionary={dictionary}
                params={params}
              />
            ),
        )}
      </>
    );
  }

  const topCarTypes = (filterTag?.types ?? [])
    .filter((t) => t.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  const carTypeSections = await Promise.all(
    topCarTypes.map(async (carType) => {
      try {
        const res = await getCars(
          { type_ids: String(carType.id), limit: 4, offset: 1 },
          params.lang,
          CAR_REVALIDATE,
        );
        return { type: carType, items: res?.items ?? [] };
      } catch {
        return { type: carType, items: [] as DataCardCar[] };
      }
    }),
  );

  return (
    <>
      {carTypeSections.map(
        (section) =>
          section.items.length > 0 && (
            <CarTypeSection
              key={section.type.id}
              title={section.type.name}
              typeId={section.type.id}
              total={section.type.total}
              cars={section.items}
              dictionary={dictionary}
              params={params}
            />
          ),
      )}
    </>
  );
}
