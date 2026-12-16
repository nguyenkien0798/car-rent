import { instance } from "../axios";
import { CarDetail } from "@/types/product";

/**
 * Admin car CRUD. Uses the axios `instance`, which attaches
 * `Authorization: Bearer <access_token>` and refreshes the token on 401.
 */

export interface CarImagePayload {
  image_url: string;
  title: string;
  content: string;
  sort_order: number;
}

export interface CarPayload {
  name: string;
  brand: string;
  description: string;
  thumbnail_url: string;
  steering: string;
  gasoline: number;
  capacity: number;
  price: number;
  sale_price: number;
  car_type_id: number;
  location_id: number;
  is_popular: boolean;
  is_recommended: boolean;
  images: CarImagePayload[];
}

export interface LocationOption {
  id: number;
  name: string;
  name_vi?: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export type CarForEdit = Omit<CarDetail, "images"> & {
  thumbnail_url?: string;
  car_type_id?: number;
  location_id?: number;
  is_popular?: boolean;
  is_recommended?: boolean;
  images: (CarDetail["images"][number] & { sort_order?: number })[];
};

export const getLocations = async (): Promise<LocationOption[]> => {
  const response = await instance.get("/v1/locations");
  const data = response.data?.data;

  return Array.isArray(data) ? data : (data?.items ?? []);
};

export const getCarForEdit = async (id: number): Promise<CarForEdit> => {
  const response = await instance.get(`/v1/cars/${id}`);

  return response.data.data;
};

/** Uploads an image file and returns the absolute image URL (e.g. Cloudinary). */
export const uploadCarImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await instance.post("/v1/cars/upload", formData);
  const body = response.data;

  return (
    body?.data?.url ??
    body?.url ??
    body?.data?.path ??
    body?.path ??
    ""
  );
};

export interface UploadCarGalleryOptions {
  title?: string;
  content?: string;
  sort_order?: number;
  is_thumbnail?: boolean;
}

export const uploadCarGalleryImage = async (
  carId: number,
  file: File,
  options: UploadCarGalleryOptions = {},
) => {
  const formData = new FormData();
  formData.append("file", file);
  if (options.title !== undefined) formData.append("title", options.title);
  if (options.content !== undefined)
    formData.append("content", options.content);
  if (options.sort_order !== undefined)
    formData.append("sort_order", String(options.sort_order));
  if (options.is_thumbnail !== undefined)
    formData.append("is_thumbnail", String(options.is_thumbnail));

  const response = await instance.post(`/v1/cars/${carId}/images`, formData);
  return response.data;
};

export const deleteCarImage = (carId: number, imageId: number) =>
  instance.delete(`/v1/cars/${carId}/images/${imageId}`);

export const createCar = (payload: CarPayload) =>
  instance.post("/v1/cars", payload);

export const updateCar = (id: number, payload: CarPayload) =>
  instance.patch(`/v1/cars/${id}`, payload);

export const deleteCar = (id: number) => instance.delete(`/v1/cars/${id}`);

