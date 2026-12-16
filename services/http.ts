import { deleteCookie, getCookie } from "cookies-next";
import { API_BASE_URL } from "./config";
import { getAcceptLanguageHeader, resolveLocale } from "./locale";

export type QueryParamValue = string | number | boolean | null | undefined;

const normalizeQueryParams = (params?: Record<string, QueryParamValue>) => {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    searchParams.append(key, String(value));
  });

  return searchParams.toString();
};

export const buildApiUrl = (
  url: string,
  params?: Record<string, QueryParamValue>,
) => {
  const queryString = normalizeQueryParams(params);

  if (!queryString) {
    return url;
  }

  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}${queryString}`;
};

export const customFetch = async <T>(
  url: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    query?: Record<string, QueryParamValue>;
    body?: unknown;
    headers?: Record<string, string>;
    lang?: string;
    /** Server-side only: seconds to cache the response (Next.js data cache). */
    revalidate?: number | false;
  } = {},
): Promise<T> => {
  const baseUrl = API_BASE_URL;
  const cleanUrl = url.replace(/^\/+/, "");
  const endpoint = buildApiUrl(`${baseUrl}/${cleanUrl}`, options.query);
  const locale = resolveLocale(options.lang);
  const clientAccessToken =
    typeof window !== "undefined" ? getCookie("access_token") : undefined;

  const response = await fetch(endpoint, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": getAcceptLanguageHeader(locale),
      ...(clientAccessToken
        ? { Authorization: `Bearer ${clientAccessToken}` }
        : {}),
      ...options.headers,
    },
    next:
      options.revalidate !== undefined
        ? { revalidate: options.revalidate }
        : undefined,
    body:
      options.body !== undefined &&
      options.method &&
      ["POST", "PUT", "PATCH", "DELETE"].includes(options.method)
        ? JSON.stringify(options.body)
        : undefined,
  });

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !cleanUrl.includes("auth/login")
    ) {
      deleteCookie("access_token", { path: "/" });
      deleteCookie("refresh_token", { path: "/" });
      const currentLocale = locale === "en" ? "en" : "vi";
      if (!window.location.pathname.endsWith("/login")) {
        const callbackPath = encodeURIComponent(
          window.location.pathname + window.location.search,
        );
        window.location.href = `/${currentLocale}/login?callbackUrl=${callbackPath}`;
      }
    }

    const errorText = await response.text();
    throw new Error(
      `Request failed (${options.method || "GET"} ${endpoint}): ${response.status} ${response.statusText}${
        errorText ? ` - ${errorText}` : ""
      }`,
    );
  }

  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
};

