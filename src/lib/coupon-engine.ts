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
  volume_ml?: number | null
}

export interface CouponEvaluationResult {
  valid: boolean
  code: string
  title: string
  description: string
  discount_type: 'bundle' | 'percentage'
  discount_percent?: number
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
  discount_type: 'bundle' | 'percentage'
  discount_percent?: number
  required_volume_ml?: number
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
    return settings.coupons.map((c) => {
      const discountType: 'bundle' | 'percentage' =
        c.discount_type === 'percentage' ? 'percentage' : 'bundle'
      return {
        ...c,
        code: String(c.code || '').trim().toUpperCase(),
        discount_type: discountType,
        discount_percent:
          discountType === 'percentage'
            ? Math.min(100, Math.max(0, Number(c.discount_percent) || 0))
            : undefined,
        required_volume_ml:
          c.required_volume_ml !== undefined && Number(c.required_volume_ml) > 0
            ? Number(c.required_volume_ml)
            : discountType === 'percentage'
            ? 50
            : undefined,
        bundle_price: Math.max(0, Number(c.bundle_price) || 0),
        required_slugs:
          Array.isArray(c.required_slugs) && c.required_slugs.length > 0
            ? Array.from(new Set(c.required_slugs.map((s) => normalizeMoleculeSlug(s)).filter(Boolean)))
            : [...MOLECULE_SERIES_SLUGS],
        max_sets_per_order: Math.max(1, Math.floor(Number(c.max_sets_per_order) || 1)),
        active: c.active !== false,
        is_public: c.is_public !== false,
      }
    })
  }
  return DEFAULT_PLATFORM_SETTINGS.coupons || []
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function isVolumeMatch(item: CouponLineItem, requiredVolumeMl?: number): boolean {
  if (!requiredVolumeMl || requiredVolumeMl <= 0) return true
  if (item.volume_ml === undefined || item.volume_ml === null) return true
  return Number(item.volume_ml) === Number(requiredVolumeMl)
}

/**
 * Authoritative pure coupon evaluator shared by both client UI and server APIs.
 *
 * Supports two coupon types:
 * 1. 'bundle' (e.g. MOLECULE4): Requires ALL distinct required_slugs with qty >= 1.
 *    Discounts ONLY `max_sets_per_order` complete set(s) (default: 1) down to `bundle_price`.
 *    Extra qty or unrelated products stay at FULL price.
 * 2. 'percentage' (e.g. SAVE10): Applies `discount_percent`% OFF strictly to eligible
 *    50ml bottles matching `required_slugs` (Molecule J, T, X & R). Works for 1, 2, 3, or 4+
 *    eligible bottles. Unrelated products or non-50ml variants stay at FULL price.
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
      (sum, it) =>
        sum +
        Math.max(0, Number(it.price) || 0) * Math.max(0, Math.floor(Number(it.quantity) || 0)),
      0
    )
  )

  const baseInvalid = (
    message: string,
    partial?: Partial<CouponEvaluationResult>
  ): CouponEvaluationResult => ({
    valid: false,
    code,
    title: '',
    description: '',
    discount_type: 'bundle',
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

  // ── TYPE A: PERCENTAGE DISCOUNT ON ELIGIBLE 50ML BOTTLES (e.g. SAVE10) ──
  if (coupon.discount_type === 'percentage') {
    const percent = Math.min(100, Math.max(0, Number(coupon.discount_percent) || 0))
    const reqVol = coupon.required_volume_ml || 50

    if (percent <= 0) {
      return baseInvalid(`Coupon "${coupon.code}" is not configured properly.`, {
        discount_type: 'percentage',
        discount_percent: percent,
      })
    }

    let eligibleSubtotal = 0
    let eligibleUnits = 0
    let totalItemUnits = 0
    const presentSet = new Set<string>()

    for (const item of safeItems) {
      const qty = Math.max(0, Math.floor(Number(item.quantity) || 0))
      if (qty <= 0) continue
      totalItemUnits += qty
      const slug = normalizeMoleculeSlug(item.slug)
      if (!requiredSlugs.includes(slug) || !isVolumeMatch(item, reqVol)) continue
      const unitPrice = Math.max(0, Number(item.price) || 0)
      eligibleSubtotal += unitPrice * qty
      eligibleUnits += qty
      presentSet.add(slug)
    }

    eligibleSubtotal = roundCurrency(eligibleSubtotal)
    const presentSlugs = requiredSlugs.filter((s) => presentSet.has(s))
    const missingSlugs = requiredSlugs.filter((s) => !presentSet.has(s))
    const missingLabels = missingSlugs.map(getMoleculeLabel)
    const extraItemsCount = Math.max(0, totalItemUnits - eligibleUnits)

    if (eligibleUnits === 0 || eligibleSubtotal <= 0) {
      return baseInvalid(
        `Add any ${reqVol}ml Molecule Series bottle (Molecule J, T, X or R) to unlock "${coupon.code}" (${percent}% off).`,
        {
          discount_type: 'percentage',
          discount_percent: percent,
          title: coupon.title,
          description: coupon.description || '',
          present_slugs: [],
          missing_slugs: missingSlugs,
          missing_labels: missingLabels,
          extra_items_count: extraItemsCount,
        }
      )
    }

    // Round to clean whole rupees for Cashfree & GST invoice consistency
    const discountAmount = Math.min(
      eligibleSubtotal,
      Math.max(0, Math.round(eligibleSubtotal * (percent / 100)))
    )

    if (discountAmount <= 0) {
      return baseInvalid(`Coupon "${coupon.code}" does not produce a discount on your current bag.`, {
        discount_type: 'percentage',
        discount_percent: percent,
        title: coupon.title,
        description: coupon.description || '',
      })
    }

    const finalSubtotal = Math.max(0, roundCurrency(rawSubtotal - discountAmount))
    const extraNote =
      extraItemsCount > 0
        ? ` ${extraItemsCount} non-eligible item${extraItemsCount > 1 ? 's' : ''} billed at regular price.`
        : ''

    return {
      valid: true,
      code: coupon.code,
      title: coupon.title,
      description: coupon.description || '',
      discount_type: 'percentage',
      discount_percent: percent,
      bundle_price: 0,
      raw_subtotal: rawSubtotal,
      eligible_subtotal: eligibleSubtotal,
      discount_amount: discountAmount,
      final_subtotal: finalSubtotal,
      applied_sets: eligibleUnits,
      present_slugs: presentSlugs,
      missing_slugs: missingSlugs,
      missing_labels: missingLabels,
      extra_items_count: extraItemsCount,
      message: `You saved ₹${discountAmount.toLocaleString('en-IN')}! ${percent}% off on ${eligibleUnits} eligible ${reqVol}ml Molecule bottle${eligibleUnits > 1 ? 's' : ''}.${extraNote}`,
    }
  }

  // ── TYPE B: COMPLETE SET BUNDLE PRICE (e.g. MOLECULE4 -> ₹10,000) ──
  const slugQty = new Map<string, number>()
  const slugUnitPrice = new Map<string, number>()
  let totalItemUnits = 0

  for (const item of safeItems) {
    const qty = Math.max(0, Math.floor(Number(item.quantity) || 0))
    if (qty <= 0) continue
    totalItemUnits += qty
    const slug = normalizeMoleculeSlug(item.slug)
    if (!requiredSlugs.includes(slug)) continue
    if (coupon.required_volume_ml && !isVolumeMatch(item, coupon.required_volume_ml)) continue
    const unitPrice = Math.max(0, Number(item.price) || 0)
    slugQty.set(slug, (slugQty.get(slug) || 0) + qty)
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
        discount_type: 'bundle',
        title: coupon.title,
        description: coupon.description || '',
        bundle_price: coupon.bundle_price,
        present_slugs: presentSlugs,
        missing_slugs: missingSlugs,
        missing_labels: missingLabels,
      }
    )
  }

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
        discount_type: 'bundle',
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
    discount_type: 'bundle',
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
    const discountType = coupon.discount_type === 'percentage' ? 'percentage' : 'bundle'

    return {
      code: coupon.code,
      title: coupon.title,
      description:
        coupon.description ||
        (discountType === 'percentage'
          ? `Get ${coupon.discount_percent || 0}% off on ${coupon.required_volume_ml || 50}ml bottles (${coupon.required_slugs.map(getMoleculeLabel).join(', ')}).`
          : `Buy all ${coupon.required_slugs.length} distinct bottles (${coupon.required_slugs.map(getMoleculeLabel).join(', ')}) for ₹${coupon.bundle_price.toLocaleString('en-IN')}.`),
      discount_type: discountType,
      discount_percent: coupon.discount_percent,
      required_volume_ml: coupon.required_volume_ml,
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
