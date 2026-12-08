import type { Metadata } from "next";
import React from "react";
import CarDetail from "@/components/CarDetail";
import CarReviews from "@/components/CarReviews";
import FilterFindCar from "@/components/FilterFindCar";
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
    car.description || `Explore ${car.name} at DriveX.`;

  return {
    title: car.name,
    description,
    keywords: [
      car.name,
      car.car_type,
      "DriveX",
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
      siteName: "DriveX",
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

  const schema = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.name,
    description: car.description,
    image: car.images.map((item: ImageCarDetail) => item.image_url),
    brand: {
      "@type": "Brand",
      name: "DriveX",
    },
    vehicleType: car.car_type,
    seatingCapacity: car.capacity,
    fuelType: car.gasoline ? "Gasoline" : "Unknown",
    offers: {
      "@type": "Offer",
      price: car.sale_price || car.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com"}/${params.lang}/cars/${params.car_id}`,
    },
  };

  return (
    <div className="1xl:w-[1312px] mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="pt-[10px] pb-[32px]">
        <FilterFindCar dictionary={dictionary.common} params={params.lang} />
      </div>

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



