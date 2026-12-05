import type { Metadata } from 'next'
import { Suspense } from 'react'
import Fragrances from '@/views/Fragrances'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Molecule Series Collection | Extraits de Parfum',
  description:
    'Shop the CHEM BROS Molecule Series — Molecule J, Molecule T, Molecule R, Molecule X, and The Discovery Archive. Hand-crafted in Madurai, India at 25% fragrance oil concentration.',
  alternates: {
    canonical: '/fragrances',
  },
  openGraph: {
    title: 'Molecule Series Collection | CHEM BROS',
    description:
      'Four original Extraits de Parfum and The Discovery Archive crafted at 25% fragrance oil concentration in Madurai, India.',
    url: `${SITE_URL}/fragrances`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS Molecule Series' }],
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0a]" />}>
      <Fragrances />
    </Suspense>
  )
}
