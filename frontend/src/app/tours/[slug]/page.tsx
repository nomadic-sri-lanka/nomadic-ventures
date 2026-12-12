import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { resolveLiveOffer } from '@/lib/offers';
import { TourClientContent } from './TourClientContent';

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
    const tour = await prisma.tour.findFirst({
      where: isUUID ? { id: decodedSlug } : { slug: decodedSlug },
      select: {
        name: true,
        slug: true,
        description: true,
        days: true,
        media: { where: { type: 'hero' }, take: 1, select: { url: true } },
      },
    });

    if (!tour) {
      return { title: 'Sri Lanka Tour' };
    }

    const description = tour.description
      ? tour.description.replace(/\s+/g, ' ').trim().slice(0, 155)
      : `Explore ${tour.name}${tour.days ? ` (${tour.days})` : ''} — a tailor-made Sri Lanka journey by Nomadic Ventures.`;
    const heroUrl = tour.media?.[0]?.url;

    return {
      title: tour.name,
      description,
      alternates: { canonical: `/tours/${encodeURIComponent(tour.slug)}` },
      openGraph: {
        title: `${tour.name} | Nomadic Ventures`,
        description,
        ...(heroUrl ? { images: [{ url: heroUrl, alt: tour.name }] } : {}),
      },
    };
  } catch {
    return { title: 'Sri Lanka Tour' };
  }
}

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(decodedSlug);
  
  // 1. Server-Side Data Fetching! (Instant load, perfect SEO)
  const dbTour = await prisma.tour.findFirst({
    where: isUUID ? { id: decodedSlug } : { slug: decodedSlug },
    include: {
      categories: { include: { category: true } },
      media: true,
      itineraries: true,
      offers: true,
    },
  });

  if (!dbTour) {
    return <TourClientContent tour={null} />;
  }

  // 2. Format the data precisely as the Client Component expects
  const formattedTour = {
    id: dbTour.id,
    slug: dbTour.slug,
    name: dbTour.name,
    dek: dbTour.description || null,
    tag: dbTour.categories[0]?.category?.name || "All",
    duration: String(dbTour.days).toLowerCase().includes('day') ? dbTour.days : `${dbTour.days || 1} Days`,
    guests: dbTour.guests || null,
    places: Array.isArray(dbTour.destinations) ? dbTour.destinations.join(" · ") : (dbTour.destinations || ""),
    image: dbTour.media && dbTour.media.length > 0 ? (dbTour.media.find((m:any) => m.type === 'hero')?.url || dbTour.media[0].url) : "https://images.unsplash.com/photo-1586227740560-8cf2732c1531?auto=format&fit=crop&q=80",
    gallery: dbTour.media ? dbTour.media.filter((m:any) => m.type === 'gallery').map((m:any) => m.url) : [],
    highlights: dbTour.experiences ? JSON.parse(dbTour.experiences as string) : (Array.isArray(dbTour.destinations) ? dbTour.destinations : (dbTour.destinations ? dbTour.destinations.split(',').map((d: any) => d.trim()) : [])),
    itinerary: dbTour.itineraries ? dbTour.itineraries.map((it:any, idx: number) => ({ day: `Day ${String(idx + 1).padStart(2, '0')}`, title: it.title, description: it.description })) : [],
    includes: dbTour.includes ? JSON.parse(dbTour.includes as string) : [],
    excludes: dbTour.excludes ? JSON.parse(dbTour.excludes as string) : [],
    price: dbTour.price?.toString() || "On Request",
    offer: resolveLiveOffer(dbTour.offers),
  };

  // 3. Pass formatted data to the interactive Client Component
  return <TourClientContent tour={formattedTour} />;
}
