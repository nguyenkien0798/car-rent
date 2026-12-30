"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import DirectionsCarFilledOutlinedIcon from "@mui/icons-material/DirectionsCarFilledOutlined";
import CarHero from "../../public/images/hero-car.png";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { RootState } from "@/redux/store";
import { saveDataPickUpAndDropOff } from "@/redux/slice/product";
import { appendQueryString } from "@/utils/helpers";
import { useLocations } from "@/hooks/useLocations";
import { getCarTags } from "@/services/api/carService";
import { Types } from "@/types/product";

export default function HeroSection({
  dictionary,
  lang,
  carTypes = [],
}: {
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  lang: Locale;
  carTypes?: Types[];
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const isVi = lang === "vi";
  const locations = useLocations([
    { id: 1, name: "Da Nang", name_vi: dictionary.common.danang },
    { id: 2, name: "Quang Nam", name_vi: dictionary.common.quangnam },
  ]);
  const { dataPickUpAndDropOff } = useSelector(
    (state: RootState) => state.product,
  );

  const todayStr = dayjs().format("YYYY-MM-DD");
  const [pickupLocationId, setPickupLocationId] = useState<string>("");
  const [pickupTime, setPickupTime] = useState<string>("09:00");
  const [pickupDate, setPickupDate] = useState<string>(todayStr);
  const [dropoffLocationId, setDropoffLocationId] = useState<string>("");
  const [dropoffTime, setDropoffTime] = useState<string>("09:00");
  const [dropoffDate, setDropoffDate] = useState<string>(todayStr);
  const [resolvedTypes, setResolvedTypes] = useState<Types[]>(carTypes);
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(
    carTypes?.[0]?.id ?? null,
  );

  useEffect(() => {
    if (carTypes.length > 0) {
      setResolvedTypes(carTypes);
      setSelectedTypeId((prev) => prev ?? carTypes[0]?.id ?? null);
      return;
    }

    let cancelled = false;
    getCarTags(lang)
      .then((res) => {
        if (cancelled) return;
        const nextTypes = res?.types ?? [];
        setResolvedTypes(nextTypes);
        if (nextTypes.length > 0) {
          setSelectedTypeId((prev) => prev ?? nextTypes[0].id);
        }
      })
      .catch(() => {
        // Ignore silent quick-type preload error
      });

    return () => {
      cancelled = true;
    };
  }, [carTypes, lang]);

  useEffect(() => {
    if (dataPickUpAndDropOff?.pickup_location_id) {
      setPickupLocationId(dataPickUpAndDropOff.pickup_location_id);
    }
    if (dataPickUpAndDropOff?.pickup_date) {
      const parsed = dayjs(dataPickUpAndDropOff.pickup_date);
      if (parsed.isValid()) setPickupDate(parsed.format("YYYY-MM-DD"));
    }
    if (dataPickUpAndDropOff?.dropoff_location_id) {
      setDropoffLocationId(dataPickUpAndDropOff.dropoff_location_id);
    }
    if (dataPickUpAndDropOff?.dropoff_date) {
      const parsed = dayjs(dataPickUpAndDropOff.dropoff_date);
      if (parsed.isValid()) setDropoffDate(parsed.format("YYYY-MM-DD"));
    }
  }, [dataPickUpAndDropOff]);

  const quickTypes = resolvedTypes.slice(0, 2);

  const handleFindCar = () => {
    const parsedPickup = pickupDate ? dayjs(pickupDate) : dayjs();
    const parsedDropoff = dropoffDate ? dayjs(dropoffDate) : parsedPickup;

    dispatch(
      saveDataPickUpAndDropOff({
        pickup_location_id: pickupLocationId,
        pickup_date: parsedPickup.toString(),
        dropoff_location_id: dropoffLocationId,
        dropoff_date: parsedDropoff.toString(),
      }),
    );

    const targetUrl = appendQueryString(`/${lang}/category`, {
      pickup_location_id: pickupLocationId || undefined,
      pickup_date: parsedPickup.toISOString(),
      dropoff_location_id: dropoffLocationId || undefined,
      dropoff_date: parsedDropoff.toISOString(),
      type_ids: selectedTypeId ? String(selectedTypeId) : undefined,
    });

    router.push(targetUrl, { scroll: true });
  };

  return (
    <section className="relative bg-[#FBFAF5] pb-10 overflow-x-clip">
      <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0">
        {/* Top Hero Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 pt-2 lg:pt-4">
          {/* Left Copy */}
          <div className="lg:col-span-5 z-10 lg:pb-12">
            <h2 className="text-[34px] sm:text-[44px] lg:text-[50px] font-extrabold text-[#2B2D33] leading-[1.14] tracking-tight">
              {dictionary.banner.titleRentalCarLeft}
            </h2>
            <p className="mt-5 text-[14px] sm:text-[15px] text-[#6B7280] leading-[1.75] max-w-[440px]">
              {dictionary.banner.contentRentalCarLeft}
            </p>
            <div className="mt-5">
              <Link
                href={`/${lang}/category`}
                className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#139BA4] hover:text-[#0E7F87] transition-colors"
              >
                <span>{dictionary.common.viewAll}</span>
                <span aria-hidden="true">&raquo;</span>
              </Link>
            </div>
          </div>

          {/* Right Luxury SUV over CSS Orange Box */}
          <div className="lg:col-span-7 relative flex items-end justify-end pt-6 sm:pt-8 lg:pt-6">
            {/* Pure CSS Orange Backdrop Box (tucks seamlessly behind Booking Card) */}
            <div className="w-[80%] sm:w-[78%] lg:w-[78%] h-[220px] sm:h-[300px] lg:h-[350px] mr-3 sm:mr-5 bg-[var(--color-primary)] rounded-t-[24px] shadow-[0_20px_48px_-24px_rgba(234,106,31,0.5)]" />

            {/* Transparent SUV PNG protruding past both left and right edges of the orange box */}
            <div className="absolute inset-x-0 bottom-3 sm:bottom-5 lg:bottom-6 z-10 flex justify-end pointer-events-none">
              <Image
                src={CarHero}
                alt="Premium Rental SUV"
                width={960}
                height={480}
                priority
                className="w-[96%] sm:w-[92%] lg:w-[96%] max-w-[680px] h-auto object-contain select-none"
              />
            </div>
          </div>
        </div>

        {/* Floating Integrated Booking / Search Card sitting flush over the bottom of the orange box */}
        <div className="relative z-20 bg-white rounded-[12px] shadow-[0_12px_36px_-10px_rgba(43,45,51,0.12)] border border-zinc-100 px-5 py-6 sm:px-8 sm:py-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* Column 1: Where to pick up + Pickup Time & Date */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-[#2B2D33] mb-2">
                  {dictionary.common.pickUp} &bull; {dictionary.common.location}
                </label>
                <div className="flex items-center gap-2 h-[40px] px-3 bg-white border border-zinc-300 rounded-[6px] focus-within:border-[#EA6A1F] transition-colors">
                  <LocationOnOutlinedIcon
                    sx={{
                      fontSize: "17px",
                      color: "#6B7280",
                      flexShrink: 0,
                    }}
                  />
                  <select
                    value={pickupLocationId}
                    onChange={(e) => setPickupLocationId(e.target.value)}
                    className="flex-1 min-w-0 h-full text-[13px] text-[#4B5563] bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="">{dictionary.common.selectYourCity}</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={String(loc.id)}>
                        {isVi && loc.name_vi ? loc.name_vi : loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#2B2D33] mb-2">
                  {dictionary.common.pickUp} &bull; {dictionary.common.date}
                </label>
                <div className="grid grid-cols-2 border border-zinc-300 rounded-[6px] overflow-hidden bg-white focus-within:border-[#EA6A1F] transition-colors">
                  <div className="flex items-center gap-1.5 h-[40px] px-2.5 border-r border-zinc-300">
                    <AccessTimeOutlinedIcon
                      sx={{
                        fontSize: "15px",
                        color: "#6B7280",
                        flexShrink: 0,
                      }}
                    />
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="flex-1 min-w-0 h-full text-[12px] text-[#4B5563] bg-transparent focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 h-[40px] px-2.5">
                    <CalendarTodayOutlinedIcon
                      sx={{
                        fontSize: "14px",
                        color: "#6B7280",
                        flexShrink: 0,
                      }}
                    />
                    <input
                      type="date"
                      min={todayStr}
                      value={pickupDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPickupDate(val);
                        if (dropoffDate && val > dropoffDate) {
                          setDropoffDate(val);
                        }
                      }}
                      className="flex-1 min-w-0 h-full text-[12px] text-[#4B5563] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Destination + Return Time & Date */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-[#2B2D33] mb-2">
                  {dictionary.common.dropOff} &bull;{" "}
                  {dictionary.common.location}
                </label>
                <div className="flex items-center gap-2 h-[40px] px-3 bg-white border border-zinc-300 rounded-[6px] focus-within:border-[#EA6A1F] transition-colors">
                  <LocationOnOutlinedIcon
                    sx={{
                      fontSize: "17px",
                      color: "#6B7280",
                      flexShrink: 0,
                    }}
                  />
                  <select
                    value={dropoffLocationId}
                    onChange={(e) => setDropoffLocationId(e.target.value)}
                    className="flex-1 min-w-0 h-full text-[13px] text-[#4B5563] bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="">{dictionary.common.selectYourCity}</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={String(loc.id)}>
                        {isVi && loc.name_vi ? loc.name_vi : loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#2B2D33] mb-2">
                  {dictionary.common.dropOff} &bull; {dictionary.common.date}
                </label>
                <div className="grid grid-cols-2 border border-zinc-300 rounded-[6px] overflow-hidden bg-white focus-within:border-[#EA6A1F] transition-colors">
                  <div className="flex items-center gap-1.5 h-[40px] px-2.5 border-r border-zinc-300">
                    <AccessTimeOutlinedIcon
                      sx={{
                        fontSize: "15px",
                        color: "#6B7280",
                        flexShrink: 0,
                      }}
                    />
                    <input
                      type="time"
                      value={dropoffTime}
                      onChange={(e) => setDropoffTime(e.target.value)}
                      className="flex-1 min-w-0 h-full text-[12px] text-[#4B5563] bg-transparent focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 h-[40px] px-2.5">
                    <CalendarTodayOutlinedIcon
                      sx={{
                        fontSize: "14px",
                        color: "#6B7280",
                        flexShrink: 0,
                      }}
                    />
                    <input
                      type="date"
                      min={pickupDate || todayStr}
                      value={dropoffDate}
                      onChange={(e) => setDropoffDate(e.target.value)}
                      className="flex-1 min-w-0 h-full text-[12px] text-[#4B5563] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Car Type Square Cards + Teal Search Car Button */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
              {quickTypes.length > 0 && (
                <div>
                  <label className="block text-[13px] font-bold text-[#2B2D33] mb-2">
                    {dictionary.common.typeCar}
                  </label>
                  <div className="flex items-center gap-3">
                    {quickTypes.map((type) => {
                      const isSelected = selectedTypeId === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() =>
                            setSelectedTypeId(isSelected ? null : type.id)
                          }
                          className={`flex-1 max-w-[110px] h-[64px] flex flex-col items-center justify-center rounded-[8px] border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#EA6A1F] border-[#EA6A1F] text-white shadow-sm"
                              : "bg-white border-[#F3D1BA] text-[#EA6A1F] hover:bg-[#FFF5EE]"
                          }`}
                        >
                          <DirectionsCarFilledOutlinedIcon
                            sx={{ fontSize: "24px" }}
                          />
                          <span className="mt-0.5 text-[12px] font-semibold truncate max-w-[90px]">
                            {type.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleFindCar}
                className="w-full max-w-[232px] h-[40px] inline-flex items-center justify-center rounded-[6px] bg-[#139BA4] hover:bg-[#0E7F87] text-white text-[13px] font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {dictionary.common.findCar}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
