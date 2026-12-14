import React from "react";
import type { Metadata } from "next";
import AdvertisingBanner from "@/components/AdvertisingBanner";
import FilterFindCar from "@/components/FilterFindCar";
import PopularCar from "@/components/PopularCar";
import CarTypeSection from "@/components/CarTypeSection";
import RecommendationCar from "@/components/RecommendationCar";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar } from "@/types/product";
import {
  CAR_REVALIDATE,
  getCars,
  getCarTags,
  getFeaturedCars,
} from "@/services/api/carService";

const EMPTY_LIST_CAR = {
  items: [] as DataCardCar[],
  pagination: { total: 0, limit: 0, offset: 0 },
};

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale };
}): Promise<Metadata> {
  const listRecommendCar = await getFeaturedCars(
    "recommended",
    8,
    params.lang,
  ).catch(() => EMPTY_LIST_CAR);

  const imageUrl = listRecommendCar.items.map(
    (item: DataCardCar) => item.thumbnail_url,
  );
  const carType = listRecommendCar.items.map(
    (item: DataCardCar) => item.type,
  );
  const carName = listRecommendCar.items.map(
    (item: DataCardCar) => item.name,
  );

  const description =
    params.lang === "en"
      ? "Find the best car rental deals in Vietnam with DriveX. Easy booking, flexible daily rentals, and trusted vehicles for every trip."
      : "Tìm xe thuê tốt nhất tại Việt Nam cùng DriveX. Đặt xe dễ dàng, linh hoạt theo ngày và dịch vụ tin cậy cho mọi chuyến đi.";

  return {
    title:
      params.lang === "en" ? "Car Rental in Vietnam" : "Thuê xe tại Việt Nam",
    description,
    keywords: [...carName, "DriveX", "car rental", ...carType],
    alternates: {
      canonical: `/${params.lang}`,
      languages: {
        en: "/en",
        vi: "/vi",
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      title:
        params.lang === "en"
          ? "DriveX | Car Rental in Vietnam"
          : "DriveX | Thuê xe tại Việt Nam",
      description,
      images: [...imageUrl],
      siteName: "DriveX",
      locale: params.lang === "en" ? "en_US" : "vi_VN",
    },
  };
}

export default async function Home({ params }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(params.lang);

  const [listRecommendCar, listPopularCar, filterTag] = await Promise.all([
    getFeaturedCars("recommended", 8, params.lang).catch(() => EMPTY_LIST_CAR),
    getFeaturedCars("popular", 4, params.lang).catch(() => EMPTY_LIST_CAR),
    getCarTags(params.lang, CAR_REVALIDATE).catch(() => undefined),
  ]);

  const availableBrands = (filterTag?.brands ?? [])
    .filter((b) => b.total > 0)
    .sort((a, b) => b.total - a.total);

  const topBrands = availableBrands.slice(0, 4);

  const brandSections = await Promise.all(
    topBrands.map(async (brand) => {
      try {
        const res = await getCars(
          { brand: brand.name, limit: 4, offset: 1 },
          params.lang,
          CAR_REVALIDATE,
        );
        return {
          brand,
          items: res?.items ?? [],
        };
      } catch {
        return {
          brand,
          items: [] as DataCardCar[],
        };
      }
    }),
  );

  const topCarTypes =
    brandSections.some((s) => s.items.length > 0)
      ? []
      : (filterTag?.types ?? [])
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
        return {
          type: carType,
          items: res?.items ?? [],
        };
      } catch {
        return {
          type: carType,
          items: [] as DataCardCar[],
        };
      }
    }),
  );

  const homepageSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name:
      params.lang === "en"
        ? "DriveX | Car Rental in Vietnam"
        : "DriveX | Thuê xe tại Việt Nam",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com"}/${params.lang}`,
    description:
      params.lang === "en"
        ? "Find the best car rental deals in Vietnam with DriveX. Easy booking, flexible daily rentals, and trusted vehicles for every trip."
        : "Tìm xe thuê tốt nhất tại Việt Nam cùng DriveX. Đặt xe dễ dàng, linh hoạt theo ngày và dịch vụ tin cậy cho mọi chuyến đi.",
    publisher: {
      "@type": "Organization",
      name: "DriveX",
      logo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com"}/images/icon_car.png`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com"}/${params.lang}/category?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <main className="py-[32px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageSchema) }}
      />
      <h1 className="sr-only">
        {params.lang === "en"
          ? "DriveX | Premium car rental in Vietnam"
          : "DriveX | Thuê xe cao cấp tại Việt Nam"}
      </h1>
      <AdvertisingBanner dictionary={dictionary.banner} />
      {/* Filter Pick up and Drop off */}
      <FilterFindCar dictionary={dictionary.common} params={params.lang} />
      {/* Popular */}
      <PopularCar
        dictionary={dictionary.common}
        params={params}
        listCar={listPopularCar}
      />
      {/* Car Lists by Brand */}
      {brandSections.map(
        (section) =>
          section.items.length > 0 && (
            <CarTypeSection
              key={section.brand.name}
              title={section.brand.name}
              viewAllHref={`/${params.lang}/category?brands=${encodeURIComponent(section.brand.name)}`}
              total={section.brand.total}
              cars={section.items}
              dictionary={dictionary.common}
              params={params}
            />
          ),
      )}
      {/* Fallback: Car Lists by Type (when brands list is empty) */}
      {carTypeSections.map(
        (section) =>
          section.items.length > 0 && (
            <CarTypeSection
              key={section.type.id}
              title={section.type.name}
              typeId={section.type.id}
              total={section.type.total}
              cars={section.items}
              dictionary={dictionary.common}
              params={params}
            />
          ),
      )}
      {/* Recommendation Car */}
      <RecommendationCar
        dictionary={dictionary.common}
        params={params}
        listCar={listRecommendCar}
      />
    </main>
  );
}



