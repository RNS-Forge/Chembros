import type { CouponConfig, PlatformSettings } from '@/types'
import { DEFAULT_PLATFORM_SETTINGS } from '@/types'

export const MOLECULE_SERIES_SLUGS = [
  'molecule-j',
  'molecule-t',
  'molecule-x',
  'molecule-r',
] as const

const SLUG_LABELS: Record<string, string> = {
  'molecule-j': 'Molecule J',
  'molecule-t': 'Molecule T',
  'molecule-x': 'Molecule X',
  'molecule-r': 'Molecule R',
}

export interface CouponLineItem {
  product_id?: number | string
  slug?: string | null
  name?: string | null
  price: number
  quantity: number
}

export interface CouponEvaluationResult {
  valid: boolean
  code: string
  title: string
  description: string
  bundle_price: number
  raw_subtotal: number
  eligible_subtotal: number
  discount_amount: number
  final_subtotal: number
  applied_sets: number
  present_slugs: string[]
  missing_slugs: string[]
  missing_labels: string[]
  extra_items_count: number
  message: string
}

export interface CouponOfferPreview {
  code: string
  title: string
  description: string
  bundle_price: number
  required_slugs: string[]
  eligible: boolean
  potential_discount: number
  present_slugs: string[]
  missing_slugs: string[]
  missing_labels: string[]
  checklist: { slug: string; label: string; in_cart: boolean }[]
  status_message: string
}

/**
 * Normalizes product slugs strictly (handles legacy 'molecule-k' alias for 'molecule-r').
 * Never uses fuzzy substring matching on product names so unrelated items like Discovery Archive
 * or Urai can NEVER be misclassified as a Molecule Series bottle.
 */
export function normalizeMoleculeSlug(slug?: string | null): string {
  const clean = String(slug || '').trim().toLowerCase()
  if (clean === 'molecule-k') return 'molecule-r'
  return clean
}

export function getMoleculeLabel(slug: string): string {
  const clean = normalizeMoleculeSlug(slug)
  return SLUG_LABELS[clean] || clean.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function getConfiguredCoupons(settings?: Partial<PlatformSettings> | null): CouponConfig[] {
  if (Array.isArray(settings?.coupons) && settings.coupons.length > 0) {
    return settings.coupons.map((c) => ({
      ...c,
      code: String(c.code || '').trim().toUpperCase(),
      bundle_price: Math.max(0, Number(c.bundle_price) || 0),
      required_slugs: Array.isArray(c.required_slugs) && c.required_slugs.length > 0
        ? Array.from(new Set(c.required_slugs.map((s) => normalizeMoleculeSlug(s)).filter(Boolean)))
        : [...MOLECULE_SERIES_SLUGS],
      max_sets_per_order: Math.max(1, Math.floor(Number(c.max_sets_per_order) || 1)),
      active: c.active !== false,
      is_public: c.is_public !== false,
    }))
  }
  return DEFAULT_PLATFORM_SETTINGS.coupons || []
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Authoritative pure coupon evaluator shared by both client UI and server APIs.
 *
 * Anti-misuse guarantees:
 * 1. Matches required products strictly by canonical slug (distinct bottles only).
 * 2. Requires every required slug with quantity >= 1.
 * 3. Discounts ONLY `max_sets_per_order` complete set(s) (default: 1 set per order).
 *    Any extra quantity of a Molecule bottle or any 5th+ distinct product stays at FULL price.
 * 4. Discount is strictly clamped >= 0 so totals can never increase if prices drop below bundle_price.
 */
export function evaluateCoupon(
  rawCode: string,
  items: CouponLineItem[],
  settings?: Partial<PlatformSettings> | null
): CouponEvaluationResult {
  const code = String(rawCode || '').trim().toUpperCase()
  const safeItems = Array.isArray(items) ? items : []

  const rawSubtotal = roundCurrency(
    safeItems.reduce(
      (sum, it) => sum + Math.max(0, Number(it.price) || 0) * Math.max(0, Math.floor(Number(it.quantity) || 0)),
      0
    )
  )

  const baseInvalid = (message: string, partial?: Partial<CouponEvaluationResult>): CouponEvaluationResult => ({
    valid: false,
    code,
    title: '',
    description: '',
    bundle_price: 0,
    raw_subtotal: rawSubtotal,
    eligible_subtotal: 0,
    discount_amount: 0,
    final_subtotal: rawSubtotal,
    applied_sets: 0,
    present_slugs: [],
    missing_slugs: [],
    missing_labels: [],
    extra_items_count: 0,
    message,
    ...partial,
  })

  if (!code) {
    return baseInvalid('Please enter a coupon code.')
  }

  if (settings && settings.enable_coupons === false) {
    return baseInvalid('Coupons are currently disabled.')
  }

  const coupons = getConfiguredCoupons(settings)
  const coupon = coupons.find((c) => c.code === code)

  if (!coupon) {
    return baseInvalid(`Coupon code "${code}" is invalid. Please check the code and try again.`)
  }

  if (!coupon.active) {
    return baseInvalid(`Coupon "${code}" is currently paused or expired.`)
  }

  const requiredSlugs = coupon.required_slugs
  if (requiredSlugs.length === 0) {
    return baseInvalid(`Coupon "${code}" is not configured properly.`)
  }

  // Group eligible quantities & unit prices strictly by canonical slug
  const slugQty = new Map<string, number>()
  const slugUnitPrice = new Map<string, number>()
  let totalItemUnits = 0

  for (const item of safeItems) {
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0))
    if (qty <= 0) continue
    totalItemUnits += qty
    const slug = normalizeMoleculeSlug(item.slug)
    if (!requiredSlugs.includes(slug)) continue
    const unitPrice = Math.max(0, Number(item.price) || 0)
    slugQty.set(slug, (slugQty.get(slug) || 0) + qty)
    // Keep the authoritative unit price for this slug
    if (!slugUnitPrice.has(slug)) {
      slugUnitPrice.set(slug, unitPrice)
    }
  }

  const presentSlugs = requiredSlugs.filter((s) => (slugQty.get(s) || 0) >= 1)
  const missingSlugs = requiredSlugs.filter((s) => (slugQty.get(s) || 0) < 1)
  const missingLabels = missingSlugs.map(getMoleculeLabel)

  if (missingSlugs.length > 0) {
    const listStr =
      missingLabels.length === 1
        ? missingLabels[0]
        : `${missingLabels.slice(0, -1).join(', ')} & ${missingLabels[missingLabels.length - 1]}`
    return baseInvalid(
      `Add ${listStr} to unlock "${coupon.code}" (all ${requiredSlugs.length} distinct Molecule Series bottles required).`,
      {
        title: coupon.title,
        description: coupon.description || '',
        bundle_price: coupon.bundle_price,
        present_slugs: presentSlugs,
        missing_slugs: missingSlugs,
        missing_labels: missingLabels,
      }
    )
  }

  // Number of complete sets available, capped strictly by max_sets_per_order (default 1)
  const availableSets = Math.min(...requiredSlugs.map((s) => slugQty.get(s) || 0))
  const maxSets = Math.max(1, Math.floor(Number(coupon.max_sets_per_order) || 1))
  const appliedSets = Math.min(availableSets, maxSets)

  const singleSetSubtotal = roundCurrency(
    requiredSlugs.reduce((sum, s) => sum + (slugUnitPrice.get(s) || 0), 0)
  )
  const eligibleSubtotal = roundCurrency(singleSetSubtotal * appliedSets)
  const targetBundleSubtotal = roundCurrency(coupon.bundle_price * appliedSets)
  const discountAmount = Math.max(0, roundCurrency(eligibleSubtotal - targetBundleSubtotal))
  const extraItemsCount = Math.max(0, totalItemUnits - appliedSets * requiredSlugs.length)

  if (discountAmount <= 0) {
    return baseInvalid(
      `Your Molecule Series set total (₹${eligibleSubtotal.toLocaleString('en-IN')}) is already at or below ₹${targetBundleSubtotal.toLocaleString('en-IN')}.`,
      {
        title: coupon.title,
        description: coupon.description || '',
        bundle_price: coupon.bundle_price,
        eligible_subtotal: eligibleSubtotal,
        present_slugs: presentSlugs,
        extra_items_count: extraItemsCount,
      }
    )
  }

  const finalSubtotal = Math.max(0, roundCurrency(rawSubtotal - discountAmount))
  const bundleText = `₹${targetBundleSubtotal.toLocaleString('en-IN')}`
  const saveText = `₹${discountAmount.toLocaleString('en-IN')}`
  const extraNote =
    extraItemsCount > 0
      ? ` ${extraItemsCount} additional item${extraItemsCount > 1 ? 's' : ''} billed at regular price.`
      : ''

  return {
    valid: true,
    code: coupon.code,
    title: coupon.title,
    description: coupon.description || '',
    bundle_price: coupon.bundle_price,
    raw_subtotal: rawSubtotal,
    eligible_subtotal: eligibleSubtotal,
    discount_amount: discountAmount,
    final_subtotal: finalSubtotal,
    applied_sets: appliedSets,
    present_slugs: presentSlugs,
    missing_slugs: [],
    missing_labels: [],
    extra_items_count: extraItemsCount,
    message: `You saved ${saveText}! All 4 Molecule Series bottles priced at ${bundleText}.${extraNote}`,
  }
}

/**
 * Generates live offer cards for the Checkout "Available Offers" drawer/modal.
 * Only includes active, public offers when coupons are enabled.
 */
export function getCouponOffersPreview(
  items: CouponLineItem[],
  settings?: Partial<PlatformSettings> | null
): CouponOfferPreview[] {
  if (settings && settings.enable_coupons === false) return []
  const coupons = getConfiguredCoupons(settings).filter((c) => c.active && c.is_public !== false)

  return coupons.map((coupon) => {
    const res = evaluateCoupon(coupon.code, items, settings)
    const checklist = coupon.required_slugs.map((slug) => ({
      slug,
      label: getMoleculeLabel(slug),
      in_cart: res.present_slugs.includes(slug),
    }))

    return {
      code: coupon.code,
      title: coupon.title,
      description:
        coupon.description ||
        `Buy all ${coupon.required_slugs.length} distinct bottles (${coupon.required_slugs.map(getMoleculeLabel).join(', ')}) for ₹${coupon.bundle_price.toLocaleString('en-IN')}.`,
      bundle_price: coupon.bundle_price,
      required_slugs: coupon.required_slugs,
      eligible: res.valid,
      potential_discount: res.valid ? res.discount_amount : 0,
      present_slugs: res.present_slugs,
      missing_slugs: res.missing_slugs,
      missing_labels: res.missing_labels,
      checklist,
      status_message: res.message,
    }
  })
}
