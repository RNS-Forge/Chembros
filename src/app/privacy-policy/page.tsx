import type { Metadata } from 'next'
import { Suspense } from 'react'
import PrivacyPolicy from '@/views/PrivacyPolicy'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how CHEM BROS (Chemical Brothers Perfumery LLP) collects, uses, protects, and manages your personal information, order details, and payment privacy.',
  keywords: [
    'CHEM BROS Privacy Policy',
    'Customer Data Protection',
    'Personal Information Privacy',
    'Online Perfume Store Privacy',
    'Data Security',
  ],
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    title: 'Privacy Policy | CHEM BROS',
    description:
      'How CHEM BROS protects customer data, order details, and payment privacy.',
    url: `${SITE_URL}/privacy-policy`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS Privacy Policy' }],
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <PrivacyPolicy />
    </Suspense>
  )
}
