import type { Metadata } from 'next'
import { Suspense } from 'react'
import ProductDetail from '@/views/ProductDetail'
import { fetchProductForSeo } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await fetchProductForSeo(id)
  const slug = product?.slug || id

  return {
    title: product ? `${product.name} — ${product.concentration || 'Extrait de Parfum'}` : 'Fragrance Details',
    description:
      product?.description?.slice(0, 155) ||
      'Explore CHEM BROS Molecule Series Extraits de Parfum crafted in Madurai, India.',
    alternates: {
      canonical: `/fragrances/${encodeURIComponent(slug)}`,
    },
  }
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProductDetail />
    </Suspense>
  )
}
