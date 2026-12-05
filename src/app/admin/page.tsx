import type { Metadata } from 'next'
import { Suspense } from 'react'
import AdminPage from '@/views/AdminPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Admin Portal',
  description: 'CHEM BROS administrative management portal for orders, catalog, settings, and audit logs.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AdminPage />
    </Suspense>
  )
}
