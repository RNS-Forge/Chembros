import type { Metadata } from 'next'
import { Suspense } from 'react'
import AuthPage from '@/views/AuthPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your CHEM BROS account to access orders, invoices, and saved addresses.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AuthPage />
    </Suspense>
  )
}
