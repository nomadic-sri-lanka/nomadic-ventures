import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css';
import { GlobalLoader } from '@/components/GlobalLoader';
import { RouteAwareWidgets } from '@/components/RouteAwareWidgets';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

const SITE_URL = 'https://nomadicsrilanka.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nomadic Ventures — Bespoke Sri Lanka & Maldives Journeys',
    template: '%s | Nomadic Ventures',
  },
  description:
    'Rooted in local knowledge and over 15 years of tourism industry experience, Nomadic Ventures crafts seamless, authentic, tailor-made journeys across Sri Lanka and the Maldives.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Nomadic Ventures',
    title: 'Nomadic Ventures — Bespoke Sri Lanka & Maldives Journeys',
    description:
      'Seamless, authentic and thoughtfully crafted travel experiences across Sri Lanka and the Maldives for tour operators, travel agencies, and individual travelers.',
    images: [{ url: '/logo.png', alt: 'Nomadic Ventures' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nomadic Ventures — Bespoke Sri Lanka & Maldives Journeys',
    description:
      'Tailor-made Sri Lanka tours, luxury Maldives resorts, and private chauffeur transport.',
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['TravelAgency', 'Organization'],
      '@id': `${SITE_URL}/#organization`,
      name: 'Nomadic Ventures',
      legalName: 'Nomadic Ventures – Sri Lanka',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
      image: `${SITE_URL}/logo.png`,
      description:
        'Rooted in local knowledge and shaped by over 15 years of tourism industry experience, Nomadic Ventures crafts seamless, authentic and thoughtfully designed travel experiences across Sri Lanka and the Maldives.',
      foundingDate: '2024',
      founder: {
        '@type': 'Person',
        name: 'Sanoj Wijemanne',
      },
      email: 'info@nomadicsrilanka.com',
      telephone: '+94-112-474-472',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'No 6/12, 3rd Lane, Nawala Road',
        addressLocality: 'Rajagiriya',
        addressCountry: 'LK',
      },
      areaServed: [
        { '@type': 'Country', name: 'Sri Lanka' },
        { '@type': 'Country', name: 'Maldives' },
      ],
      sameAs: [
        'https://www.facebook.com/NomadicVenturesSriLanka/',
        'https://www.instagram.com/nomadic_ventures_srilanka/',
        'https://www.tiktok.com/@nomadic.ventures.s?lang=en',
      ],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: '+94-77-176-6134',
          email: 'info@nomadicsrilanka.com',
          areaServed: ['LK', 'MV'],
          availableLanguage: ['English'],
        },
        {
          '@type': 'ContactPoint',
          contactType: 'sales',
          name: 'Jerom Hiran',
          telephone: '+34-617-906-643',
          email: 'hiran@nomadicsrilanka.com',
          areaServed: 'ES',
          availableLanguage: ['English', 'Spanish'],
        },
        {
          '@type': 'ContactPoint',
          contactType: 'sales',
          name: 'Petra Pilařová',
          telephone: '+420-604-251-207',
          email: 'petracz@nomadicsrilanka.com',
          areaServed: ['CZ', 'SK'],
          availableLanguage: ['English', 'Czech', 'Slovak'],
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Nomadic Ventures',
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#services`,
      name: 'Bespoke Sri Lanka Tours & Maldives Luxury Resorts',
      provider: { '@id': `${SITE_URL}/#organization` },
      serviceType: 'Destination Management & Tailor-Made Luxury Travel',
      areaServed: ['Sri Lanka', 'Maldives'],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Nomadic Ventures Travel Experiences',
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'TouristTrip',
              name: 'Tailor-Made Sri Lanka Tours',
              url: `${SITE_URL}/journeys`,
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Resort',
              name: 'Maldives Luxury Resorts',
              url: `${SITE_URL}/maldives-resort`,
            },
          },
        ],
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.className}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <GlobalLoader />
        {children}
        <RouteAwareWidgets />
      </body>
    </html>
  );
}
