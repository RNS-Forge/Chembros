import { NextResponse } from 'next/server'
import { recordAuditLog } from '@/lib/audit-log-service'
import { sendContactInquiryEmail } from '@/lib/email-service'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const website = String(body?.website || '').trim()
    if (website) {
      // Honeypot triggered — pretend success silently without sending mail
      return NextResponse.json({
        status: 'success',
        message: 'Thank you for reaching out. Our studio team will respond shortly.',
      })
    }

    const name = String(body?.name || '').trim()
    const email = String(body?.email || '').trim().toLowerCase()
    const phone = String(body?.phone || '').trim()
    const topic = String(body?.topic || 'General Inquiry').trim()
    const orderNumber = String(body?.orderNumber || body?.order_number || '').trim()
    const message = String(body?.message || '').trim()

    if (!name || name.length < 2) {
      return NextResponse.json({ detail: 'Please enter your full name (at least 2 characters).' }, { status: 400 })
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ detail: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!message || message.length < 10) {
      return NextResponse.json(
        { detail: 'Please enter a message of at least 10 characters so our team can assist you.' },
        { status: 400 }
      )
    }

    await recordAuditLog({
      action: 'CONTACT_INQUIRY',
      category: 'USER',
      details: `Contact inquiry [${topic}] from ${name} (${email}${phone ? `, ${phone}` : ''})${orderNumber ? ` · Order: ${orderNumber}` : ''} — "${message.slice(0, 180)}"`,
      user_email: email,
      status: 'INFO',
    })

    const { studioDelivered } = await sendContactInquiryEmail({
      name,
      email,
      phone,
      topic,
      orderNumber,
      message,
    })

    if (!studioDelivered) {
      return NextResponse.json(
        {
          detail:
            'We recorded your inquiry, but our mail relay could not deliver right now. Please write directly to connect@thechemicalbrothers.in.',
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      status: 'success',
      message: 'Your message has been delivered to connect@thechemicalbrothers.in. We will reply within 24 working hours.',
    })
  } catch (err: any) {
    console.error('Contact API error:', err)
    return NextResponse.json(
      { detail: 'Unable to send your message right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
