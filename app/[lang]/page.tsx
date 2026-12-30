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
import { getFeaturedCars } from "@/services/api/carService";

const EMPTY_LIST_CAR = {
  items: [] as DataCardCar[],
  pagination: { total: 0, limit: 0, offset: 0 },
};

function PopularCarSkeleton() {
  return (
    <section className="max-w-[1312px] mx-auto pt-8 sm:pt-12 pb-2 px-4 sm:px-6 1xl:px-0 animate-pulse">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div className="space-y-2">
          <div className="h-3.5 w-32 rounded-full bg-black/[0.06]" />
          <div className="h-7 w-48 rounded-lg bg-black/[0.08]" />
        </div>
        <div className="h-5 w-24 rounded-md bg-black/[0.06]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 h-[420px] rounded-[28px] bg-[#16181F]/90 p-7 flex flex-col justify-between">
          <div className="h-7 w-44 rounded-full bg-white/10" />
          <div className="h-44 w-full rounded-2xl bg-white/5" />
          <div className="space-y-3">
            <div className="h-6 w-2/3 rounded bg-white/10" />
            <div className="h-10 w-full rounded-full bg-white/10" />
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="flex-1 min-h-[126px] p-4 sm:p-5 bg-white rounded-[24px] border border-black/[0.06] flex flex-col sm:flex-row gap-4 items-center"
            >
              <div className="w-full sm:w-[205px] h-[104px] rounded-[16px] bg-black/[0.05] shrink-0" />
              <div className="flex-1 w-full space-y-3">
                <div className="h-3 w-24 rounded bg-black/[0.05]" />
                <div className="h-5 w-2/3 rounded bg-black/[0.08]" />
                <div className="h-4 w-1/2 rounded bg-black/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecommendationCarSkeleton() {
  return (
    <section className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 pt-10 sm:pt-12 animate-pulse">
      <div className="border-t border-black/[0.06] pt-10 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div className="space-y-2">
            <div className="h-3.5 w-32 rounded-full bg-black/[0.06]" />
            <div className="h-7 w-52 rounded-lg bg-black/[0.08]" />
          </div>
          <div className="h-8 w-24 rounded-full bg-black/[0.06]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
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

async function PopularCarSection({
  dictionary,
  params,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const listPopularCar = await getFeaturedCars(
    "popular",
    4,
    params.lang,
  ).catch(() => EMPTY_LIST_CAR);

  return (
    <PopularCar
      dictionary={dictionary}
      params={params}
      listCar={listPopularCar}
    />
  );
}

async function RecommendationCarSection({
  dictionary,
  params,
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const listRecommendCar = await getFeaturedCars(
    "recommended",
    8,
    params.lang,
  ).catch(() => EMPTY_LIST_CAR);

  return (
    <RecommendationCar
      dictionary={dictionary}
      params={params}
      listCar={listRecommendCar}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale };
}): Promise<Metadata> {
  const dictionary = await getDictionary(params.lang);

  return {
    title: dictionary.seo.homeTitle,
    description: dictionary.seo.homeDescription,
    keywords: ["RentGo", "car rental", "thuê xe"],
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
      images: ["/images/icon_car.png"],
      siteName: "RentGo",
      locale: params.lang === "en" ? "en_US" : "vi_VN",
    },
  };
}

export default async function Home({ params }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(params.lang);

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
    <main className="pb-[56px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageSchema) }}
      />
      <h1 className="sr-only">{dictionary.seo.homeH1}</h1>
      <HeroSection dictionary={dictionary} lang={params.lang} />
      {/* Active Promotional Campaigns Banner + Countdown */}
      <CampaignBanner lang={params.lang} />
      {/* Popular (streamed) */}
      <Suspense fallback={<PopularCarSkeleton />}>
        <PopularCarSection dictionary={dictionary.common} params={params} />
      </Suspense>
      {/* Streamed Car Lists by Brand / Type */}
      <Suspense fallback={<HomeBrandSectionsSkeleton />}>
        <HomeBrandSections dictionary={dictionary.common} params={params} />
      </Suspense>
      {/* Recommendation Car (streamed) */}
      <Suspense fallback={<RecommendationCarSkeleton />}>
        <RecommendationCarSection
          dictionary={dictionary.common}
          params={params}
        />
      </Suspense>
      {/* Trust Badges Strip */}
      <TrustBadges lang={params.lang} />
    </main>
  );
}
