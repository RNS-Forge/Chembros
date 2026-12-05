import type { Metadata } from 'next'
import { Suspense } from 'react'
import CheckoutPage from '@/views/CheckoutPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your CHEM BROS Extrait de Parfum order with secure Cashfree online payment.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CheckoutPage />
    </Suspense>
  )
}
