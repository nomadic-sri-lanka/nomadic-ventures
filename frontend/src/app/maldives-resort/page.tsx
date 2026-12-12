import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MaldivesClient } from "./MaldivesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Maldives Resorts",
  description:
    "Handpicked luxury Maldives island resorts, overwater villas, and bespoke atoll escapes curated by Nomadic Ventures.",
  alternates: { canonical: "/maldives-resort" },
};

export default async function Page() {
  const settings = await prisma.siteSettings.findUnique({ where: { key: "maldives_hero_image" } });
  
  return <MaldivesClient maldivesHeroImage={settings?.value || undefined} />;
}
