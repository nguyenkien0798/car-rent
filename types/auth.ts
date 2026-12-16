export interface RootAuth {
  isLoadingRegister?: boolean;
  isRegister: string;
  messageRegister: string;
  isLoadingLogin?: boolean;
  isLogin: string;
  isLoadingVerifyEmail: boolean;
  isVerifyEmail: string;
  isLoadingUser?: boolean;
  user?: User;
}

export interface Register {
  full_name: string;
  email: string;
  password: string;
}

export interface Response {
  success: boolean;
  message: string;
}

export interface Login {
  email: string;
  password: string;
}

export type KycStatus = "none" | "pending" | "approved" | "rejected";
export type LoyaltyTier = "bronze" | "silver" | "gold";

export interface PointTransaction {
  id: number;
  order_id?: number | null;
  points: number;
  type: "earn" | "redeem";
  description: string;
  created_at: string;
}

export interface LoyaltySummary {
  points: number;
  tier: LoyaltyTier;
  history: PointTransaction[];
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  phone?: string;
  avatar_url?: string;
  license_number?: string | null;
  license_image_url?: string | null;
  kyc_status?: KycStatus;
  kyc_note?: string | null;
  loyalty_points?: number;
}

export interface UpdateProfilePayload {
  full_name: string;
  phone?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface ForgotPasswordResponse {
  email_sent: boolean;
  reset_token?: string;
  expires_in_minutes: number;
}

export interface ResetPasswordPayload {
  token: string;
  new_password: string;
}
