import { NextResponse } from 'next/server'
import { getUserFromAuthHeader } from '@/lib/auth-service'
import {
  extractMetaCookiesAndClientInfo,
  sendMetaCapiEvent,
  type MetaStandardEventName,
} from '@/lib/meta-capi'

const ALLOWED_EVENTS = new Set<MetaStandardEventName>([
  'PageView',
  'ViewContent',
  'AddToCart',
  'InitiateCheckout',
  'AddPaymentInfo',
  'Purchase',
])

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const eventName = body?.event_name as MetaStandardEventName
    const eventId = typeof body?.event_id === 'string' ? body.event_id.trim() : ''

    if (!ALLOWED_EVENTS.has(eventName) || !eventId) {
      return NextResponse.json({ detail: 'Valid event_name and event_id are required.' }, { status: 400 })
    }

    const reqInfo = extractMetaCookiesAndClientInfo(req)
    const authUser = await getUserFromAuthHeader(req)

    const email = (body?.user_data?.email || authUser?.email || '').trim() || undefined
    const phone = (body?.user_data?.phone || authUser?.phone || '').trim() || undefined
    const fbp = body?.user_data?.fbp || reqInfo.fbp
    const fbc = body?.user_data?.fbc || reqInfo.fbc

    const customData: Record<string, any> | undefined =
      body?.custom_data && typeof body.custom_data === 'object' ? { ...body.custom_data } : undefined

    if (eventName === 'Purchase' && customData) {
      customData.currency = customData.currency || 'INR'
      customData.value = Number(customData.value) || 0
    }

    const result = await sendMetaCapiEvent({
      eventName,
      eventId,
      eventSourceUrl: typeof body?.event_source_url === 'string' ? body.event_source_url : undefined,
      email,
      phone,
      clientIp: reqInfo.clientIp,
      userAgent: reqInfo.userAgent,
      fbp,
      fbc,
      customData,
    })

    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    console.warn('Error in /api/meta/events:', err)
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
