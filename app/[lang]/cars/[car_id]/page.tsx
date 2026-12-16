import type { Metadata } from "next";
import React from "react";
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

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale; car_id: string };
}): Promise<Metadata> {
  const car = await getCarDetail(params.car_id, params.lang);

  const imageUrl = car.images.map(
    (item: ImageCarDetail) => item.image_url,
  );
  const description =
    car.description || `Explore ${car.name} at RentGo.`;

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
  const dictionary = await getDictionary(params.lang);

  const [car, listCar, listCarReview] = await Promise.all([
    getCarDetail(params.car_id, params.lang),
    getFeaturedCars("recommended", 4, params.lang),
    getCarReviews(params.car_id, 4, 1, params.lang),
  ]);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn"
  ).replace(/\/+$/, "");
  const pageUrl = `${siteUrl}/${params.lang}/cars/${params.car_id}`;
  const isVi = params.lang === "vi";

  const reviewItems = listCarReview?.items ?? [];
  const reviewCount =
    listCarReview?.pagination?.total ?? reviewItems.length ?? 0;
  const ratingValue = Number(car.avg_rating ?? 0);
  const effectivePrice =
    car.sale_price && car.sale_price > 0 && car.sale_price < car.price
      ? car.sale_price
      : car.price;
  const priceValidUntil = new Date(
    Date.now() + 365 * 24 * 60 * 60 * 1000,
  )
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
    ...(reviewCount > 0 && ratingValue > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(ratingValue.toFixed(1)),
            reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(reviewItems.length > 0
      ? {
          review: reviewItems.map((rev) => ({
            "@type": "Review",
            author: {
              "@type": "Person",
              name: rev.user_name || "RentGo Customer",
            },
            datePublished: rev.created_at,
            reviewBody: rev.content,
            reviewRating: {
              "@type": "Rating",
              ratingValue: rev.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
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

      {/* Car Review */}
      <CarReviews
        dictionary={dictionary.common}
        params={params.lang}
        car_id={params.car_id}
        listCarReview={listCarReview}
      />

      {/* Recent Car */}
      <RecentCarDetail dictionary={dictionary.common} params={params} />

      {/* Recommendation Car */}
      <RecommendationCarDetail
        dictionary={dictionary.common}
        params={params}
        listCar={listCar}
      />
    </div>
  );
}



