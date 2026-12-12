import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SITE_URL = "https://nomadicsrilanka.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/journeys`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/maldives-resort`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/experiences`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/travel-in-comfort`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/why-nomadic`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/plan-trip`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const [tours, resorts, tourCategories, resortCategories] = await Promise.all([
      prisma.tour.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.resort.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.tourCategory.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.resortCategory.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    const tourCategoryRoutes: MetadataRoute.Sitemap = tourCategories.map((cat) => ({
      url: `${SITE_URL}/journeys/${encodeURIComponent(cat.slug)}`,
      lastModified: cat.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const resortCategoryRoutes: MetadataRoute.Sitemap = resortCategories.map((cat) => ({
      url: `${SITE_URL}/maldives-resort/${encodeURIComponent(cat.slug)}`,
      lastModified: cat.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const tourRoutes: MetadataRoute.Sitemap = tours.map((tour) => ({
      url: `${SITE_URL}/tours/${encodeURIComponent(tour.slug)}`,
      lastModified: tour.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const resortRoutes: MetadataRoute.Sitemap = resorts.map((resort) => ({
      url: `${SITE_URL}/maldives-resort/${encodeURIComponent(resort.slug)}`,
      lastModified: resort.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [
      ...staticRoutes,
      ...tourCategoryRoutes,
      ...resortCategoryRoutes,
      ...tourRoutes,
      ...resortRoutes,
    ];
  } catch (err) {
    console.error("Failed to build dynamic sitemap entries:", err);
    return staticRoutes;
  }
}
