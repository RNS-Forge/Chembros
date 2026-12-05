import type { Metadata } from 'next'
import DashboardPage from '@/views/DashboardPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Manage your CHEM BROS account, saved delivery addresses, and order history.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return <DashboardPage />
}
