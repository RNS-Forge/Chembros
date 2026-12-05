import type { Metadata } from 'next'
import HomePage from '@/views/HomePage'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'CHEM BROS | Luxury Extrait de Parfum from India',
  description:
    'Chemistry captured in a bottle. Explore the CHEM BROS Molecule Series and The Discovery Archive — four distinctive Extraits de Parfum crafted in Madurai, India at 25% fragrance oil concentration.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CHEM BROS | Luxury Extrait de Parfum from India',
    description:
      'Rooted in Tamil Nadu. Crafted for the world. Discover the CHEM BROS Molecule Series at 25% fragrance oil concentration.',
    url: SITE_URL,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS Molecule Series' }],
  },
}

export default function Page() {
  return <HomePage />
}
