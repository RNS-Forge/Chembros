import type { CartItem, Product } from '@/types'

declare global {
  interface Window {
    dataLayer?: Array<Record<string, any>>
    fbq?: (...args: any[]) => void
    __metaPageViewId?: string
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

function createMetaEventId(prefix = 'evt'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

function getBrowserMetaCookies(): { fbp?: string; fbc?: string } {
  if (typeof document === 'undefined') return {}
  try {
    const cookieStr = document.cookie || ''
    const fbpMatch = cookieStr.match(/(?:^|;\s*)_fbp=([^;]+)/)
    const fbcMatch = cookieStr.match(/(?:^|;\s*)_fbc=([^;]+)/)
    let fbc = fbcMatch ? decodeURIComponent(fbcMatch[1]) : undefined
    if (!fbc && typeof window !== 'undefined') {
      const fbclid = new URLSearchParams(window.location.search).get('fbclid')
      if (fbclid) {
        fbc = `fb.1.${Date.now()}.${fbclid}`
      }
    }
    return {
      fbp: fbpMatch ? decodeURIComponent(fbpMatch[1]) : undefined,
      fbc,
    }
  } catch {
    return {}
  }
}

function sendCapiFromBrowser(
  eventName: 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'AddPaymentInfo' | 'Purchase',
  eventId: string,
  customData?: Record<string, any>,
  userContact?: { email?: string; phone?: string }
) {
  if (typeof window === 'undefined') return
  try {
    const token = localStorage.getItem('chembros_token') || ''
    const cookies = getBrowserMetaCookies()
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = `Bearer ${token}`

    fetch('/api/meta/events', {
      method: 'POST',
      headers,
      keepalive: true,
      body: JSON.stringify({
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        user_data: {
          email: userContact?.email || undefined,
          phone: userContact?.phone || undefined,
          fbp: cookies.fbp,
          fbc: cookies.fbc,
        },
        custom_data: customData,
      }),
    }).catch(() => {})
  } catch {}
}

function trackFbq(eventName: string, params: Record<string, any> | undefined, eventId: string) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  try {
    window.fbq('track', eventName, params || {}, { eventID: eventId })
  } catch {}
}

function toGaItem(
  product: Partial<Product> & { product_id?: number | string; product_slug?: string; name: string; price: number; volume_ml?: number },
  quantity = 1,
  index?: number
): Ga4Item & { index?: number } {
  const rawSlug = product.slug || product.product_slug
  const canonicalSlug = rawSlug === 'molecule-k' ? 'molecule-r' : rawSlug
  const item: Ga4Item & { index?: number } = {
    item_id: String(canonicalSlug || product.product_id || product.id || product.name),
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

export function trackPageView(initialPixelEventId?: string) {
  if (typeof window === 'undefined') return
  if (initialPixelEventId) {
    // Browser Pixel already fired in layout.tsx with this exact eventID — send matching CAPI only
    sendCapiFromBrowser('PageView', initialPixelEventId)
    return
  }
  const eventId = createMetaEventId('pv')
  trackFbq('PageView', undefined, eventId)
  sendCapiFromBrowser('PageView', eventId)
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
  const item = toGaItem(product, 1)
  pushEcommerceEvent('view_item', {
    currency: 'INR',
    value: item.price,
    items: [item],
  })

  const eventId = createMetaEventId('vc')
  const metaData = {
    content_ids: [item.item_id],
    content_name: item.item_name,
    content_type: 'product',
    currency: 'INR',
    value: item.price,
  }
  trackFbq('ViewContent', metaData, eventId)
  sendCapiFromBrowser('ViewContent', eventId, metaData)
}

export function trackAddToCart(product: Product, quantity = 1) {
  if (!product) return
  const qty = Math.max(1, Number(quantity) || 1)
  const item = toGaItem(product, qty)
  const value = item.price * qty
  pushEcommerceEvent('add_to_cart', {
    currency: 'INR',
    value,
    items: [item],
  })

  const eventId = createMetaEventId('atc')
  const metaData = {
    content_ids: [item.item_id],
    content_name: item.item_name,
    content_type: 'product',
    currency: 'INR',
    value,
    num_items: qty,
  }
  trackFbq('AddToCart', metaData, eventId)
  sendCapiFromBrowser('AddToCart', eventId, metaData)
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
  const gaItems = items.map((it, idx) => toGaItem(it.product, it.quantity, idx))
  const totalValue = Number(value) || 0
  pushEcommerceEvent('begin_checkout', {
    currency: 'INR',
    value: totalValue,
    items: gaItems,
  })

  const eventId = createMetaEventId('ic')
  const metaData = {
    content_ids: gaItems.map((i) => i.item_id),
    content_type: 'product',
    currency: 'INR',
    value: totalValue,
    num_items: gaItems.reduce((sum, i) => sum + i.quantity, 0),
  }
  trackFbq('InitiateCheckout', metaData, eventId)
  sendCapiFromBrowser('InitiateCheckout', eventId, metaData)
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

export function trackAddPaymentInfo(
  items: CartItem[],
  value: number,
  userContact?: { email?: string; phone?: string }
) {
  if (!Array.isArray(items) || items.length === 0) return
  const gaItems = items.map((it, idx) => toGaItem(it.product, it.quantity, idx))
  const totalValue = Number(value) || 0

  pushEcommerceEvent('add_payment_info', {
    currency: 'INR',
    value: totalValue,
    payment_type: 'Cashfree PG',
    items: gaItems,
  })

  const eventId = createMetaEventId('api')
  const metaData = {
    content_ids: gaItems.map((i) => i.item_id),
    content_type: 'product',
    currency: 'INR',
    value: totalValue,
    num_items: gaItems.reduce((sum, i) => sum + i.quantity, 0),
  }
  trackFbq('AddPaymentInfo', metaData, eventId)
  sendCapiFromBrowser('AddPaymentInfo', eventId, metaData, userContact)
}

export function trackPurchase(order: {
  order_number: string
  total_amount: number
  shipping_fee?: number
  customer_email?: string
  customer_phone?: string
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
  const gaItems = items.map((it, idx) => toGaItem(it, it.quantity || 1, idx))

  pushEcommerceEvent('purchase', {
    transaction_id: order.order_number,
    currency: 'INR',
    value: total,
    tax,
    shipping,
    items: gaItems,
  })

  // Shared deterministic event_id matches server-side order-service.ts CAPI Purchase event
  const eventId = `purchase_${order.order_number}`
  const metaData = {
    content_ids: gaItems.map((i) => i.item_id),
    content_type: 'product',
    currency: 'INR',
    value: total,
    order_id: order.order_number,
    num_items: gaItems.reduce((sum, i) => sum + i.quantity, 0),
  }
  trackFbq('Purchase', metaData, eventId)
  sendCapiFromBrowser('Purchase', eventId, metaData, {
    email: order.customer_email,
    phone: order.customer_phone,
  })

  try {
    localStorage.setItem(dedupKey, '1')
  } catch {}
}
