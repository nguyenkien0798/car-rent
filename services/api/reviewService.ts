import { instance } from "../axios";
import {
  CarReview,
  CreateReviewPayload,
  ListCarReview,
  ReviewEligibility,
  UpdateReviewPayload,
} from "@/types/product";

export const fetchCarReviews = async (params: {
  car_id: number | string;
  limit?: number;
  offset?: number;
}): Promise<ListCarReview> => {
  const response = await instance.get("/v1/reviews", {
    params: {
      car_id: params.car_id,
      limit: params.limit ?? 4,
      offset: params.offset ?? 1,
    },
  });
  return response.data.data;
};

export const getReviewEligibility = async (
  carId: number | string,
): Promise<ReviewEligibility> => {
  const response = await instance.get("/v1/reviews/eligibility", {
    params: { car_id: carId },
  });
  return response.data.data;
};

export const getMyReviews = async (params?: {
  car_id?: number | string;
  limit?: number;
  offset?: number;
}): Promise<ListCarReview> => {
  const response = await instance.get("/v1/reviews/me", {
    params: {
      ...(params?.car_id !== undefined ? { car_id: params.car_id } : {}),
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 1,
    },
  });
  return response.data.data;
};

export const getReviewDetail = async (
  reviewId: number | string,
): Promise<CarReview> => {
  const response = await instance.get(`/v1/reviews/${reviewId}`);
  return response.data.data;
};

export const createReview = async (
  payload: CreateReviewPayload,
): Promise<CarReview> => {
  const response = await instance.post("/v1/reviews", payload);
  return response.data.data;
};

export const updateReview = async (
  reviewId: number | string,
  payload: UpdateReviewPayload,
): Promise<CarReview> => {
  const response = await instance.patch(`/v1/reviews/${reviewId}`, payload);
  return response.data.data;
};

export const deleteReview = async (
  reviewId: number | string,
): Promise<void> => {
  await instance.delete(`/v1/reviews/${reviewId}`);
};
