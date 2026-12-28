'use client'

import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check, Copy, X } from 'lucide-react'
import { usePlatformSettings } from '../context/PlatformSettingsContext'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { getConfiguredCoupons, getMoleculeLabel } from '../lib/coupon-engine'

export default function OfferGiftWidget() {
  const location = useLocation()
  const { settings } = usePlatformSettings()
  const { isCartOpen } = useCart()
  const { isAuthModalOpen } = useAuth()

  const [isOpen, setIsOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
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

  if (!mounted || isHiddenRoute || isCartOpen || isAuthModalOpen || activeCoupons.length === 0) {
    return null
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

  return (
    <div className="font-['Montserrat',sans-serif]">
      {/* Floating Gift Button (Bottom-Right, Mobile & Desktop) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View coupon offers"
        aria-expanded={isOpen}
        className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-[95] w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border border-black/10 shadow-[0_8px_24px_rgba(0,0,0,0.16)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <img
          src="/assets/icons/gift-offer.png"
          alt="Offer Gift"
          width={32}
          height={32}
          draggable={false}
          className="w-7 h-7 sm:w-8 sm:h-8 object-contain select-none"
        />
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-600 ring-2 ring-white"
        />
      </button>

      {/* Compact Coupon Popup */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Coupon Offers"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[140] bg-black/40 backdrop-blur-[1px] flex items-end justify-end p-4 pb-20 sm:p-6 sm:pb-24 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[310px] sm:max-w-[340px] max-h-[75vh] overflow-y-auto bg-white rounded-2xl border border-black/10 shadow-[0_18px_45px_rgba(0,0,0,0.22)] p-4 space-y-3 animate-in zoom-in-95 slide-in-from-bottom-2 duration-150"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/5">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/icons/gift-offer.png"
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  className="w-5 h-5 object-contain shrink-0"
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                  {activeCoupons.length > 1 ? `Special Offers (${activeCoupons.length})` : 'Special Offer'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close coupon popup"
                className="p-1 -mr-1 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Coupon Cards */}
            <div className="space-y-3 divide-y divide-black/5">
              {activeCoupons.map((coupon, idx) => {
                const isCopied = copiedCode === coupon.code
                const isPercentage = coupon.discount_type === 'percentage'
                const shortList =
                  coupon.required_slugs.length === 4
                    ? 'J, T, X & R'
                    : coupon.required_slugs
                        .map((s) => getMoleculeLabel(s).replace(/^Molecule\s+/i, ''))
                        .join(', ')

                return (
                  <div key={coupon.code} className={`space-y-2 ${idx > 0 ? 'pt-3' : ''}`}>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-black leading-snug">
                        {coupon.title ||
                          (isPercentage
                            ? `${coupon.discount_percent || 10}% Off Molecule ${coupon.required_volume_ml || 50}ml Bottles`
                            : 'Molecule Series 4-Pack Offer')}
                      </p>
                      <p className="text-[11px] text-neutral-600 leading-snug">
                        {isPercentage ? (
                          <>
                            Get{' '}
                            <span className="font-semibold text-black">
                              {coupon.discount_percent || 10}% off
                            </span>{' '}
                            on {coupon.required_volume_ml || 50}ml bottles of Molecule {shortList}
                          </>
                        ) : (
                          <>
                            Get Molecule {shortList} together for{' '}
                            <span className="font-semibold text-black">
                              ₹{Number(coupon.bundle_price).toLocaleString('en-IN')}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    {/* Dashed Code Box + Copy Button */}
                    <div className="flex items-center justify-between gap-2 bg-[#FAF9F6] border border-dashed border-black/30 rounded-xl px-3 py-2">
                      <span className="text-sm font-bold tracking-wider text-black select-all">
                        {coupon.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.code)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wide transition-colors cursor-pointer shrink-0 ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-black text-white hover:bg-neutral-800'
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
                            <span>Copy code</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <p className="text-[10.5px] font-medium text-neutral-500 leading-tight">
              Use this code while checkout
            </p>

            <Link
              to="/fragrances"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center py-2 rounded-xl border border-black/15 text-[11px] font-semibold text-black hover:bg-black hover:text-white transition-colors"
            >
              Shop Fragrances
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
