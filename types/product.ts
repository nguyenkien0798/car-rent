import { Pagination } from "./common"

export interface RootProduct {
  filterTag: FilterTag;
  recommendCar: ListCar;
  recommendCarDetail?: ListCar;
  carDetail?: CarDetail;
  listCar: ListCar;
  dataPickUpAndDropOff?: LocalPickUpAndDropOff;
  favoriteCarIds: number[];
  favoriteIdsLoaded: boolean;
  compareCars: DataCardCar[];
}

export interface LocalPickUpAndDropOff {
  pickup_location_id?: string;
  pickup_date?: string;
  dropoff_location_id?: string;
  dropoff_date?: string;
}

export interface FilterTag {
  types: Types[];
  capacities: CapacityType[];
  brands?: BrandType[];
  price_range: Prices;
}

export interface BrandType {
  name: string;
  total: number;
}

export interface Types {
  id: number;
  name: string;
  total: number;
}

export interface CapacityType {
  id: number;
  name: string;
  total: number;
}

export interface Prices {
  min: number;
  max: number;
}

export interface ListCar {
  items: DataCardCar[];
  pagination: Pagination;
}

export interface ActiveCarCampaign {
  id: number;
  name: string;
  badge_text?: string | null;
  discount_type: "percent" | "fixed";
  discount_value: number;
  start_at: string;
  end_at: string;
  original_price: number;
  campaign_price: number;
  discount_amount: number;
}

export interface DataCardCar {
  id: number;
  name: string;
  brand?: string;
  thumbnail_url: string;
  steering: string;
  gasoline: number;
  price: number;
  sale_price: number;
  capacity: number;
  type: string;
  is_favorite?: boolean;
  active_campaign?: ActiveCarCampaign | null;
}

export interface FavoriteCarResponse {
  car_id: number;
  is_favorite: boolean;
}

export interface CarDetail {
  id: number;
  name: string;
  brand?: string;
  description: string;
  steering: string;
  gasoline: number;
  sale_price: number;
  price: number,
  avg_rating: number;
  capacity: number;
  car_type: string;
  location: number;
  images: ImageCarDetail[];
  is_favorite?: boolean;
  active_campaign?: ActiveCarCampaign | null;
}

export interface ImageCarDetail {
  image_url: string;
  title: string;
  content: string;
}

export interface ListCarReview {
  items: CarReview[];
  pagination: Pagination;
  total_review: number;
}

export interface CarReview {
  id?: number;
  car_id?: number;
  user_id: number;
  avatar_url: string;
  user_name: string;
  user_job: string;
  content: string;
  rating: number;
  created_at: string;
}

export interface ReviewEligibility {
  can_review: boolean;
  has_rented: boolean;
}

export interface CreateReviewPayload {
  car_id: number;
  rating: number;
  content: string;
  user_job?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  content?: string;
  user_job?: string;
}
