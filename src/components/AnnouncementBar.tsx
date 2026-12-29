'use client'

import { Link } from 'react-router-dom'
import { usePlatformSettings } from '../context/PlatformSettingsContext'
import { getConfiguredCoupons, getMoleculeLabel } from '../lib/coupon-engine'

export const ANNOUNCEMENT_BAR_HEIGHT_PX = 30

export function useAnnouncementMessages() {
  const { settings } = usePlatformSettings()

  const activeCoupons =
    settings.enable_coupons !== false
      ? getConfiguredCoupons(settings).filter((c) => c.active && c.is_public !== false && c.code)
      : []

  const items: { id: string; tag: string; text: string; code?: string; href: string }[] = []

  for (const coupon of activeCoupons) {
    const shortList =
      coupon.required_slugs.length === 4
        ? 'J, T, X & R'
        : coupon.required_slugs.map((s) => getMoleculeLabel(s).replace(/^Molecule\s+/i, '')).join(', ')

    if (coupon.discount_type === 'percentage') {
      const pct = Number(coupon.discount_percent) || 10
      const vol = coupon.required_volume_ml || 50
      items.push({
        id: `coupon-${coupon.code}`,
        tag: `${pct}% OFF`,
        text: `Get ${pct}% off on ${vol}ml Molecule Series bottles (${shortList})`,
        code: coupon.code,
        href: '/fragrances',
      })
    } else {
      const priceText = `₹${Number(coupon.bundle_price).toLocaleString('en-IN')}`
      const text = `Get all ${coupon.required_slugs.length} Molecule Series bottles (${shortList}) for ${priceText}`

      items.push({
        id: `coupon-${coupon.code}`,
        tag: 'CRAZY OFFER',
        text,
        code: coupon.code,
        href: '/fragrances',
      })
    }
  }

  if (
    settings.enable_delivery_charges !== false &&
    settings.enable_free_shipping !== false &&
    typeof settings.free_shipping_threshold === 'number' &&
    settings.free_shipping_threshold > 0
  ) {
    items.push({
      id: 'free-shipping',
      tag: 'FREE DELIVERY',
      text: `Complimentary shipping across India on orders ₹${settings.free_shipping_threshold.toLocaleString('en-IN')}+`,
      href: '/fragrances',
    })
  }

  return items
}

interface AnnouncementBarProps {
  dimmed?: boolean
}

export default function AnnouncementBar({ dimmed = false }: AnnouncementBarProps) {
  const items = useAnnouncementMessages()

  if (items.length === 0) return null

  // Repeat enough times per half-track so wide 4K monitors never show an empty gap
  const repeatedHalf = [...items, ...items, ...items, ...items]

  // Keep a calm, consistent reading speed regardless of how many offers are active
  const durationSeconds = repeatedHalf.length * 12

  return (
    <div
      role="region"
      aria-label="Store Offers Announcement"
      className={`announcement-bar fixed top-0 left-0 right-0 z-[105] h-[30px] bg-black text-white overflow-hidden flex items-center select-none transition-opacity duration-300 ${
        dimmed ? 'opacity-20 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className="flex w-max animate-announcement-ltr items-center"
        style={{ animationDuration: `${durationSeconds}s` }}
      >
        {[0, 1].map((halfIdx) => (
          <div
            key={halfIdx}
            aria-hidden={halfIdx === 1}
            className="flex shrink-0 items-center"
          >
            {repeatedHalf.map((item, idx) => (
              <Link
                key={`${halfIdx}-${idx}-${item.id}`}
                to={item.href}
                tabIndex={halfIdx === 1 ? -1 : 0}
                className="inline-flex items-center gap-2.5 px-6 sm:px-8 whitespace-nowrap text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] text-white/95 hover:text-white transition-colors"
              >
                <span className="font-bold text-white">{item.tag}</span>
                <span className="text-white/40" aria-hidden="true">•</span>
                <span className="font-normal text-white/90">{item.text}</span>
                {item.code && (
                  <>
                    <span className="text-white/40" aria-hidden="true">•</span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded bg-white text-black font-bold text-[9px] sm:text-[10px] tracking-[0.12em]">
                      CODE: {item.code}
                    </span>
                  </>
                )}
                <span className="pl-3 sm:pl-4 text-white/30" aria-hidden="true">✦</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
