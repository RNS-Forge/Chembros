import type { Metadata } from 'next'
import { Suspense } from 'react'
import FaqsPage from '@/views/FaqsPage'
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Find answers to common questions about CHEM BROS fragrances, 25% Extrait de Parfum concentration, ingredients, orders, payments, shipping, and care.',
  keywords: [
    'CHEM BROS FAQs',
    'Perfume FAQs',
    'Extrait de Parfum',
    'Luxury Perfume Care',
    'Perfume Shipping and Returns',
    'Indian Fine Perfumery',
  ],
  alternates: {
    canonical: '/faqs',
  },
  openGraph: {
    title: 'Frequently Asked Questions | CHEM BROS',
    description:
      'Everything you need to know about CHEM BROS fragrances, ingredients, orders, and delivery.',
    url: `${SITE_URL}/faqs`,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'CHEM BROS FAQs' }],
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <FaqsPage />
    </Suspense>
  )
}
