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

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isFirstLoad = useRef(true)

  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false
      return
    }
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView')
    }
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
