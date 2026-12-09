'use client'

import React, { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { PlatformSettingsProvider } from '@/context/PlatformSettingsContext'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import { LoadingProvider } from '@/context/LoadingContext'
import SmoothScroll from '@/components/SmoothScroll'
import CartDrawer from '@/components/CartDrawer'
import AuthModal from '@/components/AuthModal'
import ProfileModal from '@/components/ProfileModal'
import { trackPageView } from '@/lib/analytics'

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isFirstLoad = useRef(true)

  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false
      // Send server-side CAPI PageView matching layout.tsx browser Pixel eventID
      if (typeof window !== 'undefined' && window.__metaPageViewId) {
        trackPageView(window.__metaPageViewId)
      }
      return
    }
    trackPageView()
  }, [pathname])

  return (
    <LoadingProvider>
      <PlatformSettingsProvider>
        <AuthProvider>
          <CartProvider>
            <SmoothScroll>
              <div
                suppressHydrationWarning
                className="w-full min-h-screen bg-white text-black selection:bg-neutral-200 overflow-x-clip font-['Inter',sans-serif]"
              >
                {/* Global Slide-out Bag, Auth & Profile Modals */}
                <CartDrawer />
                <AuthModal />
                <ProfileModal />
                {children}
              </div>
            </SmoothScroll>
          </CartProvider>
        </AuthProvider>
      </PlatformSettingsProvider>
    </LoadingProvider>
  )
}
