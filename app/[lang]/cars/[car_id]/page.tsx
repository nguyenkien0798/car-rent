import type { Metadata } from "next";
import React, { Suspense } from "react";
import CarDetail from "@/components/CarDetail";
import CarReviews from "@/components/CarReviews";
import RecentCarDetail from "@/components/RecentCarDetail";
import RecommendationCarDetail from "@/components/RecommendationCarDetail";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { ImageCarDetail } from "@/types/product";
import {
  getCarDetail,
  getCarReviews,
  getFeaturedCars,
} from "@/services/api/carService";

function CarReviewsSkeleton() {
  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-6 animate-pulse">
      <div className="bg-white rounded-[var(--radius-card)] p-6 space-y-4">
        <div className="h-6 w-40 rounded bg-black/[0.08]" />
        {[...Array(2)].map((_, idx) => (
          <div key={idx} className="space-y-2 pt-2 border-t border-black/[0.05]">
            <div className="h-4 w-48 rounded bg-black/[0.06]" />
            <div className="h-3.5 w-full rounded bg-black/[0.05]" />
            <div className="h-3.5 w-2/3 rounded bg-black/[0.05]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function RecommendedCarsSkeleton() {
  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 pb-[32px] animate-pulse">
      <div className="h-6 w-48 rounded bg-black/[0.08] mb-4" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-[22px] border border-black/[0.05] overflow-hidden"
          >
            <div className="h-[180px] bg-black/[0.05]" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-2/3 rounded bg-black/[0.08]" />
              <div className="h-3.5 w-1/2 rounded bg-black/[0.05]" />
              <div className="h-8 w-full rounded-full bg-black/[0.06]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function CarReviewsSection({
  dictionary,
  lang,
  car_id,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  lang: Locale;
  car_id: string;
}) {
  const listCarReview = await getCarReviews(car_id, 4, 1, lang).catch(() => ({
    items: [],
    pagination: { total: 0, limit: 4, offset: 1 },
    total_review: 0,
  }));

  return (
    <CarReviews
      dictionary={dictionary}
      params={lang}
      car_id={car_id}
      listCarReview={listCarReview}
    />
  );
}

async function RecommendedCarsSection({
  dictionary,
  params,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const listCar = await getFeaturedCars("recommended", 4, params.lang).catch(
    () => ({
      items: [],
      pagination: { total: 0, limit: 4, offset: 0 },
    }),
  );

  if (!listCar.items.length) {
    return null;
  }

  return (
    <RecommendationCarDetail
      dictionary={dictionary}
      params={params}
      listCar={listCar}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale; car_id: string };
}): Promise<Metadata> {
  const car = await getCarDetail(params.car_id, params.lang);

  const imageUrl = car.images.map(
    (item: ImageCarDetail) => item.image_url,
  );
  const description = car.description || `Explore ${car.name} at RentGo.`;

  return {
    title: car.name,
    description,
    keywords: [
      car.name,
      ...(car.brand ? [car.brand] : []),
      car.car_type,
      "RentGo",
      "car rental",
    ],
    category: car.car_type,
    alternates: {
      canonical: `/${params.lang}/cars/${params.car_id}`,
      languages: {
        en: `/en/cars/${params.car_id}`,
        vi: `/vi/cars/${params.car_id}`,
        "x-default": `/en/cars/${params.car_id}`,
      },
    },
    openGraph: {
      type: "website",
      title: car.name,
      description,
      images: [...imageUrl],
      siteName: "RentGo",
      locale: params.lang === "en" ? "en_US" : "vi_VN",
    },
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: { lang: Locale; car_id: string };
}) {
  const [dictionary, car] = await Promise.all([
    getDictionary(params.lang),
    getCarDetail(params.car_id, params.lang),
  ]);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn"
  ).replace(/\/+$/, "");
  const pageUrl = `${siteUrl}/${params.lang}/cars/${params.car_id}`;
  const isVi = params.lang === "vi";

  const ratingValue = Number(car.avg_rating ?? 0);
  const effectivePrice =
    car.sale_price && car.sale_price > 0 && car.sale_price < car.price
      ? car.sale_price
      : car.price;
  const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const carSchema = {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    sku: `RENTGO-${car.id}`,
    name: car.name,
    description:
      car.description ||
      (isVi
        ? `Thuê xe ${car.name} giá tốt tại RentGo.`
        : `Rent ${car.name} at great daily rates on RentGo.`),
    image: (car.images ?? []).map((item: ImageCarDetail) => item.image_url),
    url: pageUrl,
    brand: {
      "@type": "Brand",
      name: car.brand || "RentGo",
    },
    bodyType: car.car_type,
    vehicleTransmission: car.steering,
    seatingCapacity: car.capacity,
    fuelType: car.gasoline ? "Gasoline" : undefined,
    offers: {
      "@type": "Offer",
      price: effectivePrice,
      priceCurrency: "USD",
      priceValidUntil,
      availability: "https://schema.org/InStock",
      url: pageUrl,
      seller: {
        "@type": "Organization",
        name: "RentGo",
        url: siteUrl,
      },
    },
    ...(ratingValue > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(ratingValue.toFixed(1)),
            ratingCount: 1,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isVi ? "Trang chủ" : "Home",
        item: `${siteUrl}/${params.lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isVi ? "Xe cho thuê" : "Cars",
        item: `${siteUrl}/${params.lang}/category`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: car.name,
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="max-w-[1312px] mx-auto pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(carSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Car Detail */}
      <CarDetail
        dictionary={dictionary.common}
        car_id={params.car_id}
        productCarDetail={car}
        lang={params.lang}
      />

      {/* Car Review (streamed) */}
      <Suspense fallback={<CarReviewsSkeleton />}>
        <CarReviewsSection
          dictionary={dictionary.common}
          lang={params.lang}
          car_id={params.car_id}
        />
      </Suspense>

      {/* Recent Car */}
      <RecentCarDetail dictionary={dictionary.common} params={params} />

      {/* Recommendation Car (streamed) */}
      <Suspense fallback={<RecommendedCarsSkeleton />}>
        <RecommendedCarsSection
          dictionary={dictionary.common}
          params={params}
        />
      </Suspense>
    </div>
  );
}
