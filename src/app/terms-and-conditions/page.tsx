import type { Metadata } from 'next'
import { Suspense } from 'react'
import TermsConditionsPage from '@/views/TermsConditionsPage'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'Read the official Terms & Conditions for CHEM BROS (Chemical Brothers Perfumery LLP), covering eligibility, orders, shipping, returns, limited editions, safety, and governing law.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
  openGraph: {
    title: 'Terms & Conditions | CHEM BROS',
    description:
      'Terms & Conditions governing website usage, fragrance purchases, shipping, returns, and consumer rights at CHEM BROS.',
    url: `${SITE_URL}/terms-and-conditions`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS Terms & Conditions' }],
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <TermsConditionsPage />
    </Suspense>
  )
}
