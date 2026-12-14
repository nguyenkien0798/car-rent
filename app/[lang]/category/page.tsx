import type { Metadata } from "next";
import Category from "@/components/Category";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar } from "@/types/product";
import {
  CAR_REVALIDATE,
  getCarTags,
  getCars,
} from "@/services/api/carService";
import React, { Suspense } from "react";

type CategorySearchParams = {
  type_ids?: string;
  capacities?: string;
  brand?: string;
  brands?: string;
  max_price?: string;
  search?: string;
  pickup_location_id?: string;
  pickup_date?: string;
  dropoff_location_id?: string;
  dropoff_date?: string;
};

const fetchCarsByCategory = (searchParams: CategorySearchParams, lang: Locale) =>
  getCars({ ...searchParams, limit: 9, offset: 1 }, lang, CAR_REVALIDATE);
export async function generateMetadata({
  params,
  searchParams: {
    type_ids,
    capacities,
    brand,
    brands,
    search,
    max_price,
    pickup_date,
    pickup_location_id,
    dropoff_date,
    dropoff_location_id,
  },
}: {
  params: { lang: Locale; car_id: string };
  searchParams: {
    type_ids: string;
    capacities: string;
    brand?: string;
    brands?: string;
    search: string;
    max_price: string;
    pickup_location_id: string;
    pickup_date: string;
    dropoff_location_id: string;
    dropoff_date: string;
  };
}): Promise<Metadata> {
  const listCar = await fetchCarsByCategory(
    {
      type_ids,
      capacities,
      brand,
      brands,
      max_price,
      search,
      pickup_location_id,
      pickup_date,
      dropoff_location_id,
      dropoff_date,
    },
    params.lang,
  );

  const imageUrl = listCar.items.map(
    (item: DataCardCar) => item.thumbnail_url,
  );
  const carType = listCar.items.map((item: DataCardCar) => item.type);
  const filters = [type_ids, capacities, search, max_price]
    .filter(Boolean)
    .map((value) => decodeURIComponent(value))
    .join(" ");

  const title =
    params.lang === "en"
      ? filters
        ? `Car rental results for ${filters}`
        : "Find the best car rental"
      : filters
        ? `Kết quả thuê xe cho ${filters}`
        : "Tìm xe thuê phù hợp";

  const description =
    params.lang === "en"
      ? "Browse a wide range of rental cars with filters for type, capacity, price, and pickup location."
      : "Duyệt danh sách xe thuê đa dạng theo loại, sức chứa, giá và địa điểm nhận xe.";

  return {
    title,
    description,
    keywords: ["car rental", "DriveX", ...carType, filters || "vehicle rental"],
    alternates: {
      canonical: `/${params.lang}/category`,
      languages: {
        en: "/en/category",
        vi: "/vi/category",
        "x-default": "/en/category",
      },
    },
    openGraph: {
      type: "website",
      title,
      description,
      images: [...imageUrl],
      siteName: "DriveX",
      locale: params.lang === "en" ? "en_US" : "vi_VN",
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams: {
    type_ids,
    capacities,
    brand,
    brands,
    search,
    max_price,
    pickup_date,
    pickup_location_id,
    dropoff_date,
    dropoff_location_id,
  },
}: {
  params: { lang: Locale };
  searchParams: {
    type_ids: string;
    capacities: string;
    brand?: string;
    brands?: string;
    search: string;
    max_price: string;
    pickup_location_id: string;
    pickup_date: string;
    dropoff_location_id: string;
    dropoff_date: string;
  };
}) {
  const resolvedBrands = brands || brand;
  const [dictionary, listCar, filterTag] = await Promise.all([
    getDictionary(params.lang),
    fetchCarsByCategory(
      {
        type_ids,
        capacities,
        brands: resolvedBrands,
        max_price,
        search,
        pickup_location_id,
        pickup_date,
        dropoff_location_id,
        dropoff_date,
      },
      params.lang,
    ),
    getCarTags(params.lang, CAR_REVALIDATE).catch(() => undefined),
  ]);

  const categorySchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name:
      params.lang === "en"
        ? `Car rental results${search ? ` for ${search}` : ""}`
        : `Kết quả thuê xe${search ? ` cho ${search}` : ""}`,
    description:
      params.lang === "en"
        ? "Browse available rental cars by type, seating capacity, price, and pickup details."
        : "Duyệt danh sách xe thuê theo loại, sức chứa, giá và thông tin nhận xe.",
    numberOfItems: listCar?.pagination?.total ?? 0,
    itemListElement: (listCar?.items ?? []).map((car, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Car",
        name: car.name,
        url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com"}/${params.lang}/cars/${car.id}`,
        image: car.thumbnail_url,
        offers: {
          "@type": "Offer",
          price: car.sale_price || car.price,
          priceCurrency: "USD",
        },
      },
    })),
  };

  return (
    <Suspense>
      <main className="max-w-[1440px] mx-auto">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(categorySchema) }}
        />
        <h1 className="sr-only">
          {params.lang === "en"
            ? "Find a rental car by type, capacity and price"
            : "Tìm xe thuê theo loại, sức chứa và giá"}
        </h1>
        <div className="max-w-[1440px] mx-auto">
          <Category
            dictionary={dictionary.common}
            params={params}
            list={listCar}
            filterTag={filterTag}
            type_ids={type_ids && decodeURIComponent(type_ids)}
            capacities={capacities && decodeURIComponent(capacities)}
            brands={resolvedBrands && decodeURIComponent(resolvedBrands)}
            max_price={max_price && decodeURIComponent(max_price)}
            search={search && search}
            pickup_location_id={pickup_location_id}
            pickup_date={pickup_date && pickup_date.replaceAll("%2F", "")}
            dropoff_location_id={dropoff_location_id}
            dropoff_date={dropoff_date && dropoff_date.replaceAll("%2F", "")}
          />
        </div>
      </main>
    </Suspense>
  );
}


