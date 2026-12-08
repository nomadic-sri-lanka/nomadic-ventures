import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { WhyNomadicClient } from "./WhyNomadicClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Why Nomadic",
  description:
    "Rooted in local knowledge and shaped by over 15 years of tourism industry experience, Nomadic Ventures was founded by Sanoj Wijemanne to create seamless, authentic and thoughtfully crafted travel experiences across Sri Lanka and the Maldives.",
  alternates: { canonical: "/why-nomadic" },
};

export default async function Page() {
  const settings = await prisma.siteSettings.findUnique({ where: { key: "why_nomadic_images" } });

  let whyNomadicImages = undefined;
  if (settings?.value) {
    try {
      whyNomadicImages = JSON.parse(settings.value);
    } catch {}
  }

  return <WhyNomadicClient whyNomadicImages={whyNomadicImages} />;
}
