const DEFAULT_API_BASE_URL = "https://car-rent-api-bi34.onrender.com/api";

/**
 * Normalized API base URL without trailing slash or `/v1` suffix,
 * because all FE service paths are prefixed with `/v1/...`.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_URL_API || DEFAULT_API_BASE_URL
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/v1$/, "");
