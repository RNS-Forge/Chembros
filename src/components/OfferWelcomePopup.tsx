'use client'

import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check, Copy, X } from 'lucide-react'
import { usePlatformSettings } from '../context/PlatformSettingsContext'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { getConfiguredCoupons, getMoleculeLabel } from '../lib/coupon-engine'

const POPUP_SESSION_KEY = 'chembros_save10_popup_dismissed_v1'
const HERO_ANIMATED_KEY = 'chembros_hero_animated'
const POPUP_DELAY_MS = 1500
const POST_INTRO_DELAY_MS = 1200
const BITE_ME_DELAY_MS = 2400
const HERO_WAIT_FALLBACK_MS = 7500

export default function OfferWelcomePopup() {
  const location = useLocation()
  const { settings } = usePlatformSettings()
  const { isCartOpen } = useCart()
  const { isAuthModalOpen } = useAuth()

  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const path = location.pathname || ''
  const isHiddenRoute =
    path.startsWith('/admin') ||
    path.startsWith('/checkout') ||
    path === '/auth' ||
    path === '/login' ||
    path === '/register'

  const activeCoupons =
    settings.enable_coupons !== false
      ? getConfiguredCoupons(settings).filter((c) => c.active && c.is_public !== false && c.code)
      : []

  // Pick strictly the single SAVE10 offer (or fallback to the active public percentage offer)
  const featuredCoupon =
    activeCoupons.find((c) => c.code.trim().toUpperCase() === 'SAVE10') ||
    activeCoupons.find((c) => c.discount_type === 'percentage') ||
    null

  const dismissPopup = useCallback(() => {
    setIsOpen(false)
    try {
      sessionStorage.setItem(POPUP_SESSION_KEY, '1')
    } catch {
      // ignore storage errors in restricted browsing modes
    }
  }, [])

  // Show once per session:
  // - On desktop home page (`/`), wait for the opening hero animation (`hero-animation-complete`) to finish first
  // - On `/bite-me`, wait for its hero entrance animation to settle
  // - On mobile or other pages, show after a short welcome delay
  useEffect(() => {
    if (!mounted || isHiddenRoute || !featuredCoupon || isCartOpen || isAuthModalOpen) {
      return
    }

    try {
      if (sessionStorage.getItem(POPUP_SESSION_KEY) === '1') {
        return
      }
    } catch {
      // continue if sessionStorage is unavailable
    }

    let showTimer: number | null = null
    let fallbackTimer: number | null = null
    let listeningForHero = false

    const scheduleOpen = (delayMs: number) => {
      if (showTimer !== null) return
      showTimer = window.setTimeout(() => {
        setIsOpen(true)
      }, delayMs)
    }

    const onHeroComplete = () => {
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer)
        fallbackTimer = null
      }
      scheduleOpen(POST_INTRO_DELAY_MS)
    }

    const isDesktop = window.innerWidth >= 768
    const isHomePage = path === '/' || path === ''
    const isBiteMePage = path.startsWith('/bite-me')

    let heroAlreadyAnimated = false
    try {
      heroAlreadyAnimated = sessionStorage.getItem(HERO_ANIMATED_KEY) === 'true'
    } catch {
      heroAlreadyAnimated = false
    }

    if (isDesktop && isHomePage && !heroAlreadyAnimated) {
      listeningForHero = true
      window.addEventListener('hero-animation-complete', onHeroComplete, { once: true })
      fallbackTimer = window.setTimeout(onHeroComplete, HERO_WAIT_FALLBACK_MS)
    } else if (isBiteMePage) {
      scheduleOpen(BITE_ME_DELAY_MS)
    } else {
      scheduleOpen(POPUP_DELAY_MS)
    }

    return () => {
      if (listeningForHero) {
        window.removeEventListener('hero-animation-complete', onHeroComplete)
      }
      if (showTimer !== null) window.clearTimeout(showTimer)
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer)
    }
  }, [mounted, isHiddenRoute, featuredCoupon?.code, isCartOpen, isAuthModalOpen, path])

  // Close if user opens cart or auth modal while popup is visible
  useEffect(() => {
    if ((isCartOpen || isAuthModalOpen || isHiddenRoute) && isOpen) {
      setIsOpen(false)
    }
  }, [isCartOpen, isAuthModalOpen, isHiddenRoute, isOpen])

  // Escape key dismissal + lock background scroll while visible
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissPopup()
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, dismissPopup])

  if (!mounted || !isOpen || !featuredCoupon || isHiddenRoute) {
    return null
  }

  const discountPct = Number(featuredCoupon.discount_percent) || 10
  const volumeMl = Number(featuredCoupon.required_volume_ml) || 50
  const shortList =
    featuredCoupon.required_slugs.length === 4
      ? 'J, T, X & R'
      : featuredCoupon.required_slugs
          .map((s) => getMoleculeLabel(s).replace(/^Molecule\s+/i, ''))
          .join(', ')

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(featuredCoupon.code)
      } else {
        const el = document.createElement('textarea')
        el.value = featuredCoupon.code
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
      }
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 2200)
    } catch {
      setIsCopied(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-welcome-popup-title"
      onClick={dismissPopup}
      className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 font-['Montserrat',sans-serif] animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[360px] sm:max-w-[400px] bg-white rounded-3xl border border-black/10 shadow-[0_24px_60px_rgba(0,0,0,0.28)] px-6 pt-8 pb-6 sm:px-8 sm:pt-9 sm:pb-7 text-center animate-in zoom-in-95 duration-200"
      >
        {/* Large, Easy-to-Tap Close Button (44x44px) */}
        <button
          type="button"
          onClick={dismissPopup}
          aria-label="Close offer popup"
          className="absolute top-3.5 right-3.5 w-11 h-11 rounded-full bg-neutral-100 hover:bg-neutral-200 active:scale-95 border border-black/10 text-black flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Eyebrow Pill */}
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-black text-white text-[10px] font-semibold uppercase tracking-[0.18em]">
          Special Offer
        </span>

        {/* Big Headline */}
        <h2
          id="offer-welcome-popup-title"
          className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-black leading-none"
        >
          {discountPct}% OFF
        </h2>

        {/* Clean Single-Offer Subtitle */}
        <p className="mt-2.5 text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-[290px] mx-auto">
          Enjoy{' '}
          <span className="font-semibold text-black">{discountPct}% off</span> on{' '}
          {volumeMl}ml Molecule Series bottles ({shortList}).
        </p>

        {/* Dashed Coupon Code Box */}
        <div className="mt-5 flex items-center justify-between gap-2 bg-[#FAF9F6] border border-dashed border-black/35 rounded-2xl px-4 py-3">
          <div className="text-left min-w-0">
            <span className="block text-[9px] uppercase tracking-[0.16em] text-neutral-500 font-medium">
              Use Code
            </span>
            <span className="block text-base sm:text-lg font-bold tracking-[0.12em] text-black select-all">
              {featuredCoupon.code}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[11px] font-semibold uppercase tracking-wide transition-all active:scale-95 cursor-pointer shrink-0 ${
              isCopied
                ? 'bg-emerald-600 text-white'
                : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-2.5 text-[11px] text-neutral-500">
          Apply this code at checkout on {volumeMl}ml bottles.
        </p>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2">
          <Link
            to="/fragrances"
            onClick={dismissPopup}
            className="w-full py-3 rounded-2xl bg-black text-white text-xs sm:text-sm font-semibold tracking-wide hover:bg-neutral-800 active:scale-[0.98] transition-all"
          >
            Shop Molecule Series
          </Link>
          <button
            type="button"
            onClick={dismissPopup}
            className="w-full py-2.5 rounded-xl text-xs font-medium text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            No thanks, continue browsing
          </button>
        </div>
      </div>
    </div>
  )
}
