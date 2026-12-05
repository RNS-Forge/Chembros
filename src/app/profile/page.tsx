import type { Metadata } from 'next'
import { Suspense } from 'react'
import DashboardPage from '@/views/DashboardPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'My Profile',
  description: 'View and update your CHEM BROS client profile and delivery details.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DashboardPage initialTab="overview" />
    </Suspense>
  )
}
