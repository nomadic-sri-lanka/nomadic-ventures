"use server";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

const fetchCachedFooterCategories = unstable_cache(
  async () => {
    const [tourCategories, resortCategories] = await Promise.all([
      prisma.tourCategory.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.resortCategory.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);
    return { tourCategories, resortCategories };
  },
  ["footer-categories"],
  { revalidate: 300 }
);

export async function getFooterCategories() {
  try {
    return await fetchCachedFooterCategories();
  } catch (error) {
    console.error("Failed to fetch footer categories:", error);
    return { tourCategories: [], resortCategories: [] };
  }
}
