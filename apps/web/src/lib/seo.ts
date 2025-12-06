import type { Metadata } from 'next';

export const appSeo = {
  name: 'Smart Pediatric Clinic Hurghada',
  title: 'Smart Pediatric Clinic Hurghada – Expert Child Care',
  description:
    'Providing comprehensive pediatric care, vaccinations, and wellness services for children in Hurghada.',
  url: 'https://smartpediatrics-hurghada.com',
  keywords: [
    'pediatric clinic Hurghada',
    'child health Hurghada',
    'baby care Hurghada',
    'vaccinations Hurghada',
    'pediatrician Hurghada',
  ],
  authors: [{ name: 'Dr. Hazem Ali', url: 'https://smartpediatrics-hurghada.com' }],
  creator: 'Smart Pediatric Clinic Team',
  themeColor: '#1e3a8a', // deep blue, can match clinic branding
  twitter: {
    card: 'summary_large_image',
    site: '@SmartPediHurghada',
    creator: '@SmartPediHurghada',
    title: 'Smart Pediatric Clinic Hurghada',
    description:
      'Expert pediatric care, immunizations, and wellness checkups for your children in Hurghada.',
    images: [
      {
        url: 'https://smartpediatrics-hurghada.com/og-image.png',
        alt: 'Smart Pediatric Clinic Hurghada – Child Health Care',
      },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://smartpediatrics-hurghada.com',
    siteName: 'Smart Pediatric Clinic Hurghada',
    title: 'Smart Pediatric Clinic Hurghada – Expert Child Care',
    description:
      'Providing high-quality pediatric services including consultations, vaccinations, and child wellness programs in Hurghada.',
    images: [
      {
        url: 'https://smartpediatrics-hurghada.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Smart Pediatric Clinic Hurghada Open Graph Image',
      },
    ],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const layoutMetadata: Metadata = {
  metadataBase: new URL(appSeo.url),
  title: {
    default: appSeo.title,
    template: `%s | ${appSeo.name}`,
  },
  description: appSeo.description,
  applicationName: appSeo.name,
  authors: appSeo.authors,
  keywords: appSeo.keywords,
  creator: appSeo.creator,
  publisher: appSeo.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: appSeo.icons,
  manifest: appSeo.manifest,
  openGraph: {
    ...appSeo.openGraph,
    locale: 'en_US',
    type: 'website',
  },
  twitter: appSeo.twitter,
  alternates: {
    canonical: appSeo.url,
  },
};

export const jsonLd = {
  __html: JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    name: appSeo.name,
    url: appSeo.url,
    description: appSeo.description,
    logo: {
      '@type': 'ImageObject',
      url: `${appSeo.url}/logo.png`,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Your Street, Hurghada',
      addressLocality: 'Hurghada',
      addressRegion: 'Red Sea',
      postalCode: '84511',
      addressCountry: 'EG',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+20-xxx-xxxxxxx',
      contactType: 'customer support',
      areaServed: 'EG',
    },
    sameAs: [
      'https://www.facebook.com/SmartPediatricHurghada',
      'https://www.instagram.com/SmartPediatricHurghada',
    ],
    potentialAction: {
      '@type': 'SearchAction',
      target: `${appSeo.url}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }),
};
