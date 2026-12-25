import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getUserFromAuthHeader } from '@/lib/auth-service'
import { recordAuditLog } from '@/lib/audit-log-service'

async function isAuthorizedAdmin(req: Request): Promise<boolean> {
  const user = await getUserFromAuthHeader(req)
  return user?.role === 'admin'
}

export async function GET(req: Request) {
  try {
    if (!(await isAuthorizedAdmin(req))) {
      return NextResponse.json({ detail: 'Unauthorized. Admin privileges required.' }, { status: 403 })
    }

    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true })

    if (error) {
      console.error('Fetch products error:', error)
      return NextResponse.json({ detail: error.message }, { status: 500 })
    }

    const list = (data || []).sort((a: any, b: any) => {
      const orderA = a.sort_order != null && a.sort_order > 0 ? a.sort_order : 999999
      const orderB = b.sort_order != null && b.sort_order > 0 ? b.sort_order : 999999
      if (orderA !== orderB) return orderA - orderB
      return Number(a.id) - Number(b.id)
    })

    return NextResponse.json(list)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error'
    return NextResponse.json({ detail: message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAuthorizedAdmin(req))) {
      return NextResponse.json({ detail: 'Unauthorized. Admin privileges required.' }, { status: 403 })
    }

    const body = await req.json()
    const name = (body.name || '').trim()
    if (!name) {
      return NextResponse.json({ detail: 'Product name is required' }, { status: 400 })
    }

    const slug = body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

    const insertPayload: Record<string, any> = {
      name,
      slug,
      subtitle: body.subtitle || '',
      price: Number(body.price) || 0,
      original_price: Number(body.original_price) || Number(body.price) || 0,
      delivery_fee: Number(body.delivery_fee) || 0,
      stock: body.stock !== undefined ? Number(body.stock) : 50,
      category: body.category || 'Extrait de Parfum',
      fragrance_family: body.fragrance_family || 'Woody',
      concentration: body.concentration || 'Extrait de Parfum',
      volume_ml: Number(body.volume_ml) || 50,
      is_archive: Boolean(body.is_archive),
      top_notes: body.top_notes || '',
      heart_notes: body.heart_notes || '',
      base_notes: body.base_notes || '',
      description: body.description || '',
      rating: body.rating ? Number(body.rating) : 0,
      reviews_count: body.reviews_count ? Number(body.reviews_count) : 0,
      is_trending: Boolean(body.is_trending),
      is_featured: Boolean(body.is_featured),
      sales_count: body.sales_count ? Number(body.sales_count) : 0,
      sort_order: body.sort_order !== undefined && body.sort_order !== null ? Number(body.sort_order) : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    if (body.image_base64) {
      insertPayload.image_base64 = body.image_base64
    }

    let { data, error } = await supabaseAdmin
      .from('products')
      .insert(insertPayload)
      .select()
      .single()

    // If sort_order column does not exist in Supabase schema cache, retry without sort_order
    if (error && error.message?.includes('sort_order')) {
      const { sort_order: _omit, ...payloadWithoutSort } = insertPayload
      const retry = await supabaseAdmin
        .from('products')
        .insert(payloadWithoutSort)
        .select()
        .single()
      data = retry.data
      error = retry.error
    }

    if (error) {
      if ((error as any).code === '23505' || String(error.message || '').includes('products_slug_key')) {
        return NextResponse.json(
          { detail: `Another product already uses the URL slug "${insertPayload.slug || ''}". Please choose a unique slug.` },
          { status: 409 }
        )
      }
      console.error('Create product error:', error)
      return NextResponse.json({ detail: error.message }, { status: 500 })
    }

    const adminUser = await getUserFromAuthHeader(req)
    await recordAuditLog({
      action: 'PRODUCT_CREATED',
      category: 'CATALOG',
      details: `Created product "${data?.name}" (₹${data?.price}, stock=${data?.stock}).`,
      user_email: adminUser?.email,
      status: 'SUCCESS',
    })

    return NextResponse.json(data, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error'
    return NextResponse.json({ detail: message }, { status: 500 })
  }
}

