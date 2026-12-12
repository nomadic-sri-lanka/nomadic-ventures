import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { resolveLiveOffer } from '@/lib/offers';
import { ResortClientContent } from './ResortClientContent';
import { MaldivesClient } from '../MaldivesClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const isUUID =
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
      decodedSlug
    );

  try {
    const resort = await prisma.resort.findFirst({
      where: isUUID ? { id: decodedSlug } : { slug: decodedSlug },
      select: {
        name: true,
        slug: true,
        description: true,
        stars: true,
        location: true,
        media: { where: { type: 'hero' }, take: 1, select: { url: true } },
      },
    });

    if (!resort) {
      const category = await prisma.resortCategory.findUnique({
        where: { slug: decodedSlug },
        select: { name: true, slug: true, description: true },
      });

      if (category) {
        const catDescription = category.description
          ? category.description.replace(/\s+/g, ' ').trim().slice(0, 155)
          : `Explore handpicked ${category.name} resorts across the Maldives curated by Nomadic Ventures.`;
        return {
          title: `${category.name} — Maldives Resorts`,
          description: catDescription,
          alternates: { canonical: `/maldives-resort/${encodeURIComponent(category.slug)}` },
        };
      }

      return { title: 'Maldives Resort' };
    }

    const description = resort.description
      ? resort.description.replace(/\s+/g, ' ').trim().slice(0, 155)
      : `Discover ${resort.name}${resort.location ? ` in ${resort.location}` : ''} — a ${resort.stars}-star Maldives resort curated by Nomadic Ventures.`;
    const heroUrl = resort.media?.[0]?.url;

    return {
      title: resort.name,
      description,
      alternates: { canonical: `/maldives-resort/${encodeURIComponent(resort.slug)}` },
      openGraph: {
        title: `${resort.name} | Nomadic Ventures`,
        description,
        ...(heroUrl ? { images: [{ url: heroUrl, alt: resort.name }] } : {}),
      },
    };
  } catch {
    return { title: 'Maldives Resort' };
  }
}

export default async function ResortPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(decodedSlug);

  // 1. Server-Side Data Fetching
  const dbR = await prisma.resort.findFirst({
    where: isUUID ? { id: decodedSlug } : { slug: decodedSlug },
    include: {
      categories: { include: { category: true } },
      media: true,
      villas: true,
      restaurants: true,
      facilities: true,
      offers: true,
    },
  });

  if (!dbR) {
    // Support clean category URLs like /maldives-resort/diving-snorkeling
    if (!isUUID) {
      const category = await prisma.resortCategory.findUnique({
        where: { slug: decodedSlug },
        select: { slug: true },
      });
      if (category) {
        const settings = await prisma.siteSettings.findUnique({
          where: { key: 'maldives_hero_image' },
        });
        return (
          <MaldivesClient
            maldivesHeroImage={settings?.value || undefined}
            initialCategory={category.slug}
          />
        );
      }
    }
    return <ResortClientContent resort={null} relatedResorts={[]} />;
  }

  // 2. Format Resort Data
  const heroMedia = dbR.media?.find((m:any) => m.type === "hero") || dbR.media?.[0];
  const displayHero = heroMedia ? heroMedia.url : "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=85&w=1800";
  const gallery = dbR.media?.filter((m:any) => m.type === "gallery").map((m:any) => m.url) || [];

  const formattedResort = {
    name: dbR.name,
    slug: dbR.slug,
    stars: dbR.stars,
    tag: dbR.categories?.[0]?.category?.name || "Resort",
    atoll: dbR.location || "Maldives",
    duration: dbR.duration,
    transfer: dbR.transferMethod,
    capacity: "Custom",
    hero: displayHero,
    image: displayHero,
    gallery: gallery.length > 0 ? gallery : [displayHero],
    description: dbR.description,
    dek: dbR.description,
    facilities: dbR.facilities?.map((f:any) => f.facilityName) || [],
    includes: ["Return seaplane or speedboat transfers", "Daily breakfast at signature restaurant", "Welcome champagne and in-villa fruit & canapés"],
    excludes: ["International flights and visa fees", "Lunches, à la carte dinners and beverages", "Personal expenses and gratuities"],
    highlights: [],
    price: dbR.price?.toString() || "On Request",
    offer: resolveLiveOffer(dbR.offers),
    experiences: [],
    restaurants: dbR.restaurants?.map((r:any) => {
      let timingStr = "Flexible";
      try {
        const timings = JSON.parse(r.timings || "[]");
        if (timings.length > 0) {
          timingStr = timings.map((t:any) => `${t.type}: ${t.startTime} - ${t.endTime}`).join(" | ");
        }
      } catch(e) {}
      return {
        name: r.name,
        timing: timingStr,
        description: r.description,
        image: r.image ? r.image : displayHero
      }
    }) || [],
    villaTypes: dbR.villas?.map((v:any) => {
      let images = [];
      try { images = JSON.parse(v.images || "[]").map((img:string) => img); } catch(e){}
      return {
        name: v.title,
        size: v.roomSize || "Custom",
        bedType: v.bedType,
        description: v.description,
        from: `$${dbR.price || 0}`,
        capacity: v.capacities ? (typeof v.capacities === 'string' && v.capacities.startsWith('[') ? JSON.parse(v.capacities)[0] : v.capacities) : "Custom",
        note: "",
        image: images[0] || displayHero
      };
    }) || [],
  };

  // 3. Fetch Related Resorts (Server-Side)
  const allResorts = await prisma.resort.findMany({
    where: { slug: { not: dbR.slug } },
    include: { media: true, offers: true },
    take: 3,
  });

  const relatedResorts = allResorts.map((r:any) => {
    const displayMedia = r.media?.find((m:any) => m.type === "card") || r.media?.find((m:any) => m.type === "hero") || r.media?.find((m:any) => m.type === "gallery") || r.media?.[0];
    return {
      name: r.name,
      slug: r.slug,
      atoll: r.location || "Maldives",
      price: r.price || "On Request",
      offer: resolveLiveOffer(r.offers),
      image: displayMedia ? displayMedia.url : "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=85&w=1000",
    }
  });

  // 4. Return Client Component
  return <ResortClientContent resort={formattedResort} relatedResorts={relatedResorts} />;
}
