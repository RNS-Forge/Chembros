'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Package,
  Send,
} from 'lucide-react'
import NavBar from '../components/NavBar'
import Footer from '../components/Footer'
import { useAuth } from '../context/AuthContext'

const INQUIRY_TOPICS = [
  'Order Support & Tracking',
  'Product Information',
  'Damaged or Wrong Item',
  'Bulk & Corporate Gifting',
  'General Inquiry',
] as const

interface FieldErrors {
  name?: string
  email?: string
  message?: string
}

export default function ContactPage() {
  const { user } = useAuth()

  const headingId = useId()
  const nameId = useId()
  const emailId = useId()
  const phoneId = useId()
  const topicId = useId()
  const orderId = useId()
  const messageId = useId()

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0])
  const [orderNumber, setOrderNumber] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('') // honeypot

  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; message?: boolean }>({})
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitState, setSubmitState] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Prefill from signed-in profile when empty
  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '')
      setEmail((prev) => prev || user.email || '')
      setPhone((prev) => prev || user.phone || '')
    }
  }, [user])

  const validateSingle = (field: keyof FieldErrors, value: string): string | undefined => {
    const trimmed = value.trim()
    if (field === 'name') {
      if (trimmed.length < 2) return 'Please enter your full name (at least 2 characters).'
    }
    if (field === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Please enter a valid email address.'
    }
    if (field === 'message') {
      if (trimmed.length < 10) return 'Please enter at least 10 characters.'
    }
    return undefined
  }

  const handleBlur = (field: keyof FieldErrors, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const err = validateSingle(field, value)
    setFieldErrors((prev) => ({ ...prev, [field]: err }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitState(null)

    const errors: FieldErrors = {
      name: validateSingle('name', name),
      email: validateSingle('email', email),
      message: validateSingle('message', message),
    }

    setFieldErrors(errors)
    setTouched({ name: true, email: true, message: true })

    if (errors.name) {
      nameRef.current?.focus()
      return
    }
    if (errors.email) {
      emailRef.current?.focus()
      return
    }
    if (errors.message) {
      messageRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic,
          orderNumber: orderNumber.trim(),
          message: message.trim(),
          website,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSubmitState({
          type: 'error',
          text: data.detail || 'Could not send your message. Please try again.',
        })
      } else {
        setSubmitState({
          type: 'success',
          text:
            data.message ||
            'Thanks for reaching out. Your message has been sent and we will reply within 24 working hours.',
        })
        if (typeof document !== 'undefined') {
          document.title = 'Message Sent | Contact Us | CHEM BROS'
        }
        setOrderNumber('')
        setMessage('')
        setFieldErrors({})
        setTouched({})
      }
    } catch {
      setSubmitState({
        type: 'error',
        text: 'Network error while sending your message. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-white text-black flex flex-col justify-between overflow-x-clip">
      <NavBar />

      <main className="w-full flex-1 pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="w-full max-w-[1583px] mx-auto space-y-10 sm:space-y-14">
          {/* Header */}
          <header className="max-w-3xl space-y-3">
            <span className="inline-block text-[0.72rem] font-mono uppercase tracking-[0.26em] text-black/50 font-semibold">
              CUSTOMER SUPPORT
            </span>
            <h1
              id={headingId}
              className="font-['Montserrat',sans-serif] font-semibold uppercase tracking-tight text-black [text-wrap:balance]"
              style={{
                fontSize: 'clamp(1.85rem, 1.3rem + 2vw, 3rem)',
                lineHeight: 1.08,
              }}
            >
              Contact Us
            </h1>
            <p className="text-[0.98rem] sm:text-[1.05rem] leading-[1.65] text-neutral-600 max-w-[58ch] [text-wrap:pretty]">
              Need help with an order, product question, or return? Fill out the form below or email us at{' '}
              <span className="font-medium text-black">connect@thechemicalbrothers.in</span>.
            </p>
          </header>

          {/* 12-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
            {/* Left Info Column */}
            <aside className="lg:col-span-5 space-y-5">
              <div className="bg-[#FAF9F6] border border-black/[0.08] rounded-[26px] p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="font-['Montserrat',sans-serif] text-sm font-semibold uppercase tracking-[0.16em] text-black">
                    Get in Touch
                  </h2>
                  <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                    Our customer support team replies within 24 working hours.
                  </p>
                </div>

                <div className="space-y-5 pt-3 border-t border-black/5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-[0.7rem] font-mono uppercase tracking-wider text-black/45">
                        Email
                      </span>
                      <a
                        href="mailto:connect@thechemicalbrothers.in"
                        className="font-medium text-black hover:opacity-70 underline-offset-4 hover:underline break-all"
                      >
                        connect@thechemicalbrothers.in
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-[0.7rem] font-mono uppercase tracking-wider text-black/45">
                        Address
                      </span>
                      <address className="not-italic text-sm text-neutral-700 mt-0.5 leading-relaxed">
                        12th floor, B12H, AVM ASTA, ARCOT ROAD, VADAPALANI, 
                        <br />
                        AV MEIYAPPAN SALAI, CHENNAI 600026 TAMILNADU INDIA
                      </address>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="block text-[0.7rem] font-mono uppercase tracking-wider text-black/45">
                        Support Hours
                      </span>
                      <p className="font-medium text-black">
                        Monday – Saturday · 09:00 AM – 08:00 PM IST
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div className="bg-[#FAF9F6] border border-black/[0.08] rounded-[26px] p-6 sm:p-7 shadow-xs space-y-3">
                <h2 className="font-['Montserrat',sans-serif] text-xs font-semibold uppercase tracking-[0.16em] text-black">
                  Quick Links
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <Link
                    to="/track-order"
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-neutral-50 border border-black/[0.08] transition-colors text-sm font-medium text-black"
                  >
                    <span className="flex items-center gap-2.5">
                      <Package className="w-4 h-4 text-black/75" aria-hidden="true" />
                      <span>Track Your Order</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-500" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/faqs"
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-neutral-50 border border-black/[0.08] transition-colors text-sm font-medium text-black"
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle className="w-4 h-4 text-black/75" aria-hidden="true" />
                      <span>FAQs</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-500" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Right Inquiry Form Column */}
            <section className="lg:col-span-7 bg-[#FAF9F6] border border-black/[0.08] rounded-[26px] p-6 sm:p-8 md:p-10 shadow-xs">
              <form
                action="/api/contact"
                method="POST"
                aria-labelledby={headingId}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6"
              >
                {/* Invisible anti-bot honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website-trap">Website</label>
                  <input
                    id="contact-website-trap"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={nameId}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id={nameId}
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      enterKeyHint="next"
                      value={name}
                      aria-invalid={Boolean(touched.name && fieldErrors.name)}
                      aria-describedby={touched.name && fieldErrors.name ? `${nameId}-err` : undefined}
                      onBlur={(e) => handleBlur('name', e.target.value)}
                      onChange={(e) => {
                        setName(e.target.value)
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            name: validateSingle('name', e.target.value),
                          }))
                        }
                      }}
                      placeholder="Your full name"
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border text-black text-base transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                        touched.name && fieldErrors.name
                          ? 'border-rose-600'
                          : 'border-neutral-400 focus:border-black'
                      }`}
                    />
                    {touched.name && fieldErrors.name && (
                      <p id={`${nameId}-err`} className="text-xs text-rose-700 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{fieldErrors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={emailId}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                    >
                      Email Address <span aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={emailRef}
                      id={emailId}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      aria-invalid={Boolean(touched.email && fieldErrors.email)}
                      aria-describedby={touched.email && fieldErrors.email ? `${emailId}-err` : undefined}
                      onBlur={(e) => handleBlur('email', e.target.value)}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: validateSingle('email', e.target.value),
                          }))
                        }
                      }}
                      placeholder="you@example.com"
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border text-black text-base transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                        touched.email && fieldErrors.email
                          ? 'border-rose-600'
                          : 'border-neutral-400 focus:border-black'
                      }`}
                    />
                    {touched.email && fieldErrors.email && (
                      <p id={`${emailId}-err`} className="text-xs text-rose-700 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{fieldErrors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Phone (Optional) */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={phoneId}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                    >
                      Phone Number (Optional)
                    </label>
                    <input
                      id={phoneId}
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-neutral-400 text-black text-base focus:border-black focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    />
                  </div>

                  {/* Topic Select */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={topicId}
                      className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                    >
                      Subject
                    </label>
                    <select
                      id={topicId}
                      name="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-neutral-400 text-black text-base focus:border-black focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      {INQUIRY_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Order Number (Optional) */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={orderId}
                    className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                  >
                    Order Number (Optional)
                  </label>
                  <input
                    id={orderId}
                    name="orderNumber"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. CB-20261124-7557"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white border border-neutral-400 text-black text-base font-mono focus:border-black focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={messageId}
                    className="text-xs font-semibold uppercase tracking-wider text-neutral-800"
                  >
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    ref={messageRef}
                    id={messageId}
                    name="message"
                    rows={5}
                    required
                    value={message}
                    aria-invalid={Boolean(touched.message && fieldErrors.message)}
                    aria-describedby={touched.message && fieldErrors.message ? `${messageId}-err` : undefined}
                    onBlur={(e) => handleBlur('message', e.target.value)}
                    onChange={(e) => {
                      setMessage(e.target.value)
                      if (fieldErrors.message) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          message: validateSingle('message', e.target.value),
                        }))
                      }
                    }}
                    placeholder="How can we help you?"
                    className={`w-full px-4 py-3 rounded-xl bg-white border text-black text-base leading-relaxed resize-y focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                      touched.message && fieldErrors.message
                        ? 'border-rose-600'
                        : 'border-neutral-400 focus:border-black'
                    }`}
                  />
                  {touched.message && fieldErrors.message && (
                    <p id={`${messageId}-err`} className="text-xs text-rose-700 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{fieldErrors.message}</span>
                    </p>
                  )}
                </div>

                {/* Status Banner */}
                {submitState && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-2xl px-4 py-3.5 border flex items-start gap-2.5 text-sm leading-relaxed ${
                      submitState.type === 'success'
                        ? 'bg-emerald-50 border-emerald-700/40 text-emerald-950'
                        : 'bg-rose-50 border-rose-700/40 text-rose-950'
                    }`}
                  >
                    {submitState.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
                    )}
                    <span>{submitState.text}</span>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-black hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-['Montserrat',sans-serif] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4a2e70]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
