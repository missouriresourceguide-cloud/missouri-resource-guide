import type { MetadataRoute } from "next";
import { getCategories, getCounties, getProfiles } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/counties"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/resources"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/coverage"), changeFrequency: "weekly", priority: 0.5 },
    { url: url("/suggest"), changeFrequency: "monthly", priority: 0.3 },
    { url: url("/referral"), changeFrequency: "monthly", priority: 0.3 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/disclaimer"), changeFrequency: "yearly", priority: 0.2 },
    ...getCategories().map((category) => ({
      url: url(`/categories/${category.id}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...getCounties().map((county) => ({
      url: url(`/counties/${county.id}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...getProfiles().map((profile) => ({
      url: url(`/resources/${profile.id}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
