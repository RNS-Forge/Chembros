import type { Metadata } from 'next'
import ContactPage from '@/views/ContactPage'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Contact Us | CHEM BROS Studio Concierge',
  description:
    'Get in touch with CHEM BROS — Chemical Brothers Perfumery LLP in Madurai, India. Reach our concierge for order support, fragrance guidance, gifting, or studio inquiries.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Us | CHEM BROS',
    description:
      'Write directly to the CHEM BROS studio concierge team in Madurai & Chennai. We reply within 24 working hours.',
    url: `${SITE_URL}/contact`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Contact CHEM BROS Studio Concierge' }],
  },
}

export default function Page() {
  return <ContactPage />
}
