"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";
import { DataCardCar } from "@/types/product";
import CardCar from "../CardCar";

export type BrandShowcaseTab = {
  key: string;
  label: string;
  total: number;
  viewAllHref: string;
  cars: DataCardCar[];
};

export default function HomeBrandShowcase({
  title,
  tabs,
  allCars,
  totalAllCount,
  dictionary,
  params,
}: {
  title: string;
  tabs: BrandShowcaseTab[];
  allCars: DataCardCar[];
  totalAllCount: number;
  dictionary: Awaited<ReturnType<typeof getDictionary>>["common"];
  params: { lang: Locale };
}) {
  const [activeKey, setActiveKey] = useState<string>("all");
  const trackRef = useRef<HTMLDivElement>(null);

  const activeTab = tabs.find((t) => t.key === activeKey);
  const displayedCars = activeKey === "all" ? allCars : activeTab?.cars ?? [];
  const activeViewAllHref =
    activeKey === "all"
      ? `/${params.lang}/category`
      : activeTab?.viewAllHref ?? `/${params.lang}/category`;

  const handleSelectTab = (key: string) => {
    setActiveKey(key);
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const handleScroll = (direction: "left" | "right") => {
    trackRef.current?.scrollBy({
      left: direction === "right" ? 328 : -328,
      behavior: "smooth",
    });
  };

  if (displayedCars.length === 0 && allCars.length === 0) {
    return null;
  }

  return (
    <section className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 pt-10 sm:pt-12">
      <div className="border-t border-black/[0.06] pt-10 sm:pt-12">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#139BA4] mb-1.5">
              {dictionary.brandShowcaseEyebrow}
            </p>
            <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#1E2430] tracking-tight leading-tight">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={activeViewAllHref}
              className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#139BA4] hover:text-[#0E7F87] transition-colors mr-1"
            >
              <span>{dictionary.viewAll}</span>
              <ArrowForwardIcon style={{ fontSize: 16 }} />
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-[#1E2430] text-[#1E2430] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeftIcon style={{ fontSize: 20 }} />
              </button>
              <button
                type="button"
                onClick={() => handleScroll("right")}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-[#1E2430] text-[#1E2430] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRightIcon style={{ fontSize: 20 }} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
          <button
            type="button"
            onClick={() => handleSelectTab("all")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
              activeKey === "all"
                ? "bg-[#1E2430] border-[#1E2430] text-white shadow-sm"
                : "bg-white border-black/[0.08] text-[#4B5563] hover:border-[#EA6A1F] hover:text-[#EA6A1F]"
            }`}
          >
            <span>{dictionary.all}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11.5px] ${
                activeKey === "all"
                  ? "bg-white/20 text-white"
                  : "bg-[#F4F5F7] text-[#6B7280]"
              }`}
            >
              {totalAllCount}
            </span>
          </button>

          {tabs.map((tab) => {
            const isActive = activeKey === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? "bg-[#1E2430] border-[#1E2430] text-white shadow-sm"
                    : "bg-white border-black/[0.08] text-[#4B5563] hover:border-[#EA6A1F] hover:text-[#EA6A1F]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11.5px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#F4F5F7] text-[#6B7280]"
                  }`}
                >
                  {tab.total}
                </span>
              </button>
            );
          })}
        </div>

        {/* Horizontal Carousel Track */}
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-3 snap-x snap-mandatory scroll-smooth"
        >
          {displayedCars.map((car) => (
            <div
              key={car.id}
              className="snap-start shrink-0 w-[285px] sm:w-[300px] lg:w-[308px]"
            >
              <CardCar list={car} dictionary={dictionary} params={params} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
