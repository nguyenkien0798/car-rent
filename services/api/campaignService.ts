import { instance } from "../axios";

export type CampaignDiscountType = "percent" | "fixed";
export type AdminCampaignStatus = "active" | "upcoming" | "ended" | "inactive";

export interface CampaignFeaturedCar {
  id: number;
  name: string;
  brand?: string;
  thumbnail_url: string;
  original_price: number;
  campaign_price: number;
  discount_amount: number;
}

export interface ActiveCampaign {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  badge_text?: string | null;
  banner_url?: string | null;
  discount_type: CampaignDiscountType;
  discount_value: number;
  max_discount?: number | null;
  start_at: string;
  end_at: string;
  priority: number;
  car_count: number;
  car_ids?: number[];
  featured_cars?: CampaignFeaturedCar[];
}

export interface AdminCampaignCarItem {
  id: number;
  name: string;
  brand?: string;
  thumbnail_url?: string;
  price: number;
  sale_price: number;
  custom_discount_value?: number | null;
}

export interface AdminCampaign {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  badge_text?: string | null;
  banner_url?: string | null;
  discount_type: CampaignDiscountType;
  discount_value: number;
  max_discount?: number | null;
  start_at: string;
  end_at: string;
  priority: number;
  is_active: boolean;
  status: AdminCampaignStatus;
  car_count: number;
  car_ids?: number[];
  cars?: AdminCampaignCarItem[];
  created_at?: string;
}

export interface AdminCampaignsResponse {
  items: AdminCampaign[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface CampaignCarOverride {
  car_id: number;
  custom_discount_value: number | null;
}

export interface AdminCampaignPayload {
  name: string;
  slug?: string;
  description?: string;
  badge_text?: string;
  banner_url?: string;
  banner?: File | null;
  discount_type: CampaignDiscountType;
  discount_value: number;
  max_discount?: number | null;
  start_at: string;
  end_at: string;
  priority?: number;
  is_active?: boolean;
  car_ids: number[];
  car_overrides?: CampaignCarOverride[];
}

/* ---------------- Public ---------------- */

export const getActiveCampaigns = async (): Promise<ActiveCampaign[]> => {
  const response = await instance.get("/v1/campaigns/active");
  const data = response.data?.data;
  return Array.isArray(data) ? data : (data?.items ?? []);
};

/* ---------------- Admin CRUD ---------------- */

export const getAdminCampaigns = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminCampaignStatus | "";
}): Promise<AdminCampaignsResponse> => {
  const response = await instance.get("/v1/admin/campaigns", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      search: params?.search?.trim() || undefined,
      status: params?.status || undefined,
    },
  });
  return response.data.data;
};

export const getAdminCampaignDetail = async (
  id: number | string,
): Promise<AdminCampaign> => {
  const response = await instance.get(`/v1/admin/campaigns/${id}`);
  return response.data.data;
};

const buildCampaignBody = (payload: Partial<AdminCampaignPayload>) => {
  if (payload.banner) {
    const formData = new FormData();
    if (payload.name !== undefined) formData.append("name", payload.name.trim());
    if (payload.slug !== undefined && payload.slug.trim()) {
      formData.append("slug", payload.slug.trim());
    }
    if (payload.description !== undefined) {
      formData.append("description", payload.description.trim());
    }
    if (payload.badge_text !== undefined) {
      formData.append("badge_text", payload.badge_text.trim());
    }
    if (payload.discount_type !== undefined) {
      formData.append("discount_type", payload.discount_type);
    }
    if (payload.discount_value !== undefined) {
      formData.append("discount_value", String(payload.discount_value));
    }
    if (payload.max_discount !== undefined && payload.max_discount !== null) {
      formData.append("max_discount", String(payload.max_discount));
    }
    if (payload.start_at !== undefined) {
      formData.append("start_at", payload.start_at);
    }
    if (payload.end_at !== undefined) {
      formData.append("end_at", payload.end_at);
    }
    if (payload.priority !== undefined) {
      formData.append("priority", String(payload.priority));
    }
    if (payload.is_active !== undefined) {
      formData.append("is_active", String(payload.is_active));
    }
    if (payload.car_ids !== undefined) {
      formData.append("car_ids", JSON.stringify(payload.car_ids));
    }
    if (payload.car_overrides !== undefined) {
      formData.append("car_overrides", JSON.stringify(payload.car_overrides));
    }
    formData.append("banner", payload.banner);
    return formData;
  }

  // Plain JSON body
  const body: Record<string, unknown> = {};
  if (payload.name !== undefined) body.name = payload.name.trim();
  if (payload.slug !== undefined && payload.slug.trim()) {
    body.slug = payload.slug.trim();
  }
  if (payload.description !== undefined) {
    body.description = payload.description.trim();
  }
  if (payload.badge_text !== undefined) {
    body.badge_text = payload.badge_text.trim();
  }
  if (payload.banner_url !== undefined) body.banner_url = payload.banner_url;
  if (payload.discount_type !== undefined) {
    body.discount_type = payload.discount_type;
  }
  if (payload.discount_value !== undefined) {
    body.discount_value = payload.discount_value;
  }
  if (payload.max_discount !== undefined) {
    body.max_discount = payload.max_discount;
  }
  if (payload.start_at !== undefined) body.start_at = payload.start_at;
  if (payload.end_at !== undefined) body.end_at = payload.end_at;
  if (payload.priority !== undefined) body.priority = payload.priority;
  if (payload.is_active !== undefined) body.is_active = payload.is_active;
  if (payload.car_ids !== undefined) body.car_ids = payload.car_ids;
  if (payload.car_overrides !== undefined) {
    body.car_overrides = payload.car_overrides;
  }
  return body;
};

export const createAdminCampaign = async (
  payload: AdminCampaignPayload,
): Promise<AdminCampaign> => {
  const response = await instance.post(
    "/v1/admin/campaigns",
    buildCampaignBody(payload),
  );
  return response.data.data;
};

export const updateAdminCampaign = async (
  id: number | string,
  payload: Partial<AdminCampaignPayload>,
): Promise<AdminCampaign> => {
  const response = await instance.patch(
    `/v1/admin/campaigns/${id}`,
    buildCampaignBody(payload),
  );
  return response.data.data;
};

export const deleteAdminCampaign = async (id: number | string): Promise<void> => {
  await instance.delete(`/v1/admin/campaigns/${id}`);
};
