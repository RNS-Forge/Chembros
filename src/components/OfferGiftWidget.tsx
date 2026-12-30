'use client'

import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Check, Copy, Tag, X } from 'lucide-react'
import { usePlatformSettings } from '../context/PlatformSettingsContext'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { getConfiguredCoupons, getMoleculeLabel } from '../lib/coupon-engine'

const NEW_LAUNCH_DISMISSED_KEY = 'chembros_biteme_launch_pill_dismissed_v1'

export default function OfferGiftWidget() {
  const location = useLocation()
  const { settings } = usePlatformSettings()
  const { isCartOpen } = useCart()
  const { isAuthModalOpen } = useAuth()

  const [isOpen, setIsOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [launchPillDismissed, setLaunchPillDismissed] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      if (sessionStorage.getItem(NEW_LAUNCH_DISMISSED_KEY) === '1') {
        setLaunchPillDismissed(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  // Close popup automatically when navigating to another page
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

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

  const isOnBiteMe = path.startsWith('/bite-me')
  const showNewLaunchPill = !isOnBiteMe && !launchPillDismissed
  const showGiftButton = activeCoupons.length > 0

  if (!mounted || isHiddenRoute || isCartOpen || isAuthModalOpen || (!showGiftButton && !showNewLaunchPill)) {
    return null
  }

  const handleDismissLaunchPill = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setLaunchPillDismissed(true)
    try {
      sessionStorage.setItem(NEW_LAUNCH_DISMISSED_KEY, '1')
    } catch {
      // ignore storage errors
    }
  }

  const handleCopy = async (code: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code)
      } else {
        const el = document.createElement('textarea')
        el.value = code
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
      }
      setCopiedCode(code)
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000)
    } catch {
      setCopiedCode(null)
    }
  }

  const isProductDetailRoute = path.startsWith('/fragrances/') && path.length > '/fragrances/'.length

  return (
    <div className="font-['Montserrat',sans-serif]">
      {/* Bottom-Right Floating Bar: Editorial BITE ME. Pill + Dark Glass Offers Trigger */}
      <div
        className={`fixed right-4 sm:right-6 z-[95] flex items-center gap-2 sm:gap-2.5 ${
          isProductDetailRoute ? 'bottom-[78px] lg:bottom-6' : 'bottom-5 sm:bottom-6'
        }`}
      >
        {showNewLaunchPill && (
          <div className="group relative inline-flex items-center rounded-2xl bg-[#1C0501]/95 backdrop-blur-md border border-[#f4a3ac]/25 shadow-[0_14px_34px_rgba(28,5,1,0.55)] pl-2 pr-1.5 py-1.5 sm:pl-2.5 sm:pr-2 sm:py-2 transition-transform hover:scale-[1.02]">
            <Link
              to="/bite-me"
              className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap text-white pr-1"
            >
              {/* Actual BITE ME. ruby heart bottle thumbnail */}
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#8A111D]/55 to-[#1a0204] border border-white/10 flex items-center justify-center shrink-0 overflow-visible">
                <img
                  src="/assets/biteme/bottle.png"
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={36}
                  draggable={false}
                  className="w-8 h-8 sm:w-9 sm:h-9 object-contain rotate-[10deg] -mt-1 drop-shadow-[0_6px_12px_rgba(0,0,0,0.7)] group-hover:scale-110 transition-transform"
                />
              </div>

              <div className="flex flex-col leading-none">
                <span className="text-[8.5px] sm:text-[9px] uppercase tracking-[0.2em] text-[#f4a3ac] font-semibold">
                  New Drop
                </span>
                <span className="text-[11.5px] sm:text-xs font-bold tracking-[0.04em] text-[#F4F1EE] mt-0.5 flex items-center gap-1">
                  BITE ME.
                  <ArrowUpRight className="w-3 h-3 text-white/70 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleDismissLaunchPill}
              aria-label="Dismiss New Launch pill"
              className="ml-1 w-6 h-6 rounded-xl text-white/40 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {showGiftButton && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="View coupon offers"
            aria-expanded={isOpen}
            className="relative w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-2xl bg-[#1C0501]/95 hover:bg-[#2a0803] border border-[#f4a3ac]/25 shadow-[0_14px_34px_rgba(28,5,1,0.55)] flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Tag className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#F4F1EE]" strokeWidth={1.75} />
            {activeCoupons.length > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F4F1EE] text-[#1C0501] text-[9px] font-bold flex items-center justify-center shadow"
              >
                {activeCoupons.length}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Dark Luxury BITE ME.-Themed Offers Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Exclusive Offers"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[140] bg-black/55 backdrop-blur-[2px] flex items-end justify-end p-4 pb-20 sm:p-6 sm:pb-24 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[320px] sm:max-w-[350px] max-h-[78vh] overflow-y-auto overflow-x-hidden rounded-[24px] border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.65)] text-white animate-in zoom-in-95 slide-in-from-bottom-2 duration-150"
            style={{
              background:
                'linear-gradient(215deg, rgba(138, 17, 29, 0.42) 0%, rgba(28, 5, 1, 0.96) 52%, rgba(16, 2, 3, 0.98) 100%)',
            }}
          >
            {/* Subtle BITE ME. petals texture inside popup */}
            <img
              src="/assets/biteme/section/peatle.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none select-none absolute -top-6 -right-8 w-[180px] h-auto object-contain opacity-30"
            />

            <div className="relative z-10 p-4 sm:p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold">
                    Chem Bros · Limited Offers
                  </span>
                  <h3 className="text-sm font-semibold text-[#F4F1EE] tracking-tight mt-0.5">
                    {activeCoupons.length > 1 ? `Active Codes (${activeCoupons.length})` : 'Exclusive Code'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close offers popup"
                  className="p-1.5 -mr-1 -mt-0.5 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Active Coupon Cards */}
              <div className="space-y-3">
                {activeCoupons.map((coupon) => {
                  const isCopied = copiedCode === coupon.code
                  const isPercentage = coupon.discount_type === 'percentage'
                  const shortList =
                    coupon.required_slugs.length === 4
                      ? 'J, T, X & R'
                      : coupon.required_slugs
                          .map((s) => getMoleculeLabel(s).replace(/^Molecule\s+/i, ''))
                          .join(', ')

                  return (
                    <div
                      key={coupon.code}
                      className="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-2.5"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#F4F1EE] leading-snug">
                          {coupon.title ||
                            (isPercentage
                              ? `${coupon.discount_percent || 10}% Off Molecule ${coupon.required_volume_ml || 50}ml Bottles`
                              : 'Molecule Series 4-Pack Offer')}
                        </p>
                        <p className="text-[11px] text-white/65 leading-snug">
                          {isPercentage ? (
                            <>
                              Get{' '}
                              <span className="font-semibold text-white">
                                {coupon.discount_percent || 10}% off
                              </span>{' '}
                              on {coupon.required_volume_ml || 50}ml bottles of Molecule {shortList}
                            </>
                          ) : (
                            <>
                              Get Molecule {shortList} together for{' '}
                              <span className="font-semibold text-white">
                                ₹{Number(coupon.bundle_price).toLocaleString('en-IN')}
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      {/* Clean Code Bar + Copy Button */}
                      <div className="flex items-center justify-between gap-2 bg-white/[0.06] border border-white/15 rounded-xl pl-3 pr-1.5 py-1.5">
                        <span className="text-xs font-bold tracking-[0.14em] text-[#F4F1EE] select-all uppercase">
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(coupon.code)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-[0.08em] transition-all cursor-pointer shrink-0 ${
                            isCopied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F4F1EE] text-[#1C0501] hover:bg-white'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Mini BITE ME. Launch Teaser inside popup */}
              {!isOnBiteMe && (
                <Link
                  to="/bite-me"
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-[#8A111D]/25 hover:bg-[#8A111D]/35 border border-[#f4a3ac]/20 p-2.5 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/assets/biteme/bottle.png"
                      alt=""
                      aria-hidden="true"
                      width={36}
                      height={36}
                      draggable={false}
                      className="w-9 h-9 object-contain rotate-[10deg] drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] shrink-0"
                    />
                    <div className="leading-tight">
                      <span className="block text-[8.5px] uppercase tracking-[0.2em] text-[#f4a3ac] font-semibold">
                        Limited Edition
                      </span>
                      <span className="text-xs font-bold text-[#F4F1EE]">
                        BITE ME. — 25% Extrait
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white shrink-0 mr-1" />
                </Link>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] text-white/45">
                  Apply code at checkout
                </span>
                <Link
                  to="/fragrances"
                  onClick={() => setIsOpen(false)}
                  className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#F4F1EE] hover:text-[#f4a3ac] transition-colors flex items-center gap-1"
                >
                  Shop All
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
