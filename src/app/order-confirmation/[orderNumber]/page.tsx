import type { Metadata } from 'next'
import { Suspense } from 'react'
import OrderConfirmationPage from '@/views/OrderConfirmationPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Order Confirmation',
  description: 'View your CHEM BROS order confirmation status and delivery timeline.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <OrderConfirmationPage />
    </Suspense>
  )
}
