"use client";

import React, { useEffect, useMemo, useState } from "react";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import MyLocationOutlinedIcon from "@mui/icons-material/MyLocationOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import {
  LocationOption,
  getLocations,
} from "@/services/api/adminCarService";

interface LocationsMapProps {
  isVi: boolean;
  selectedLocationId?: string | number;
  compact?: boolean;
}

const calcDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
};

export default function LocationsMap({
  isVi,
  selectedLocationId,
  compact = false,
}: LocationsMapProps) {
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getLocations()
      .then((list) => {
        if (cancelled) return;
        const withCoords = (list ?? []).filter(
          (l) => l.latitude != null && l.longitude != null,
        );
        const usable = withCoords.length > 0 ? withCoords : (list ?? []);
        setLocations(usable);
        if (usable.length > 0) {
          setActiveId(usable[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setLocations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedLocationId || locations.length === 0) return;
    const found = locations.find(
      (l) => String(l.id) === String(selectedLocationId),
    );
    if (found) setActiveId(found.id);
  }, [selectedLocationId, locations]);

  const activeLocation = useMemo(
    () => locations.find((l) => l.id === activeId) ?? locations[0] ?? null,
    [locations, activeId],
  );

  const handleLocateMe = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });

        let nearest: LocationOption | null = null;
        let minDist = Infinity;
        locations.forEach((loc) => {
          if (loc.latitude != null && loc.longitude != null) {
            const d = calcDistanceKm(lat, lng, loc.latitude, loc.longitude);
            if (d < minDist) {
              minDist = d;
              nearest = loc;
            }
          }
        });
        if (nearest) {
          setActiveId((nearest as LocationOption).id);
        }
      },
      () => {
        // User declined geolocation
      },
    );
  };

  if (loading) {
    return (
      <div className="h-[240px] rounded-[var(--radius-inner)] bg-[#FAF8F5] animate-pulse" />
    );
  }

  if (locations.length === 0) return null;

  const lat = Number(activeLocation?.latitude ?? 16.0544);
  const lng = Number(activeLocation?.longitude ?? 108.2022);
  const delta = 0.04;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lng}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LocationOnOutlinedIcon sx={{ fontSize: "20px", color: "#EA6A1F" }} />
          <h3 className="text-[16px] font-bold text-[#2B2D33]">
            {isVi
              ? "Bản đồ điểm nhận / trả xe"
              : "Pickup & Drop-off Locations Map"}
          </h3>
        </div>
        <button
          type="button"
          onClick={handleLocateMe}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F7F8] hover:bg-[#139BA4] text-[#0E7C84] hover:text-white text-[12px] font-semibold transition-colors cursor-pointer"
        >
          <MyLocationOutlinedIcon sx={{ fontSize: "15px" }} />
          <span>{isVi ? "Điểm gần tôi nhất" : "Nearest to me"}</span>
        </button>
      </div>

      {/* Location Pills */}
      <div className="flex flex-wrap gap-2">
        {locations.map((loc) => {
          const isActive = activeLocation?.id === loc.id;
          const label = isVi && loc.name_vi ? loc.name_vi : loc.name;
          const dist =
            userCoords && loc.latitude != null && loc.longitude != null
              ? calcDistanceKm(
                  userCoords.lat,
                  userCoords.lng,
                  loc.latitude,
                  loc.longitude,
                )
              : null;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setActiveId(loc.id)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#EA6A1F] text-white border-[#EA6A1F]"
                  : "bg-[#FAF8F5] text-[#596780] border-[#F3EAE2] hover:border-[#EA6A1F] hover:text-[#EA6A1F]"
              }`}
            >
              {label}
              {dist != null ? ` (${dist} km)` : ""}
            </button>
          );
        })}
      </div>

      {/* Map + Active Address */}
      <div className="rounded-[var(--radius-inner)] overflow-hidden border border-[#F3E5D8] bg-white">
        <iframe
          title={`Map ${activeLocation?.name || "RentGo"}`}
          src={osmEmbedUrl}
          className={`w-full border-0 ${compact ? "h-[220px]" : "h-[280px]"}`}
          loading="lazy"
        />
        {activeLocation && (
          <div className="p-3.5 bg-[#FAF8F5] border-t border-[#F3EAE2] flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#2B2D33]">
                {isVi && activeLocation.name_vi
                  ? activeLocation.name_vi
                  : activeLocation.name}
              </p>
              {activeLocation.address && (
                <p className="text-[12px] text-[#596780] truncate">
                  {activeLocation.address}
                </p>
              )}
            </div>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#139BA4] hover:underline shrink-0"
            >
              <span>{isVi ? "Mở Google Maps" : "Open Google Maps"}</span>
              <OpenInNewIcon sx={{ fontSize: "14px" }} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
