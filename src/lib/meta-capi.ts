import crypto from 'crypto'
import { serverConfig } from './server-config'

export type MetaStandardEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'AddPaymentInfo'
  | 'Purchase'

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex')
}

export function hashMetaEmail(email?: string | null): string | undefined {
  if (!email) return undefined
  const normalized = email.trim().toLowerCase()
  if (!normalized) return undefined
  return sha256Hex(normalized)
}

export function hashMetaPhone(phone?: string | null): string | undefined {
  if (!phone) return undefined
  let digits = phone.replace(/\D/g, '')
  if (!digits) return undefined
  // Normalize 10-digit Indian mobile numbers to E.164 digits (91XXXXXXXXXX)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1)
  }
  if (digits.length === 10) {
    digits = `91${digits}`
  }
  return sha256Hex(digits)
}

export function extractMetaCookiesAndClientInfo(req: Request): {
  clientIp?: string
  userAgent?: string
  fbp?: string
  fbc?: string
} {
  const forwarded = req.headers.get('x-forwarded-for') || ''
  const clientIp =
    forwarded.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    undefined

  const userAgent = req.headers.get('user-agent') || undefined

  const cookieHeader = req.headers.get('cookie') || ''
  const fbpMatch = cookieHeader.match(/(?:^|;\s*)_fbp=([^;]+)/)
  const fbcMatch = cookieHeader.match(/(?:^|;\s*)_fbc=([^;]+)/)

  return {
    clientIp,
    userAgent,
    fbp: fbpMatch ? decodeURIComponent(fbpMatch[1]) : undefined,
    fbc: fbcMatch ? decodeURIComponent(fbcMatch[1]) : undefined,
  }
}

export interface SendMetaCapiParams {
  eventName: MetaStandardEventName
  eventId: string
  eventSourceUrl?: string
  email?: string | null
  phone?: string | null
  clientIp?: string
  userAgent?: string
  fbp?: string
  fbc?: string
  customData?: Record<string, any>
}

export async function sendMetaCapiEvent(params: SendMetaCapiParams): Promise<{ sent: boolean; skipped?: boolean }> {
  const accessToken = (process.env.META_CAPI_TOKEN || serverConfig.META_CAPI_TOKEN || '').trim()
  const pixelId = (process.env.META_PIXEL_ID || serverConfig.META_PIXEL_ID || '1411678400862572').trim()

  if (!accessToken || !pixelId || !params.eventId) {
    return { sent: false, skipped: true }
  }

  const userData: Record<string, any> = {}
  const em = hashMetaEmail(params.email)
  const ph = hashMetaPhone(params.phone)
  if (em) userData.em = [em]
  if (ph) userData.ph = [ph]
  if (params.clientIp) userData.client_ip_address = params.clientIp
  if (params.userAgent) userData.client_user_agent = params.userAgent
  if (params.fbp) userData.fbp = params.fbp
  if (params.fbc) userData.fbc = params.fbc

  const payload: Record<string, any> = {
    data: [
      {
        event_name: params.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: params.eventId,
        action_source: 'website',
        event_source_url: params.eventSourceUrl || serverConfig.FRONTEND_URL,
        user_data: userData,
        ...(params.customData && Object.keys(params.customData).length > 0
          ? { custom_data: params.customData }
          : {}),
      },
    ],
  }

  const testEventCode = (process.env.META_TEST_EVENT_CODE || '').trim()
  if (testEventCode) {
    payload.test_event_code = testEventCode
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      console.warn(`Meta CAPI ${params.eventName} failed (${res.status}):`, errText)
      return { sent: false }
    }
    return { sent: true }
  } catch (err) {
    console.warn(`Meta CAPI ${params.eventName} request error:`, err)
    return { sent: false }
  }
}
