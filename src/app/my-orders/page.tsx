import type { Metadata } from 'next'
import MyOrdersPage from '@/views/MyOrdersPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View your CHEM BROS order history, tracking numbers, and downloadable tax invoices.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return <MyOrdersPage />
}
