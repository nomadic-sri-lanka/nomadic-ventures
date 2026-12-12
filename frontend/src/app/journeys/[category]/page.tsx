import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { JourneysClient } from "../JourneysClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const decodedSlug = decodeURIComponent(category);

  try {
    const cat = await prisma.tourCategory.findUnique({
      where: { slug: decodedSlug },
      select: { name: true, slug: true, description: true },
    });

    if (!cat) {
      return { title: "Journeys" };
    }

    const description = cat.description
      ? cat.description.replace(/\s+/g, " ").trim().slice(0, 155)
      : `Explore bespoke ${cat.name} itineraries across Sri Lanka crafted by Nomadic Ventures.`;

    return {
      title: `${cat.name} — Journeys`,
      description,
      alternates: { canonical: `/journeys/${encodeURIComponent(cat.slug)}` },
    };
  } catch {
    return { title: "Journeys" };
  }
}

export default async function JourneysCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <JourneysClient initialCategory={decodeURIComponent(category)} />;
}
