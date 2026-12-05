import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/fragrances', '/fragrances/', '/our-story', '/faqs', '/privacy-policy', '/track-order'],
        disallow: [
          '/api/',
          '/admin',
          '/checkout',
          '/dashboard',
          '/my-orders',
          '/profile',
          '/login',
          '/register',
          '/auth',
          '/order-confirmation',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
