import { Register, Login } from "@/types/auth";
import { post, get } from "../axios";
import { API_BASE_URL } from "../config";
import { customFetch } from "../http";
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

let isRedirectingToLogin = false;

export const handleUnauthorized = () => {
  const currentLocale = getCookie("locale") === "en" ? "en" : "vi";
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
