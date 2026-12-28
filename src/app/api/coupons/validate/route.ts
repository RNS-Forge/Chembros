import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getPlatformSettingsServer } from '@/lib/settings-service'
import { evaluateCoupon, type CouponLineItem } from '@/lib/coupon-engine'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const rawCode = String(body.code || body.coupon_code || '').trim()
    const items = Array.isArray(body.items) ? body.items : []

    if (!rawCode) {
      return NextResponse.json({ valid: false, message: 'Please enter a coupon code.' }, { status: 400 })
    }

    if (items.length === 0) {
      return NextResponse.json(
        { valid: false, message: 'Add products to your bag before applying a coupon.' },
        { status: 400 }
      )
    }

    const productIds = Array.from(
      new Set(
        items
          .map((item: any) => Number(item.product_id ?? item.id))
          .filter((id: number) => Number.isInteger(id) && id > 0)
      )
    )

    if (productIds.length === 0) {
      return NextResponse.json(
        { valid: false, message: 'Valid product items are required to verify this coupon.' },
        { status: 400 }
      )
    }

    const [settings, productsRes] = await Promise.all([
      getPlatformSettingsServer(),
      supabaseAdmin
        .from('products')
        .select('id, slug, name, price, volume_ml')
        .in('id', productIds),
    ])

    if (productsRes.error || !productsRes.data) {
      return NextResponse.json(
        { valid: false, message: 'Unable to verify product pricing right now. Please try again.' },
        { status: 500 }
      )
    }

    const productMap = new Map<number, any>(productsRes.data.map((p: any) => [Number(p.id), p]))

    const authoritativeItems: CouponLineItem[] = []
    for (const item of items) {
      const pid = Number(item.product_id ?? item.id)
      const dbProd = productMap.get(pid)
      if (!dbProd) continue
      const quantity = Math.min(99, Math.max(1, Math.floor(Number(item.quantity) || 1)))
      authoritativeItems.push({
        product_id: dbProd.id,
        slug: dbProd.slug,
        name: dbProd.name,
        price: Number(dbProd.price) || 0,
        quantity,
        volume_ml: Number(dbProd.volume_ml) || 50,
      })
    }

    const result = evaluateCoupon(rawCode, authoritativeItems, settings)
    return NextResponse.json(result, { status: 200 })
  } catch (err: any) {
    console.error('Coupon validate API error:', err)
    return NextResponse.json(
      { valid: false, message: err?.message || 'Unable to validate coupon.' },
      { status: 500 }
    )
  }
}
