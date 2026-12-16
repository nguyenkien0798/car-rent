/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-catch */

import axios from "axios";
import { API_BASE_URL } from "./config";
import { handleUnauthorized, refreshToken } from "./api/authService";
import { getCookie } from "cookies-next";
import { getAcceptLanguageHeader } from "./locale";

export const instance = axios.create({
  baseURL: API_BASE_URL,
});

instance.interceptors.request.use(async (config: any) => {
  const accessToken = getCookie("access_token");
  const isFormData =
    typeof FormData !== "undefined" && config.data instanceof FormData;

  config.headers = {
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    "Accept-Language": getAcceptLanguageHeader(),
    ...config.headers,
  };

  if (isFormData && config.headers["Content-Type"]) {
    delete config.headers["Content-Type"];
  }

  return config;
});

instance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const request = error.config;
    const status = error.response?.status;
    const data = error.response?.data;
    const isAuthBypassRequest =
      request?.url?.includes("/v1/auth/login") ||
      request?.url?.includes("/v1/auth/refresh");

    const isUnauthorized =
      status === 401 ||
      data === "errors.CUS-0408" ||
      data?.error_id === "AUTH-0504" ||
      data?.error_id === "CUS-0408" ||
      data?.statusCode === 401;

    if (isUnauthorized && !isAuthBypassRequest) {
      if (request && !request._retry) {
        request._retry = true;
        const access_token = await refreshToken();

        if (access_token) {
          request.headers = {
            ...request.headers,
            Authorization: `Bearer ${access_token}`,
          };
          return instance(request);
        }
      }

      handleUnauthorized();
    }

    return Promise.reject(error);
  },
);

export const get = async (url: string, data?: any) => {
  try {
    const response = await instance.get(url, { params: data });
    return response;
  } catch (error) {
    throw error;
  }
};

export const post = async (url: string, data?: any) => {
  try {
    const response = await instance.post(url, data);
    return response;
  } catch (error: any) {
    throw error;
  }
};
