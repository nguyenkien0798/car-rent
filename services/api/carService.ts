import dayjs from "dayjs";
import { customFetch } from "../http";
import { instance } from "../axios";
import {
  CarDetail,
  FavoriteCarResponse,
  FilterTag,
  ListCar,
  ListCarReview,
} from "@/types/product";

const formatDate = (date?: string) =>
  date ? dayjs(date).format("MM/DD/YYYY") : undefined;

export type CarListFilter = {
  limit?: number;
  offset?: number;
  type_ids?: string;
  capacities?: string;
  brand?: string;
  brands?: string;
  max_price?: string;
  search?: string;
  pickup_location_id?: string;
  pickup_date?: string;
  dropoff_location_id?: string;
  dropoff_date?: string;
  campaign_id?: string | number;
  on_campaign?: boolean | string;
};

const CLIENT_CAR_TAGS_TTL_MS = 5 * 60 * 1000;
const clientCarTagsCache = new Map<
  string,
  { expiresAt: number; promise: Promise<FilterTag> }
>();

export const getCarTags = async (lang?: string, revalidate?: number) => {
  if (typeof window !== "undefined") {
    const cacheKey = lang || "default";
    const cached = clientCarTagsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.promise;
    }

    const promise = customFetch<{ data: FilterTag }>("/v1/car-tags", {
      lang,
      revalidate,
    })
      .then((response) => response.data)
      .catch((error) => {
        clientCarTagsCache.delete(cacheKey);
        throw error;
      });

    clientCarTagsCache.set(cacheKey, {
      expiresAt: Date.now() + CLIENT_CAR_TAGS_TTL_MS,
      promise,
    });

    return promise;
  }

  const response = await customFetch<{ data: FilterTag }>("/v1/car-tags", {
    lang,
    revalidate,
  });

  return response.data;
};

export const getCars = async (
  filter: CarListFilter,
  lang?: string,
  revalidate?: number,
) => {
  const response = await customFetch<{ data: ListCar }>("/v1/cars", {
    query: {
      limit: filter.limit,
      offset: filter.offset,
      type_ids: filter.type_ids || undefined,
      capacities: filter.capacities || undefined,
      brand: filter.brand || undefined,
      brands: filter.brands || undefined,
      max_price: filter.max_price || undefined,
      search: filter.search || undefined,
      pickup_location_id: filter.pickup_location_id || undefined,
      pickup_date: formatDate(filter.pickup_date),
      dropoff_location_id: filter.dropoff_location_id || undefined,
      dropoff_date: formatDate(filter.dropoff_date),
      campaign_id: filter.campaign_id ? String(filter.campaign_id) : undefined,
      on_campaign:
        filter.on_campaign === true || filter.on_campaign === "true"
          ? "true"
          : undefined,
    },
    lang,
    revalidate,
  });

  return response.data;
};

/**
 * Server-side fetchers (Server Components / generateMetadata).
 * Identical calls in generateMetadata and the page are deduped by Next, and the
 * result is cached for CAR_REVALIDATE seconds so crawlers get fast, stable HTML.
 */
export const CAR_REVALIDATE = 300;

export const getCarDetail = async (carId: string, lang?: string) => {
  const response = await customFetch<{ data: CarDetail }>(
    `/v1/cars/${carId}`,
    { lang, revalidate: CAR_REVALIDATE },
  );

  return response.data;
};

export const getFeaturedCars = async (
  filter: "recommended" | "popular",
  limit: number,
  lang?: string,
) => {
  const response = await customFetch<{ data: ListCar }>("/v1/cars", {
    query: { filter, limit, page: 1 },
    lang,
    revalidate: CAR_REVALIDATE,
  });

  return response.data;
};

export const getCarReviews = async (
  carId: string,
  limit: number,
  offset: number,
  lang?: string,
) => {
  const response = await customFetch<{ data: ListCarReview }>("/v1/reviews", {
    query: { car_id: carId, limit, offset },
    lang,
    revalidate: CAR_REVALIDATE,
  });

  return response.data;
};

export const addFavoriteCar = async (
  carId: number,
): Promise<FavoriteCarResponse> => {
  const response = await instance.post(`/v1/cars/${carId}/favorite`);
  return response.data.data;
};

export const removeFavoriteCar = async (
  carId: number,
): Promise<FavoriteCarResponse> => {
  const response = await instance.delete(`/v1/cars/${carId}/favorite`);
  return response.data.data;
};

export const getFavoriteCars = async (params?: {
  page?: number;
  limit?: number;
}): Promise<ListCar> => {
  const response = await instance.get("/v1/cars/favorites", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
    },
  });
  return response.data.data;
};

export interface CarBookedRange {
  pickup_date: string;
  dropoff_date: string;
}

export interface CarAvailabilityResponse {
  car_id: number;
  booked_ranges: CarBookedRange[];
}

export const getCarAvailability = async (
  carId: number | string,
  params?: { from?: string; to?: string },
): Promise<CarAvailabilityResponse> => {
  const response = await instance.get(`/v1/cars/${carId}/availability`, {
    params: {
      from: params?.from,
      to: params?.to,
    },
  });
  return response.data.data;
};
