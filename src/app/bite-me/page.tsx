import type { Metadata } from 'next'
import BiteMePage from '@/views/BiteMePage'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: "BITE ME. | Valentine's Edition Extrait de Parfum",
  description:
    'Discover BITE ME. by CHEM BROS — a bold 25% Extrait de Parfum crafted in Madurai, India. Limited Valentine Edition encased in a faceted ruby heart flacon.',
  alternates: {
    canonical: '/bite-me',
  },
  openGraph: {
    title: "BITE ME. — Valentine's Edition | CHEM BROS",
    description:
      'A little danger. A little obsession. Absolutely no innocence. Limited Valentine Edition Extrait de Parfum by CHEM BROS.',
    url: `${SITE_URL}/bite-me`,
    images: [
      {
        url: '/assets/biteme/snaketree_webp.webp',
        width: 1503,
        height: 1080,
        alt: 'CHEM BROS BITE ME. Extrait de Parfum',
      },
    ],
  },
}

export default function Page() {
  return <BiteMePage />
}
