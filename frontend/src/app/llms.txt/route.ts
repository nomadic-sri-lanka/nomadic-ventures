import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SITE_URL = "https://nomadicsrilanka.com";

export async function GET() {
  let tours: { name: string; slug: string; days: string | null; price: string | null }[] = [];
  let resorts: { name: string; slug: string; location: string | null; stars: number; price: string | null }[] = [];

  try {
    [tours, resorts] = await Promise.all([
      prisma.tour.findMany({
        select: { name: true, slug: true, days: true, price: true },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.resort.findMany({
        select: { name: true, slug: true, location: true, stars: true, price: true },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
    ]);
  } catch (err) {
    console.error("Failed to fetch catalog for llms.txt:", err);
  }

  const lines: string[] = [
    "# Nomadic Ventures",
    "",
    "> Rooted in local knowledge and shaped by over 15 years of tourism industry experience, Nomadic Ventures (founded in 2024 by Sanoj Wijemanne) is a Sri Lanka destination management company (DMC) crafting seamless, authentic and thoughtfully tailored travel experiences across Sri Lanka and the Maldives for international tour operators, travel agencies, and individual travelers.",
    "",
    "## Key Pages",
    `- [Home](${SITE_URL}/): Overview of bespoke Sri Lanka journeys, Maldives luxury resorts, private chauffeur transport, and guest reviews.`,
    `- [Sri Lanka Journeys](${SITE_URL}/journeys): Curated tailor-made Sri Lanka tour packages across culture, wildlife, hill country, and beaches.`,
    `- [Maldives Resorts](${SITE_URL}/maldives-resort): Handpicked luxury island resorts across the Maldives.`,
    `- [Experiences](${SITE_URL}/experiences): Authentic local destinations and cultural highlights across Sri Lanka and the Maldives.`,
    `- [Travel in Comfort](${SITE_URL}/travel-in-comfort): Private chauffeur-driven fleet and airport transfer services across Sri Lanka.`,
    `- [Why Nomadic (About Us)](${SITE_URL}/why-nomadic): Our story, founder Sanoj Wijemanne, philosophy, and The Nomadic Way.`,
    `- [Let's Connect (Contact & Inquiry)](${SITE_URL}/plan-trip): Submit a custom trip inquiry or contact our Sri Lanka head office and European representatives.`,
    `- [Privacy Policy](${SITE_URL}/privacy-policy): How Nomadic Ventures handles traveler inquiry data.`,
    "",
  ];

  if (tours.length > 0) {
    lines.push("## Sri Lanka Tours");
    for (const t of tours) {
      const meta = [t.days ? `${t.days}` : null, t.price ? `From ${t.price}` : null]
        .filter(Boolean)
        .join(" · ");
      lines.push(
        `- [${t.name}](${SITE_URL}/tours/${encodeURIComponent(t.slug)})${meta ? `: ${meta}` : ""}`
      );
    }
    lines.push("");
  }

  if (resorts.length > 0) {
    lines.push("## Maldives Resorts");
    for (const r of resorts) {
      const meta = [
        r.stars ? `${r.stars}-Star Resort` : null,
        r.location || null,
        r.price ? `From ${r.price}` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(
        `- [${r.name}](${SITE_URL}/maldives-resort/${encodeURIComponent(r.slug)})${meta ? `: ${meta}` : ""}`
      );
    }
    lines.push("");
  }

  lines.push(
    "## Contact & Global Representatives",
    "- **Head Office (Sri Lanka):** Nomadic Ventures – Sri Lanka, No 6/12, 3rd Lane, Nawala Road, Rajagiriya, Sri Lanka",
    "- **Email:** info@nomadicsrilanka.com",
    "- **Office Line:** +94 112 474 472",
    "- **Call / WhatsApp:** +94 77 17 66 134",
    "- **WhatsApp:** +94 77 11 56 646",
    "- **Spain Representative:** Jerom Hiran — hiran@nomadicsrilanka.com — Calle Almazan 28, 28011 Madrid, España — +34 617 90 66 43 (Call / WhatsApp)",
    "- **Czech Republic & Slovakia Representative:** Petra Pilařová — petracz@nomadicsrilanka.com — Diamantová 854/1, Plzeň, CZ-31200, Czech Republic — +420 604 251 207 (Call / WhatsApp)",
    ""
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
