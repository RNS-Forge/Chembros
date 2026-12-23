import { NextResponse } from 'next/server'
import { getPlatformSettingsServer } from '@/lib/settings-service'

export async function GET() {
  try {
    const settings = await getPlatformSettingsServer()
    // Never leak private (is_public: false) or paused coupon codes to the public storefront
    const publicCoupons = Array.isArray(settings.coupons)
      ? settings.coupons.filter((c) => c && c.active !== false && c.is_public !== false)
      : []

    return NextResponse.json(
      {
        ...settings,
        coupons: publicCoupons,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    )
  } catch (err: any) {
    return NextResponse.json({ detail: err.message || 'Error fetching settings' }, { status: 500 })
  }
}
