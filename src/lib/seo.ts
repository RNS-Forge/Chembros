import type { Metadata } from 'next'
import { supabaseAdmin } from './supabase-admin'

const rawFrontend = (process.env.NEXT_PUBLIC_SITE_URL || process.env.FRONTEND_URL || '').trim()
export const SITE_URL =
  rawFrontend && !rawFrontend.includes('localhost')
    ? rawFrontend.replace(/\/+$/, '')
    : 'https://www.thechemicalbrothers.in'

export const DEFAULT_OG_IMAGE = '/assets/bg/ogbg.png'

export const NOINDEX_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
}

const KNOWN_PRODUCT_SLUGS = [
  'molecule-j',
  'molecule-t',
  'molecule-r',
  'molecule-x',
  'the-discovery-archive',
]

export function toSlug(text?: string | null): string {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export interface SeoProductRecord {
  id: number | string
  slug: string
  name: string
  subtitle?: string
  description?: string
  concentration?: string
  volume_ml?: number
  price?: number
  top_notes?: string
  heart_notes?: string
  base_notes?: string
  updated_at?: string
}

export async function fetchProductForSeo(idOrSlug: string): Promise<SeoProductRecord | null> {
  try {
    const clean = decodeURIComponent(idOrSlug || '').trim()
    if (!clean) return null

    const numericId = Number(clean)
    let query = supabaseAdmin
      .from('products')
      .select('id, slug, name, subtitle, description, concentration, volume_ml, price, top_notes, heart_notes, base_notes, updated_at')

    if (!isNaN(numericId) && numericId > 0 && String(numericId) === clean) {
      query = query.eq('id', numericId)
    } else {
      const namePattern = clean.replace(/-/g, ' ')
      query = query.or(`slug.eq.${clean},name.ilike.%${namePattern}%`)
    }

    const { data, error } = await query.limit(1).maybeSingle()
    if (error || !data) return null

    return {
      ...data,
      slug: data.slug || toSlug(data.name) || String(data.id),
    }
  } catch {
    return null
  }
}

export async function fetchSitemapProducts(): Promise<Array<{ slug: string; lastModified: Date }>> {
  const map = new Map<string, Date>()
  const fallbackDate = new Date()

  for (const slug of KNOWN_PRODUCT_SLUGS) {
    map.set(slug, fallbackDate)
  }

  try {
    const { data } = await supabaseAdmin
      .from('products')
      .select('id, slug, name, category, updated_at, created_at')
      .order('id', { ascending: true })

    if (Array.isArray(data)) {
      for (const row of data) {
        const slug = row.slug || toSlug(row.name) || String(row.id)
        const cat = String((row as any).category || '').toLowerCase()
        if (!slug || slug === 'test' || cat === 'edition option' || cat === 'bundle option') continue
        const mod = row.updated_at || row.created_at
        map.set(slug, mod ? new Date(mod) : fallbackDate)
      }
    }
  } catch {
    // Fallback to KNOWN_PRODUCT_SLUGS if DB unreachable at build time
  }

  return Array.from(map.entries()).map(([slug, lastModified]) => ({ slug, lastModified }))
}
