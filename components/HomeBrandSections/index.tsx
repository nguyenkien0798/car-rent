import React from "react";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import { CAR_REVALIDATE, getCars, getCarTags } from "@/services/api/carService";
import HomeBrandShowcase, { BrandShowcaseTab } from "../HomeBrandShowcase";

export function HomeBrandSectionsSkeleton() {
  return (
    <section className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 pt-10 sm:pt-12 animate-pulse">
      <div className="border-t border-black/[0.06] pt-10 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div className="space-y-2">
            <div className="h-3.5 w-32 rounded-full bg-black/[0.06]" />
            <div className="h-7 w-56 rounded-lg bg-black/[0.08]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-black/[0.06]" />
            <div className="h-10 w-10 rounded-full bg-black/[0.06]" />
          </div>
        </div>

        <div className="flex items-center gap-2 mb-6 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-9 w-24 rounded-full bg-black/[0.06] shrink-0"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-[22px] border border-black/[0.05] overflow-hidden"
            >
              <div className="h-[188px] w-full bg-black/[0.05]" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 rounded bg-black/[0.06]" />
                <div className="h-5 w-3/4 rounded bg-black/[0.08]" />
                <div className="h-3.5 w-2/3 rounded bg-black/[0.05]" />
                <div className="pt-2 flex justify-between items-center">
                  <div className="h-6 w-20 rounded bg-black/[0.08]" />
                  <div className="h-9 w-24 rounded-full bg-black/[0.08]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function interleaveCars(tabs: BrandShowcaseTab[], maxCount = 12): DataCardCar[] {
  const result: DataCardCar[] = [];
  const seen = new Set<number>();
  const maxLen = Math.max(0, ...tabs.map((t) => t.cars.length));

  for (let i = 0; i < maxLen && result.length < maxCount; i++) {
    for (const tab of tabs) {
      const car = tab.cars[i];
      if (car && !seen.has(car.id)) {
        seen.add(car.id);
        result.push(car);
        if (result.length >= maxCount) break;
      }
    }
  }

  return result;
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
    .slice(0, 6);

  const brandSections = await Promise.all(
    topBrands.map(async (brand) => {
      try {
        const res = await getCars(
          { brand: brand.name, limit: 8, offset: 1 },
          params.lang,
          CAR_REVALIDATE,
        );
        return { brand, items: res?.items ?? [] };
      } catch {
        return { brand, items: [] as DataCardCar[] };
      }
    }),
  );

  const brandTabs: BrandShowcaseTab[] = brandSections
    .filter((s) => s.items.length > 0)
    .map((s) => ({
      key: `brand-${s.brand.name}`,
      label: s.brand.name,
      total: s.brand.total,
      viewAllHref: `/${params.lang}/category?brands=${encodeURIComponent(s.brand.name)}`,
      cars: s.items,
    }));

  if (brandTabs.length > 0) {
    const allCars = interleaveCars(brandTabs, 12);
    const totalAllCount =
      brandTabs.reduce((sum, tab) => sum + tab.total, 0) || allCars.length;

    return (
      <HomeBrandShowcase
        title={dictionary.browseByBrand}
        tabs={brandTabs}
        allCars={allCars}
        totalAllCount={totalAllCount}
        dictionary={dictionary}
        params={params}
      />
    );
  }

  const topCarTypes = (filterTag?.types ?? [])
    .filter((t) => t.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const carTypeSections = await Promise.all(
    topCarTypes.map(async (carType) => {
      try {
        const res = await getCars(
          { type_ids: String(carType.id), limit: 8, offset: 1 },
          params.lang,
          CAR_REVALIDATE,
        );
        return { type: carType, items: res?.items ?? [] };
      } catch {
        return { type: carType, items: [] as DataCardCar[] };
      }
    }),
  );

  const typeTabs: BrandShowcaseTab[] = carTypeSections
    .filter((s) => s.items.length > 0)
    .map((s) => ({
      key: `type-${s.type.id}`,
      label: s.type.name,
      total: s.type.total,
      viewAllHref: `/${params.lang}/category?type_ids=${s.type.id}`,
      cars: s.items,
    }));

  if (typeTabs.length === 0) {
    return null;
  }

  const allCars = interleaveCars(typeTabs, 12);
  const totalAllCount =
    typeTabs.reduce((sum, tab) => sum + tab.total, 0) || allCars.length;

  return (
    <HomeBrandShowcase
      title={dictionary.typeCar}
      tabs={typeTabs}
      allCars={allCars}
      totalAllCount={totalAllCount}
      dictionary={dictionary}
      params={params}
    />
  );
}
