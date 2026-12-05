import type { Metadata } from 'next'
import { Suspense } from 'react'
import FaqsPage from '@/views/FaqsPage'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Find answers to common questions about CHEM BROS fragrances, 25% Extrait de Parfum concentration, ingredients, orders, payments, shipping, and care.',
  alternates: {
    canonical: '/faqs',
  },
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <FaqsPage />
    </Suspense>
  )
}
