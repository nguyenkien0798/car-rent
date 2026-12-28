import React, { Suspense } from "react";
import type { Metadata } from "next";
import HeroSection from "@/components/HeroSection";
import CampaignBanner from "@/components/CampaignBanner";
import PopularCar from "@/components/PopularCar";
import HomeBrandSections, {
  HomeBrandSectionsSkeleton,
} from "@/components/HomeBrandSections";
import RecommendationCar from "@/components/RecommendationCar";
import TrustBadges from "@/components/TrustBadges";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { DataCardCar } from "@/types/product";
import {
  CAR_REVALIDATE,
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
  const [dictionary, listRecommendCar] = await Promise.all([
    getDictionary(params.lang),
    getFeaturedCars("recommended", 8, params.lang).catch(() => EMPTY_LIST_CAR),
  ]);

  const imageUrl = listRecommendCar.items.map(
    (item: DataCardCar) => item.thumbnail_url,
  );
  const carType = listRecommendCar.items.map(
    (item: DataCardCar) => item.type,
  );
  const carName = listRecommendCar.items.map(
    (item: DataCardCar) => item.name,
  );

  return {
    title: dictionary.seo.homeTitle,
    description: dictionary.seo.homeDescription,
    keywords: [...carName, "RentGo", "car rental", ...carType],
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
      title: dictionary.seo.homeSiteName,
      description: dictionary.seo.homeDescription,
      images: [...imageUrl],
      siteName: "RentGo",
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

  const homepageSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dictionary.seo.homeSiteName,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn"}/${params.lang}`,
    description: dictionary.seo.homeDescription,
    publisher: {
      "@type": "Organization",
      name: "RentGo",
      logo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn"}/images/icon_car.png`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn"}/${params.lang}/category?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <main className="pb-[40px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageSchema) }}
      />
      <h1 className="sr-only">{dictionary.seo.homeH1}</h1>
      <HeroSection
        dictionary={dictionary}
        lang={params.lang}
        carTypes={filterTag?.types ?? []}
      />
      {/* Active Promotional Campaigns Banner + Countdown */}
      <CampaignBanner lang={params.lang} />
      {/* Popular */}
      <PopularCar
        dictionary={dictionary.common}
        params={params}
        listCar={listPopularCar}
      />
      {/* Streamed Car Lists by Brand / Type */}
      <Suspense fallback={<HomeBrandSectionsSkeleton />}>
        <HomeBrandSections dictionary={dictionary.common} params={params} />
      </Suspense>
      {/* Recommendation Car */}
      <RecommendationCar
        dictionary={dictionary.common}
        params={params}
        listCar={listRecommendCar}
      />
      {/* Trust Badges Strip */}
      <TrustBadges lang={params.lang} />
    </main>
  );
}



