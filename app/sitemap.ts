import type { MetadataRoute } from "next";
import { customFetch } from "@/services/http";
import { API_BASE_URL } from "@/services/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://drivex.com";

  const baseRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/vi`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/en/category`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/vi/category`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/en/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/vi/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/en/terms-of-service`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/vi/terms-of-service`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const apiBaseUrl = API_BASE_URL;

  if (!apiBaseUrl) {
    return baseRoutes;
  }

  try {
    type CarItem = { id?: number; updated_at?: string };
    const LIMIT = 100;
    const MAX_PAGES = 50;
    const byId = new Map<number, CarItem>();

    for (let page = 1; page <= MAX_PAGES; page++) {
      const data = await customFetch<{
        data?: { items?: CarItem[]; pagination?: { total?: number } };
      }>("/v1/cars", {
        query: { limit: LIMIT, page },
        revalidate: 3600,
      });
      const pageItems = Array.isArray(data?.data?.items) ? data.data.items : [];
      const before = byId.size;
      pageItems.forEach((item) => item.id && byId.set(item.id, item));

      const total = data?.data?.pagination?.total ?? 0;
      // Stop when the page is empty/short, nothing new was added (API ignored
      // the page param), or everything has been collected.
      if (
        pageItems.length < LIMIT ||
        byId.size === before ||
        (total && byId.size >= total)
      ) {
        break;
      }
    }
    const items = Array.from(byId.values());

    const carRoutes: MetadataRoute.Sitemap = items.flatMap((item) => {
      if (!item.id) {
        return [];
      }

      const lastModified = item.updated_at ? new Date(item.updated_at) : new Date();

      return [
        {
          url: `${baseUrl}/en/cars/${item.id}`,
          lastModified,
          changeFrequency: "weekly",
          priority: 0.9,
        },
        {
          url: `${baseUrl}/vi/cars/${item.id}`,
          lastModified,
          changeFrequency: "weekly",
          priority: 0.9,
        },
      ];
    });

    return [...baseRoutes, ...carRoutes];
  } catch {
    return baseRoutes;
  }
}
