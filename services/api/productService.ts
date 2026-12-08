import { Params } from "@/types/common";
import { customFetch } from "../http";

type ApiResponse<T> = {
  data: T;
};

export const fetchFilterTag = async () => {
  const response = await customFetch<ApiResponse<Record<string, unknown>>>('/v1/car-tags');

  return response.data;
};

export const fetchRecommendCar = async (params: Params) => {
  const response = await customFetch<ApiResponse<Record<string, unknown>>>("/v1/cars", {
    query: {
      filter: "recommended",
      limit: params.limit,
      page: params.page,
    },
  });

  return response.data;
};

export const fetchCarDetail = async (params: string) => {
  const response = await customFetch<ApiResponse<Record<string, unknown>>>(`/v1/cars/${params}`);

  return response.data;
};

export const fetchListCar = async (params: Params) => {
  const response = await customFetch<ApiResponse<Record<string, unknown>>>("/v1/cars", {
    query: {
      limit: params.limit,
      page: params.page,
      offset: params.offset,
      search: params.search,
      capacities: Array.isArray(params.capacity) ? params.capacity.join(',') : params.capacity,
      type_ids: Array.isArray(params.type) ? params.type.join(',') : params.type,
      max_price: Array.isArray(params.price) ? params.price.join(',') : params.price,
    },
  });

  return response.data;
};
