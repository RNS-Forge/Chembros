import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'
import ClientProviders from '@/components/ClientProviders'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'CHEM BROS | Luxury Extrait de Parfum from India',
    template: '%s | CHEM BROS',
  },
  description:
    'Discover CHEM BROS — Indian fine perfumery crafted in Madurai at 25% fragrance oil concentration. Explore the Molecule Series and The Discovery Archive Extrait de Parfum.',
  keywords: [
    'CHEM BROS',
    'Chemical Brothers Perfumery',
    'Luxury Perfumes India',
    'Extrait de Parfum',
    '25% fragrance oil concentration',
    'Molecule Series',
    'The Discovery Archive',
    'Indian Fine Perfumery',
    'Madurai Perfume House',
    'Molecule J',
    'Molecule T',
    'Molecule R',
    'Molecule X',
  ],
  authors: [{ name: 'CHEM BROS — Chemical Brothers Perfumery LLP' }],
  creator: 'CHEM BROS',
  publisher: 'Chemical Brothers Perfumery LLP',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/assets/email-logo.png',
  },
  openGraph: {
    title: 'CHEM BROS | Luxury Extrait de Parfum from India',
    description:
      'Rooted in Tamil Nadu. Crafted for the world. Explore the CHEM BROS Molecule Series — four distinctive Extraits de Parfum formulated at 25% concentration.',
    url: SITE_URL,
    siteName: 'CHEM BROS',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'CHEM BROS — Molecule Series Extrait de Parfum',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CHEM BROS | Luxury Extrait de Parfum from India',
    description:
      'Explore the CHEM BROS Molecule Series & The Discovery Archive — 25% Extrait de Parfum crafted in Madurai, India.',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: '4mYmqYEm9TGiK4Qz6aK3AO3jk2Iewvnas5a8BrJAJyI',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'CHEM BROS',
  legalName: 'Chemical Brothers Perfumery LLP',
  url: SITE_URL,
  logo: `${SITE_URL}/assets/email-logo.png`,
  email: 'connect@thechemicalbrothers.in',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Madurai',
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN',
  },
  sameAs: ['https://www.instagram.com/chembrosmadurai'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TQS9CLVW"
          strategy="beforeInteractive"
        />
        <Script id="google-tag-init" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`}
        </Script>
        <Script id="meta-pixel" strategy="beforeInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');window.__metaPageViewId='pv_'+Date.now()+'_'+Math.random().toString(36).slice(2,10);fbq('init','1411678400862572');fbq('track','PageView',{},{eventID:window.__metaPageViewId});`}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&family=Montserrat:ital,wght@0,300..900;1,300..900&family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <Script src="https://sdk.cashfree.com/js/v3/cashfree.js" strategy="beforeInteractive" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=1411678400862572&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  )
}
