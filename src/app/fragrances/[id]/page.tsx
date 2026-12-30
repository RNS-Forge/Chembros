import type { Metadata } from 'next'
import { Suspense } from 'react'
import ProductDetail from '@/views/ProductDetail'
import { DEFAULT_OG_IMAGE, SITE_URL, fetchProductForSeo } from '@/lib/seo'
import { stripRichTextHtml } from '@/lib/rich-text'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await fetchProductForSeo(id)

  if (!product) {
    return {
      title: 'Fragrance Details',
      description:
        'Explore CHEM BROS Molecule Series Extraits de Parfum crafted at 25% fragrance oil concentration in Madurai, India.',
      alternates: {
        canonical: `/fragrances/${encodeURIComponent(id)}`,
      },
    }
  }

  const title = `${product.name} — ${product.concentration || 'Extrait de Parfum'}`
  const notes = [product.top_notes, product.heart_notes, product.base_notes].filter(Boolean).join(' · ')
  const plainDescription = stripRichTextHtml(product.description)
  const desc =
    plainDescription.slice(0, 155) ||
    `${product.name} (${product.volume_ml || 50}ml) by CHEM BROS. ${product.subtitle || '25% fragrance oil concentration Extrait de Parfum crafted in Madurai, India.'}${notes ? ` Notes: ${notes}.` : ''}`
  const canonicalUrl = `/fragrances/${encodeURIComponent(product.slug)}`

  return {
    title,
    description: desc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | CHEM BROS`,
      description: desc,
      url: `${SITE_URL}${canonicalUrl}`,
      type: 'website',
      images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | CHEM BROS`,
      description: desc,
      images: [DEFAULT_OG_IMAGE],
    },
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await fetchProductForSeo(id)

  const productJsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: stripRichTextHtml(product.description) || product.subtitle || 'Extrait de Parfum by CHEM BROS',
        brand: {
          '@type': 'Brand',
          name: 'CHEM BROS',
        },
        url: `${SITE_URL}/fragrances/${encodeURIComponent(product.slug)}`,
        offers: product.price
          ? {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: Number(product.price),
              availability: 'https://schema.org/InStock',
              url: `${SITE_URL}/fragrances/${encodeURIComponent(product.slug)}`,
            }
          : undefined,
      }
    : null

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <ProductDetail />
      </Suspense>
    </>
  )
}
