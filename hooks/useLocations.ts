"use client";

import { useEffect, useState } from "react";
import { LocationOption, getLocations } from "@/services/api/adminCarService";

let cachedLocations: LocationOption[] | null = null;
let inflightPromise: Promise<LocationOption[]> | null = null;

const fetchLocationsOnce = (): Promise<LocationOption[]> => {
  if (cachedLocations) return Promise.resolve(cachedLocations);
  if (!inflightPromise) {
    inflightPromise = getLocations()
      .then((list) => {
        cachedLocations = list ?? [];
        return cachedLocations;
      })
      .catch(() => [])
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
};

export function useLocations(fallback: LocationOption[] = []): LocationOption[] {
  const [locations, setLocations] = useState<LocationOption[]>(
    () => cachedLocations ?? fallback,
  );

  useEffect(() => {
    let cancelled = false;
    fetchLocationsOnce().then((list) => {
      if (!cancelled && list.length > 0) {
        setLocations(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return locations;
}
