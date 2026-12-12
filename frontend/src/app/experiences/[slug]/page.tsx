import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PageContent } from "../page";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  try {
    const experience = await prisma.experience.findUnique({
      where: { slug: decodedSlug },
      select: { title: true, slug: true, tagline: true, locationCountry: true },
    });

    if (!experience) {
      return { title: "Experiences" };
    }

    const description = experience.tagline
      ? experience.tagline.replace(/\s+/g, " ").trim().slice(0, 155)
      : `Explore ${experience.title} in ${experience.locationCountry || "Sri Lanka"} with Nomadic Ventures.`;

    return {
      title: experience.title,
      description,
      alternates: { canonical: `/experiences/${encodeURIComponent(experience.slug)}` },
    };
  } catch {
    return { title: "Experiences" };
  }
}

export default async function ExperienceSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PageContent initialSlug={slug} />
    </Suspense>
  );
}
