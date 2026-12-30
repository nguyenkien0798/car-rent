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
  const [filterTag, carsRes] = await Promise.all([
    getCarTags(params.lang, CAR_REVALIDATE).catch(() => undefined),
    getCars({ limit: 30, offset: 1 }, params.lang, CAR_REVALIDATE).catch(
      () => undefined,
    ),
  ]);

  const fetchedCars: DataCardCar[] = carsRes?.items ?? [];
  if (fetchedCars.length === 0) {
    return null;
  }

  // Group fetched cars by normalized brand name
  const carsByBrand = new Map<string, { label: string; cars: DataCardCar[] }>();
  for (const car of fetchedCars) {
    const rawBrand = car.brand?.trim();
    if (!rawBrand) continue;
    const norm = rawBrand.toLowerCase();
    const existing = carsByBrand.get(norm);
    if (existing) {
      existing.cars.push(car);
    } else {
      carsByBrand.set(norm, { label: rawBrand, cars: [car] });
    }
  }

  const tagBrands = (filterTag?.brands ?? [])
    .filter((b) => b.total > 0)
    .sort((a, b) => b.total - a.total);

  let brandTabs: BrandShowcaseTab[] = [];
  if (tagBrands.length > 0) {
    brandTabs = tagBrands
      .map((b) => {
        const group = carsByBrand.get(b.name.trim().toLowerCase());
        if (!group || group.cars.length === 0) return null;
        return {
          key: `brand-${b.name}`,
          label: b.name,
          total: b.total,
          viewAllHref: `/${params.lang}/category?brands=${encodeURIComponent(b.name)}`,
          cars: group.cars.slice(0, 8),
        };
      })
      .filter((t): t is BrandShowcaseTab => Boolean(t))
      .slice(0, 6);
  }

  if (brandTabs.length === 0 && carsByBrand.size > 0) {
    brandTabs = Array.from(carsByBrand.values())
      .sort((a, b) => b.cars.length - a.cars.length)
      .slice(0, 6)
      .map((group) => ({
        key: `brand-${group.label}`,
        label: group.label,
        total: group.cars.length,
        viewAllHref: `/${params.lang}/category?brands=${encodeURIComponent(group.label)}`,
        cars: group.cars.slice(0, 8),
      }));
  }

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

  // Fallback: group fetched cars by normalized car type
  const carsByType = new Map<string, { label: string; cars: DataCardCar[] }>();
  for (const car of fetchedCars) {
    const rawType = car.type?.trim();
    if (!rawType) continue;
    const norm = rawType.toLowerCase();
    const existing = carsByType.get(norm);
    if (existing) {
      existing.cars.push(car);
    } else {
      carsByType.set(norm, { label: rawType, cars: [car] });
    }
  }

  const tagTypes = (filterTag?.types ?? [])
    .filter((t) => t.total > 0)
    .sort((a, b) => b.total - a.total);

  let typeTabs: BrandShowcaseTab[] = [];
  if (tagTypes.length > 0) {
    typeTabs = tagTypes
      .map((t) => {
        const group = carsByType.get(t.name.trim().toLowerCase());
        if (!group || group.cars.length === 0) return null;
        return {
          key: `type-${t.id}`,
          label: t.name,
          total: t.total,
          viewAllHref: `/${params.lang}/category?type_ids=${t.id}`,
          cars: group.cars.slice(0, 8),
        };
      })
      .filter((t): t is BrandShowcaseTab => Boolean(t))
      .slice(0, 6);
  }

  if (typeTabs.length === 0 && carsByType.size > 0) {
    typeTabs = Array.from(carsByType.values())
      .sort((a, b) => b.cars.length - a.cars.length)
      .slice(0, 6)
      .map((group) => ({
        key: `type-${group.label}`,
        label: group.label,
        total: group.cars.length,
        viewAllHref: `/${params.lang}/category`,
        cars: group.cars.slice(0, 8),
      }));
  }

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
