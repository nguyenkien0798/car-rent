"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import { Locale } from "@/i18n-config";
import {
  ActiveCampaign,
  getActiveCampaigns,
} from "@/services/api/campaignService";

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export const getCountdownParts = (endAt: string): CountdownParts => {
  const diffMs = new Date(endAt).getTime() - Date.now();
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, expired: false };
};

const pad2 = (n: number) => String(n).padStart(2, "0");

export default function CampaignBanner({ lang }: { lang: Locale }) {
  const isVi = lang === "vi";
  const [campaigns, setCampaigns] = useState<ActiveCampaign[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getActiveCampaigns()
      .then((list) => {
        if (!cancelled) setCampaigns(list ?? []);
      })
      .catch(() => {
        if (!cancelled) setCampaigns([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (campaigns.length === 0) return;
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [campaigns.length]);

  if (campaigns.length === 0) {
    return null;
  }

  const current = campaigns[activeIndex % campaigns.length];
  const countdown = getCountdownParts(current.end_at);
  const badgeLabel =
    current.badge_text ||
    (current.discount_type === "percent"
      ? `-${current.discount_value}%`
      : `-$${current.discount_value}`);

  const featuredCars = current.featured_cars ?? [];

  return (
    <section className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 mt-8 mb-6">
      <div className="relative rounded-[24px] overflow-hidden border border-[#FADAC1] shadow-[0_14px_38px_-14px_rgba(234,106,31,0.28)] bg-gradient-to-br from-[#1E2430] via-[#2B221E] to-[#432312] text-white">
        {/* Optional Background Banner Image */}
        {current.banner_url && (
          <>
            <img
              src={current.banner_url}
              alt={current.name}
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1E2430]/95 via-[#1E2430]/75 to-[#1E2430]/55" />
          </>
        )}

        <div className="relative z-10 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left Info */}
            <div className="max-w-[640px]">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#EA6A1F] to-[#F59E0B] text-white text-[12px] font-extrabold shadow-sm">
                  <LocalFireDepartmentIcon sx={{ fontSize: "15px" }} />
                  <span>{badgeLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-zinc-200 text-[12px] font-bold">
                  <DirectionsCarOutlinedIcon sx={{ fontSize: "15px" }} />
                  <span>
                    {current.car_count}{" "}
                    {isVi ? "xe đang ưu đãi" : "cars on sale"}
                  </span>
                </span>
              </div>

              <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-tight tracking-tight">
                {current.name}
              </h2>

              {current.description && (
                <p className="mt-2 text-[13.5px] sm:text-[14.5px] text-zinc-200 leading-relaxed line-clamp-2">
                  {current.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/${lang}/category?campaign_id=${current.id}`}
                  className="inline-flex items-center gap-2 h-[44px] px-5 rounded-[12px] bg-gradient-to-r from-[#EA6A1F] to-[#D45A14] hover:from-[#D45A14] hover:to-[#BC4E0F] text-white text-[14px] font-bold shadow-md transition-all"
                >
                  <span>
                    {isVi ? "Xem tất cả xe ưu đãi" : "View All Promo Cars"}
                  </span>
                  <ArrowForwardIcon sx={{ fontSize: "17px" }} />
                </Link>

                {campaigns.length > 1 && (
                  <div className="flex items-center gap-1.5 ml-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) =>
                            (prev - 1 + campaigns.length) % campaigns.length,
                        )
                      }
                      aria-label="Previous campaign"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronLeftIcon sx={{ fontSize: "20px" }} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % campaigns.length)
                      }
                      aria-label="Next campaign"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <ChevronRightIcon sx={{ fontSize: "20px" }} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Countdown */}
            {!countdown.expired && (
              <div className="shrink-0">
                <p className="text-[11.5px] uppercase tracking-wider font-bold text-[#FBBF24] mb-2 lg:text-right">
                  {isVi ? "Kết thúc sau" : "Ends in"}
                </p>
                <div className="flex items-center gap-2">
                  {[
                    { val: countdown.days, label: isVi ? "Ngày" : "Days" },
                    { val: countdown.hours, label: isVi ? "Giờ" : "Hrs" },
                    { val: countdown.minutes, label: isVi ? "Phút" : "Min" },
                    { val: countdown.seconds, label: isVi ? "Giây" : "Sec" },
                  ].map((unit, idx) => (
                    <div
                      key={idx}
                      className="w-[62px] sm:w-[68px] py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs text-center"
                    >
                      <p className="text-[22px] sm:text-[25px] font-extrabold leading-none font-mono text-white">
                        {pad2(unit.val)}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-300 font-semibold">
                        {unit.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Featured Cars Strip */}
          {featuredCars.length > 0 && (
            <div className="mt-6 pt-5 border-t border-white/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {featuredCars.slice(0, 4).map((car) => (
                  <Link
                    key={car.id}
                    href={`/${lang}/cars/${car.id}`}
                    className="group flex items-center gap-3 p-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all"
                  >
                    <div className="w-[74px] h-[54px] rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={car.thumbnail_url}
                        alt={car.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-white truncate">
                        {car.name}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="text-[14px] font-extrabold text-[#FBBF24]">
                          ${car.campaign_price}
                        </span>
                        <span className="text-[11px] text-zinc-400 line-through">
                          ${car.original_price}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Dots */}
          {campaigns.length > 1 && (
            <div className="mt-4 flex justify-center gap-1.5">
              {campaigns.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Campaign ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-7 bg-[#EA6A1F]"
                      : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
