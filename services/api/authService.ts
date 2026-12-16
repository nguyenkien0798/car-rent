import {
  Register,
  Login,
  User,
  LoyaltySummary,
  UpdateProfilePayload,
  ChangePasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
} from "@/types/auth";
import { post, get, instance } from "../axios";
import { API_BASE_URL } from "../config";
import { customFetch } from "../http";
import { getAcceptLanguageHeader, resolveLocale } from "../locale";
import axios from "axios";
import { getCookie, setCookie } from "cookies-next";
import { store } from "@/redux/store";
import { logoutRefreshToken } from "@/redux/slice/auth";
import Notify from "@/components/Notify";

const httpRequest = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

httpRequest.interceptors.request.use((config) => {
  config.headers["Accept-Language"] = getAcceptLanguageHeader();
  return config;
});

let isRedirectingToLogin = false;

export const handleUnauthorized = () => {
  const currentLocale = resolveLocale();
  store.dispatch(logoutRefreshToken());

  if (typeof window !== "undefined" && !isRedirectingToLogin) {
    const pathname = window.location.pathname;
    if (!pathname.endsWith("/login")) {
      isRedirectingToLogin = true;
      Notify({
        message:
          currentLocale === "en"
            ? "Your login session has expired"
            : "Phiên đăng nhập của bạn đã hết hạn",
        type: "error",
      });
      const callbackPath = encodeURIComponent(
        pathname + window.location.search,
      );
      window.location.href = `/${currentLocale}/login?callbackUrl=${callbackPath}`;
    }
  }
};

export const registerUser = async (params: Register) => {
  const response = await post("/v1/auth/register", params);

  return response;
};

export const loginUser = async (params: Login) => {
  const response = await post("/v1/auth/login", params);
  setCookie("access_token", response.data.data.access_token, { path: "/" });
  setCookie("refresh_token", response.data.data.refresh_token, { path: "/" });
  return response;
};

export const verifyEmailUser = async (params: string) => {
  const response = await get(`/v1/auth/verify/email?token=${params}`);

  return response;
};

export const getMe = async () => {
  const response = await get(`/v1/auth/me`);

  return response.data.data;
};

export const refreshToken = async (): Promise<string | null> => {
  const currentRefreshToken = getCookie("refresh_token");
  if (!currentRefreshToken) {
    return null;
  }

  try {
    const res = await httpRequest.post("/v1/auth/refresh", undefined, {
      headers: {
        Authorization: `Bearer ${currentRefreshToken}`,
      },
    });
    const newAccessToken = res.data?.data?.access_token;
    const newRefreshToken = res.data?.data?.refresh_token;
    if (!newAccessToken) {
      return null;
    }
    setCookie("access_token", newAccessToken, { path: "/" });
    if (newRefreshToken) {
      setCookie("refresh_token", newRefreshToken, { path: "/" });
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:token-refreshed"));
    }
    return newAccessToken;
  } catch {
    return null;
  }
};

export const logoutUser = async (token?: string) => {
  const response = await httpRequest.post(`/v1/auth/logout`, undefined, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  return response;
};

export const registerAccount = (params: Register, lang?: string) =>
  customFetch("/v1/auth/register", { method: "POST", lang, body: params });

export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<User> => {
  const response = await instance.patch("/v1/auth/profile", payload);
  return response.data.data;
};

export const uploadAvatar = async (file: File): Promise<User> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await instance.post("/v1/auth/avatar", formData);
  return response.data.data;
};

export const changePassword = async (
  payload: ChangePasswordPayload,
): Promise<{ message: string }> => {
  const response = await instance.patch("/v1/auth/change-password", payload);
  return response.data;
};

export const forgotPassword = async (
  email: string,
): Promise<{ message: string; data: ForgotPasswordResponse }> => {
  const response = await httpRequest.post("/v1/auth/forgot-password", {
    email,
  });
  return response.data;
};

export const resetPassword = async (
  payload: ResetPasswordPayload,
): Promise<{ message: string }> => {
  const response = await httpRequest.post("/v1/auth/reset-password", payload);
  return response.data;
};

export const submitKyc = async (
  licenseNumber: string,
  file: File,
): Promise<User> => {
  const formData = new FormData();
  formData.append("license_number", licenseNumber.trim());
  formData.append("file", file);
  const response = await instance.post("/v1/auth/kyc", formData);
  return response.data.data;
};

export const loginWithGoogle = async (
  idToken: string,
): Promise<{
  user: User;
  access_token: string;
  refresh_token: string;
}> => {
  const response = await httpRequest.post("/v1/auth/google", {
    id_token: idToken,
  });
  return response.data.data;
};

export const getMyLoyalty = async (): Promise<LoyaltySummary> => {
  const response = await instance.get("/v1/loyalty/me");
  return response.data.data;
};
