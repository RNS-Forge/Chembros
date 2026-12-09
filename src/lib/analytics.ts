import type { CartItem, Product } from '@/types'

declare global {
  interface Window {
    dataLayer?: Array<Record<string, any>>
  }
}

export interface Ga4Item {
  item_id: string
  item_name: string
  item_brand: string
  item_category?: string
  item_variant?: string
  price: number
  quantity: number
}

function toGaItem(
  product: Partial<Product> & { product_id?: number | string; name: string; price: number; volume_ml?: number },
  quantity = 1,
  index?: number
): Ga4Item & { index?: number } {
  const item: Ga4Item & { index?: number } = {
    item_id: String(product.slug || product.product_id || product.id || product.name),
    item_name: product.name,
    item_brand: 'CHEM BROS',
    item_category: product.category || 'Extrait de Parfum',
    item_variant: product.volume_ml ? `${product.volume_ml}ml` : undefined,
    price: Number(product.price) || 0,
    quantity: Math.max(1, Number(quantity) || 1),
  }
  if (typeof index === 'number') {
    item.index = index
  }
  return item
}

function pushEcommerceEvent(event: string, ecommerce: Record<string, any>) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  // Clear previous ecommerce object per Google GA4 GTM specification
  window.dataLayer.push({ ecommerce: null })
  window.dataLayer.push({
    event,
    ecommerce,
  })
}

export function trackViewItemList(products: Product[], listName = 'Fragrance Collection') {
  if (!Array.isArray(products) || products.length === 0) return
  pushEcommerceEvent('view_item_list', {
    item_list_name: listName,
    items: products.map((p, idx) => toGaItem(p, 1, idx)),
  })
}

export function trackViewItem(product: Product) {
  if (!product) return
  pushEcommerceEvent('view_item', {
    currency: 'INR',
    value: Number(product.price) || 0,
    items: [toGaItem(product, 1)],
  })
}

export function trackAddToCart(product: Product, quantity = 1) {
  if (!product) return
  const qty = Math.max(1, Number(quantity) || 1)
  pushEcommerceEvent('add_to_cart', {
    currency: 'INR',
    value: (Number(product.price) || 0) * qty,
    items: [toGaItem(product, qty)],
  })
}

export function trackRemoveFromCart(product: Product, quantity = 1) {
  if (!product) return
  const qty = Math.max(1, Number(quantity) || 1)
  pushEcommerceEvent('remove_from_cart', {
    currency: 'INR',
    value: (Number(product.price) || 0) * qty,
    items: [toGaItem(product, qty)],
  })
}

export function trackViewCart(items: CartItem[], subtotal: number) {
  if (!Array.isArray(items) || items.length === 0) return
  pushEcommerceEvent('view_cart', {
    currency: 'INR',
    value: Number(subtotal) || 0,
    items: items.map((it, idx) => toGaItem(it.product, it.quantity, idx)),
  })
}

export function trackBeginCheckout(items: CartItem[], value: number) {
  if (!Array.isArray(items) || items.length === 0) return
  pushEcommerceEvent('begin_checkout', {
    currency: 'INR',
    value: Number(value) || 0,
    items: items.map((it, idx) => toGaItem(it.product, it.quantity, idx)),
  })
}

export function trackAddShippingInfo(items: CartItem[], value: number, shippingTier = 'Standard') {
  if (!Array.isArray(items) || items.length === 0) return
  pushEcommerceEvent('add_shipping_info', {
    currency: 'INR',
    value: Number(value) || 0,
    shipping_tier: shippingTier,
    items: items.map((it, idx) => toGaItem(it.product, it.quantity, idx)),
  })
}

export function trackPurchase(order: {
  order_number: string
  total_amount: number
  shipping_fee?: number
  items: any[]
}) {
  if (typeof window === 'undefined' || !order?.order_number) return
  const dedupKey = `chembros_dl_purchase_${order.order_number}`
  try {
    if (localStorage.getItem(dedupKey) === '1') return
  } catch {}

  const items = Array.isArray(order.items) ? order.items : []
  const total = Number(order.total_amount) || 0
  const shipping = Number(order.shipping_fee) || 0
  // Inclusive 18% GST portion on product subtotal
  const productSubtotal = Math.max(0, total - shipping)
  const tax = Math.round((productSubtotal - productSubtotal / 1.18) * 100) / 100

  pushEcommerceEvent('purchase', {
    transaction_id: order.order_number,
    currency: 'INR',
    value: total,
    tax,
    shipping,
    items: items.map((it, idx) => toGaItem(it, it.quantity || 1, idx)),
  })

  try {
    localStorage.setItem(dedupKey, '1')
  } catch {}
}
