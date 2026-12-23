'use client'

import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import Hero from './Hero'
import { useCart } from '../../context/CartContext'
import { getProductsApi } from '../../services/api'
import { trackViewItem } from '../../lib/analytics'
import type { Product } from '../../types'

const SCENT_NOTES = [
  { stage: '01 · TOP', notes: 'Blood Orange · Black Cherry · Pink Pepper' },
  { stage: '02 · HEART', notes: 'Crimson Rose · Dark Plum · Saffron' },
  { stage: '03 · BASE', notes: 'Smoked Vanilla · Amberwood · Patchouli' },
] as const

export default function FullPage() {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [biteMeProduct, setBiteMeProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isAdded, setIsAdded] = useState(false)
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'info'
    text: string
  } | null>(null)

  useEffect(() => {
    let active = true
    getProductsApi()
      .then((products) => {
        if (!active || !Array.isArray(products)) return
        const found = products.find(
          (p) =>
            p.slug?.toLowerCase() === 'bite-me' ||
            p.name?.toLowerCase().includes('bite me')
        )
        if (found) {
          setBiteMeProduct(found)
          trackViewItem(found)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  const handleBuyNow = () => {
    if (!biteMeProduct) {
      setActionNotice({
        type: 'info',
        text: "Limited Edition — BITE ME. pre-booking opens January 1st (500 numbered pieces).",
      })
      return
    }
    addToCart(biteMeProduct, quantity, false)
    navigate('/checkout')
  }

  const handleAddToCart = () => {
    if (!biteMeProduct) {
      setActionNotice({
        type: 'info',
        text: "Limited Edition — BITE ME. is not live in the storefront catalog yet. Pre-booking opens January 1st.",
      })
      return
    }
    addToCart(biteMeProduct, quantity, true)
    setIsAdded(true)
    setActionNotice({
      type: 'success',
      text: `${quantity} × ${biteMeProduct.name} added to your shopping bag.`,
    })
    setTimeout(() => setIsAdded(false), 2000)
  }

  const formattedPrice = biteMeProduct?.price
    ? `₹${biteMeProduct.price.toLocaleString('en-IN')}`
    : 'Limited Edition'

  return (
    <main className="w-full bg-white text-black font-['Inter',sans-serif] selection:bg-[#8A111D] selection:text-white flex flex-col items-center">
      {/* 1. Hero Section (untouched) */}
      <div className="w-full">
        <Hero />
      </div>

      {/* Main Content Container — full max-w-[1583px] aligned with NavBar */}
      <div className="w-full max-w-[1583px] mx-auto px-3 sm:px-4 lg:px-0 pt-6 sm:pt-10 pb-14 sm:pb-20 flex flex-col items-center gap-6 sm:gap-8 lg:gap-10">
        {/* =========================================================================
            2. CAMPAIGN POSTER BANNER (Mesh Gradient + Grain + Studio Rim Light)
            ========================================================================= */}
        <section className="w-full relative rounded-[28px] sm:rounded-[38px] lg:rounded-[48px] p-[1px] bg-gradient-to-br from-white/25 via-[#e63946]/30 to-white/5 shadow-[0_28px_70px_rgba(24,2,6,0.32)]">
          <div className="relative w-full rounded-[27px] sm:rounded-[37px] lg:rounded-[47px] overflow-hidden bg-[#0c0103] text-white min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] flex items-center">
            {/* Base Multi-Layer Mesh Gradient */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `
                  radial-gradient(65% 85% at 82% 45%, rgba(190, 18, 42, 0.55) 0%, rgba(110, 10, 26, 0.25) 45%, transparent 72%),
                  radial-gradient(50% 60% at 15% 85%, rgba(138, 17, 29, 0.35) 0%, transparent 65%),
                  radial-gradient(40% 45% at 52% 0%, rgba(255, 110, 125, 0.14) 0%, transparent 70%),
                  linear-gradient(125deg, #0b0103 0%, #1b0308 42%, #2a040b 75%, #0f0104 100%)
                `,
              }}
            />

            {/* Subtle Film Grain Texture (inline SVG — zero external files) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.16] mix-blend-overlay pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              }}
            />

            {/* Diagonal Glass Light Sweep */}
            <div
              aria-hidden="true"
              className="absolute -top-1/2 left-[28%] w-[38%] h-[200%] rotate-[24deg] bg-gradient-to-r from-transparent via-white/[0.04] to-transparent pointer-events-none"
            />

            {/* Oversized Ghosted Typography filling the center gap */}
            <div
              aria-hidden="true"
              className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none select-none overflow-hidden"
            >
              <span
                className="text-[13vw] xl:text-[190px] font-black font-['Montserrat',sans-serif] uppercase tracking-[-0.04em] leading-none whitespace-nowrap translate-y-2 text-transparent"
                style={{
                  WebkitTextStroke: '1px rgba(255, 255, 255, 0.06)',
                }}
              >
                BITE ME.
              </span>
            </div>

            {/* Content Grid */}
            <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 sm:px-10 lg:px-16 py-12 lg:py-10">
              {/* Left Copy */}
              <div className="lg:col-span-6 flex flex-col items-start gap-5">
                <div className="flex items-center gap-3 text-[11px] font-['Montserrat',sans-serif] uppercase tracking-[0.28em] text-[#f4a3ac] font-medium">
                  <span className="w-8 h-px bg-gradient-to-r from-[#e63946] to-transparent" />
                  <span>Limited Edition · 500 Pieces</span>
                </div>

                <h2 className="text-[clamp(2.25rem,4.4vw,4.25rem)] font-semibold font-['Montserrat',sans-serif] uppercase tracking-[-0.02em] leading-[0.98] bg-gradient-to-b from-white via-white to-white/65 bg-clip-text text-transparent">
                  Built To Leave
                  <br />
                  A Mark.
                </h2>

                <p className="text-sm sm:text-base font-['FONTSPRING_DEMO_-_Lufga_Medium','Poppins',sans-serif] text-white/70 max-w-md leading-relaxed">
                  A limited edition 25% Extrait de Parfum crafted in Madurai. Dark
                  cherry, crushed crimson rose, and smoked vanilla — 8 to 12 hours
                  on skin.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="group relative h-12 sm:h-14 px-9 rounded-full bg-white text-black hover:bg-[#ffe6e9] active:scale-[0.98] text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-[0_12px_32px_rgba(230,57,70,0.35)]"
                  >
                    <span>Buy Now — {formattedPrice}</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>

                  <a
                    href="#buy-biteme"
                    className="h-12 sm:h-14 px-7 rounded-full border border-white/20 bg-white/[0.04] backdrop-blur-md text-white/90 hover:bg-white/[0.1] hover:border-white/40 text-[11px] sm:text-xs font-mono uppercase tracking-[0.16em] transition-all flex items-center"
                  >
                    See Details
                  </a>
                </div>
              </div>

              {/* Right: Studio-Lit Bottle Showcase */}
              <div className="lg:col-span-6 flex items-center justify-center relative py-4">
                {/* Backlight Halo */}
                <div
                  aria-hidden="true"
                  className="absolute w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] lg:w-[380px] lg:h-[380px] rounded-full bg-gradient-to-tr from-[#a80f24]/60 via-[#ff3352]/25 to-transparent blur-[60px] pointer-events-none"
                />

                {/* Subtle Architectural Ring behind bottle */}
                <div
                  aria-hidden="true"
                  className="absolute w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] lg:w-[390px] lg:h-[390px] rounded-full border border-white/[0.08] pointer-events-none"
                />

                {/* Grounded Specular Reflection */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 sm:bottom-0 w-[180px] sm:w-[240px] h-7 rounded-full bg-black/75 blur-xl pointer-events-none"
                />

                <img
                  src="/assets/biteme/bottle_webp.webp"
                  alt="CHEM BROS BITE ME. faceted ruby heart bottle"
                  draggable={false}
                  className="relative z-10 w-[230px] sm:w-[290px] lg:w-[340px] h-auto object-contain rotate-[5deg] drop-shadow-[0_32px_55px_rgba(0,0,0,0.75)] select-none transition-transform duration-700 hover:rotate-0 hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. CAMPAIGN POSTER + EXPRESS BUY BOX (Short, Visual, High-Converting)
            ========================================================================= */}
        <section
          id="buy-biteme"
          className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch"
        >
          {/* Left: Visual Art Poster with Scent Notes Overlay */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[460px] rounded-[28px] sm:rounded-[38px] overflow-hidden bg-[#0e0204] border border-black/10 group">
            <img
              src="/assets/biteme/goldenex.png"
              alt="BITE ME. Valentine's Edition serpent and crimson rose artwork"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04] select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
            />

            {/* Top Tag */}
            <div className="absolute top-5 left-5 sm:top-7 sm:left-7">
              <span className="px-3 py-1.5 rounded-full bg-white/95 text-black text-[10px] font-mono uppercase tracking-[0.18em] shadow-sm">
                The Scent Profile
              </span>
            </div>

            {/* Overlaid Scent Notes Strip */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col gap-3">
              {SCENT_NOTES.map((row) => (
                <div
                  key={row.stage}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-2.5 border-b border-white/15 last:border-b-0 last:pb-0"
                >
                  <span className="text-[10px] font-mono tracking-[0.22em] text-[#f08b95] uppercase shrink-0">
                    {row.stage}
                  </span>
                  <span className="text-sm sm:text-base font-medium font-['Montserrat',sans-serif] text-white sm:text-right">
                    {row.notes}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Express Checkout Card */}
          <div className="lg:col-span-5 rounded-[28px] sm:rounded-[38px] bg-[#FAF9F6] border border-black/[0.08] p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#8A111D] block mb-1">
                    CHEM BROS · Limited Edition
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-semibold font-['Montserrat',sans-serif] uppercase tracking-tight text-black">
                    BITE ME.
                  </h2>
                  <p className="text-xs font-mono uppercase tracking-wider text-black/50 mt-1">
                    50ml · 25% Extrait de Parfum
                  </p>
                </div>

                <div className="w-16 h-16 rounded-2xl bg-white border border-black/10 p-1.5 shrink-0 flex items-center justify-center shadow-xs">
                  <img
                    src="/assets/biteme/bottle_webp.webp"
                    alt="BITE ME. 50ml bottle"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Price Row */}
              <div className="p-4 rounded-2xl bg-white border border-black/5 flex items-baseline justify-between gap-3">
                <div>
                  <span className="text-2xl sm:text-3xl font-semibold font-['Montserrat',sans-serif] text-black tracking-tight">
                    {formattedPrice}
                  </span>
                  {biteMeProduct?.original_price &&
                    biteMeProduct.original_price > biteMeProduct.price && (
                      <span className="ml-2 text-xs font-['Montserrat',sans-serif] text-black/40 line-through">
                        ₹{biteMeProduct.original_price.toLocaleString('en-IN')}
                      </span>
                    )}
                </div>
                <span className="text-[10px] font-mono uppercase text-neutral-500">
                  Incl. GST
                </span>
              </div>

              {/* 3 Quick Value Chips */}
              <div className="flex flex-wrap gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-black text-white text-[10px] font-mono uppercase tracking-wider">
                  500 Pcs Only
                </span>
                <span className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-black text-[10px] font-mono uppercase tracking-wider">
                  8–12 Hr Wear
                </span>
                <span className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-black text-[10px] font-mono uppercase tracking-wider">
                  Ruby Heart Glass
                </span>
              </div>
            </div>

            {/* Action Area */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center rounded-2xl bg-white border border-black/15 h-[50px] px-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-black hover:bg-black/5 cursor-pointer font-mono"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-xs font-mono font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-black hover:bg-black/5 cursor-pointer font-mono"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 h-[50px] px-5 rounded-2xl bg-white border border-black text-black hover:bg-neutral-100 active:scale-[0.98] text-[11px] font-mono uppercase tracking-[0.16em] font-semibold transition-all cursor-pointer"
                >
                  {isAdded ? 'Added ✓' : 'Add to Bag'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-[52px] rounded-2xl bg-black text-white hover:bg-[#8A111D] active:scale-[0.98] text-xs font-mono uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                <span>Buy Now</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              {actionNotice && (
                <div
                  role="status"
                  className={`rounded-2xl px-3.5 py-2.5 border flex items-start gap-2 text-xs leading-snug ${
                    actionNotice.type === 'success'
                      ? 'bg-emerald-50 border-emerald-700/25 text-emerald-950'
                      : 'bg-white border-black/10 text-neutral-800'
                  }`}
                >
                  {actionNotice.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8A111D]" />
                  )}
                  <span>{actionNotice.text}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1 text-[10px] font-mono uppercase text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-black/70" /> Pan-India Shipping
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-black/70" /> Prepaid Online
                </span>
              </div>
            </div>
          </div>
        </section>

               {/* =========================================================================
            4. FINAL DROP BANNER (Matching Mesh Gradient + Grain + Editorial Balance)
            ========================================================================= */}
        <section className="w-full relative rounded-[28px] sm:rounded-[38px] lg:rounded-[44px] p-[1px] bg-gradient-to-r from-white/20 via-[#e63946]/35 to-white/10 shadow-[0_20px_50px_rgba(24,2,6,0.28)]">
          <div className="relative w-full rounded-[27px] sm:rounded-[37px] lg:rounded-[43px] overflow-hidden bg-[#0c0103] px-6 sm:px-10 lg:px-16 py-10 sm:py-12 lg:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            {/* Multi-Layer Crimson Mesh Gradient */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `
                  radial-gradient(45% 120% at 88% 50%, rgba(190, 18, 42, 0.5) 0%, rgba(110, 10, 26, 0.2) 50%, transparent 75%),
                  radial-gradient(40% 100% at 8% 0%, rgba(138, 17, 29, 0.3) 0%, transparent 65%),
                  linear-gradient(110deg, #0b0103 0%, #1d0308 52%, #110104 100%)
                `,
              }}
            />

            {/* Subtle Film Grain Texture */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.14] mix-blend-overlay pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              }}
            />

            {/* Left Editorial Headline */}
            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center gap-3 text-[11px] font-['Montserrat',sans-serif] tracking-[0.26em] uppercase text-[#f4a3ac] font-medium">
                <span className="w-7 h-px bg-gradient-to-r from-[#e63946] to-transparent" />
                <span>Limited Edition · Valentine&apos;s Release</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold font-['Montserrat',sans-serif] uppercase tracking-[-0.02em] leading-[1.05] bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
                Reserve Your Bottle Before It&apos;s Gone
              </h2>
            </div>

            {/* Right Release Meta + Primary CTA */}
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 shrink-0">
              <div className="flex items-center gap-5 sm:border-r sm:border-white/15 sm:pr-7">
                <div>
                  <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-white/45">
                    Drop Date
                  </span>
                  <span className="text-sm font-semibold font-['Montserrat',sans-serif] uppercase text-white tracking-wider">
                    Jan 01
                  </span>
                </div>
                <div className="w-px h-7 bg-white/15" />
                <div>
                  <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-white/45">
                    Run Size
                  </span>
                  <span className="text-sm font-semibold font-['Montserrat',sans-serif] uppercase text-white tracking-wider">
                    500 Pcs
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="group w-full sm:w-auto px-9 h-12 sm:h-14 rounded-full bg-white hover:bg-[#ffe6e9] active:scale-[0.98] text-black text-xs font-mono uppercase tracking-[0.18em] font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 shadow-[0_10px_28px_rgba(230,57,70,0.32)]"
              >
                <span>Reserve Now</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
