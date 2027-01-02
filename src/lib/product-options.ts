import type { Product } from '@/types'

export const EDITION_OPTION_CATEGORY = 'Edition Option'
export const LINKED_STANDALONE_CATEGORY = 'Edition Option + Standalone'
export const PREORDER_CATEGORY = 'Pre-Order'

/** Toggle to show/hide the Bite Me 10ml travel bottle across the storefront. */
export const SHOW_BITE_ME_10ML = false

export type ProductPlacementMode = 'standalone' | 'linked' | 'both' | 'preorder'

/**
 * Returns the explicit catalog placement mode configured in Admin Panel:
 * - 'standalone': standalone card in catalog only (not linked inside Discovery Archive)
 * - 'linked': linked option inside Discovery Archive only (hidden from catalog & sitemap)
 * - 'both': linked option inside Discovery Archive AND standalone card in catalog & sitemap
 * - 'preorder': limited-time pre-book product (hidden from main catalog grid, accessible at its own detail page & landing page)
 */
export function getProductPlacementMode(product?: Partial<Product> | null): ProductPlacementMode {
  if (!product) return 'standalone'
  const cat = (product.category || '').trim().toLowerCase()
  if (cat === 'pre-order' || cat === 'preorder' || cat === 'pre-book' || cat === 'prebook') return 'preorder'
  if (cat === 'edition option + standalone') return 'both'
  if (cat === 'edition option' || cat === 'bundle option') return 'linked'
  return 'standalone'
}

/**
 * True when a product is explicitly marked as a Pre-Order / Pre-Book limited release.
 */
export function isPreOrderProduct(product?: Partial<Product> | null): boolean {
  return getProductPlacementMode(product) === 'preorder'
}

/**
 * Identifies Bite Me Pre-Order variants (50ml flagship & 10ml travel) so they link
 * together under the "Select Bottle Size" switcher on their Product Details page.
 */
export function isBiteMePreOrder(product?: Partial<Product> | null): boolean {
  if (!isPreOrderProduct(product)) return false
  const slug = (product?.slug || '').trim().toLowerCase()
  const name = (product?.name || '').trim().toLowerCase()
  return slug.startsWith('bite-me') || name.includes('bite me')
}

export function isBiteMeTravelVariant(product?: Partial<Product> | null): boolean {
  if (!product) return false
  const slug = (product.slug || '').trim().toLowerCase()
  const name = (product.name || '').trim().toLowerCase()
  return (
    slug.includes('10ml') ||
    slug.includes('travel') ||
    name.includes('10ml') ||
    name.includes('10 ml') ||
    name.includes('travel') ||
    Number(product.volume_ml) === 10
  )
}

export function getBiteMeSizePillLabel(product?: Partial<Product> | null): string {
  return isBiteMeTravelVariant(product) ? '10ml Bottle' : '50ml Bottle'
}

/**
 * STRICT explicit linking check:
 * A product is ONLY linked as a Discovery Archive option when the admin explicitly
 * sets its placement to "Linked Card" (Edition Option / legacy Bundle Option)
 * or "Linked + Standalone" (Edition Option + Standalone).
 *
 * NOTE: Never use substring matching like `includes('urai')` because words like
 * "Madurai" contain "urai" and would be wrongly hidden from the main catalog.
 */
export function isDiscoveryArchiveOption(product?: Partial<Product> | null): boolean {
  const mode = getProductPlacementMode(product)
  return mode === 'linked' || mode === 'both'
}

/**
 * True ONLY when a linked option should be hidden from the main catalog grid,
 * related products, and sitemap (i.e. placement mode === 'linked').
 */
export function isHiddenArchiveOption(product?: Partial<Product> | null): boolean {
  return getProductPlacementMode(product) === 'linked'
}

/**
 * True when a product should be hidden from the main storefront catalog grids
 * (homepage FOUR FORMULAS, /fragrances, and regular related products).
 * Note: Direct links to /fragrances/<slug> still work for both 'linked' and 'preorder'.
 */
export function isHiddenFromMainCatalog(product?: Partial<Product> | null): boolean {
  const mode = getProductPlacementMode(product)
  return mode === 'linked' || mode === 'preorder'
}

/**
 * Identifies the primary standalone Discovery Archive product row.
 */
export function isDiscoveryArchiveBase(product?: Partial<Product> | null): boolean {
  if (!product || isDiscoveryArchiveOption(product)) return false
  const slug = (product.slug || '').trim().toLowerCase()
  const name = (product.name || '').trim().toLowerCase()

  return (
    slug === 'the-discovery-archive' ||
    slug === 'discovery-archive' ||
    name === 'the discovery archive' ||
    name === 'discovery archive' ||
    Boolean(product.is_archive)
  )
}

/**
 * Human-readable selector pill label shown under "Choose Your Option" on Discovery Archive.
 */
export function getArchiveOptionPillLabel(product: Partial<Product>, isBase: boolean): string {
  if (isBase) return '4 × 3ml Extrait Archive'
  const name = (product.name || '').trim()
  const slug = (product.slug || '').trim().toLowerCase()

  if (/\burai\b/i.test(name) || /(?:^|-)urai(?:$|-)/.test(slug)) {
    return 'Urai'
  }

  const stripped = name
    .replace(/^(the\s+)?discovery\s+archive\s*[\+\-·:]\s*/i, '')
    .trim()

  return stripped || name || 'Special Edition'
}

/**
 * Identifies standalone pouch / fragrance-wallet accessories (without perfume bottles)
 * so the product page hides bottle-size selectors and shows pouch-specific copy.
 * Returns false for Discovery Archive base/bundle SKUs since those include perfume vials.
 */
export function isPouchProduct(product?: Partial<Product> | null): boolean {
  if (!product) return false
  if (isDiscoveryArchiveBase(product) || isDiscoveryArchiveOption(product)) return false
  const name = (product.name || '').trim()
  const slug = (product.slug || '').trim().toLowerCase()
  const conc = (product.concentration || '').trim().toLowerCase()

  return (
    conc.includes('pouch') ||
    conc.includes('wallet') ||
    conc.includes('accessory') ||
    /\bpouch\b/i.test(name) ||
    /\bwallet\b/i.test(name) ||
    /(?:^|-)pouch(?:$|-)/.test(slug) ||
    /(?:^|-)wallet(?:$|-)/.test(slug) ||
    /\burai\b/i.test(name) ||
    /(?:^|-)urai(?:$|-)/.test(slug)
  )
}
