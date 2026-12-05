import type { Metadata } from 'next'
import { Suspense } from 'react'
import AuthPage from '@/views/AuthPage'
import { NOINDEX_ROBOTS } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Sign In & Register',
  description: 'Sign in or create your CHEM BROS client account.',
  robots: NOINDEX_ROBOTS,
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <AuthPage />
    </Suspense>
  )
}
