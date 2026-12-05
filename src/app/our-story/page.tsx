import type { Metadata } from 'next'
import OurStoryPage from '@/views/OurStoryPage'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Our Story | Rooted in Madurai, Crafted Through Science',
  description:
    'Discover the CHEM BROS story — founded by chemical engineers Sriram & Srinivas Ganesh in Madurai, India. Botanical extraction meets fine perfumery in the Molecule Series.',
  alternates: {
    canonical: '/our-story',
  },
  openGraph: {
    title: 'Our Story | CHEM BROS',
    description:
      'Rooted in Tamil Nadu. Crafted for the world. How chemical engineering and botanical heritage shaped the CHEM BROS Molecule Series.',
    url: `${SITE_URL}/our-story`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS Our Story' }],
  },
}

export default function Page() {
  return <OurStoryPage />
}
