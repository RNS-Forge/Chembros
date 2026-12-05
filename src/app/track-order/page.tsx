import type { Metadata } from 'next'
import { Suspense } from 'react'
import OrderConfirmationPage from '@/views/OrderConfirmationPage'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Track Your Order',
  description:
    'Track your CHEM BROS fragrance order status, live delivery timeline, and courier tracking number using your order ID.',
  alternates: {
    canonical: '/track-order',
  },
  openGraph: {
    title: 'Track Your Order | CHEM BROS',
    description: 'Check live shipment status and courier tracking for your CHEM BROS order.',
    url: `${SITE_URL}/track-order`,
  },
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <OrderConfirmationPage />
    </Suspense>
  )
}
