'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import Hero from './Hero'
import { useCart } from '../../context/CartContext'
import { getProductsApi } from '../../services/api'
import { trackViewItem } from '../../lib/analytics'
import type { Product } from '../../types'

gsap.registerPlugin(ScrollTrigger)

// =========================================================================
// CENTRALIZED ASSETS — Replace these paths with your exported files
// =========================================================================
const ASSETS = {
  snakeBgTop: '/assets/biteme/section/rsnake.png',
  snakeBgBottom: '/assets/biteme/section/lsnake.png',
  bannerBranch: '/assets/biteme/section/snake.png',
  bannerPetals: '/assets/biteme/section/peatle.png',
  bannerBottle: '/assets/biteme/section/bottle.png',
  cardBottleLeft: '/assets/biteme/section/bottle.png',
  cardBottleRight: '/assets/biteme/section/bottle1.png',
  midPetals: '/assets/biteme/section/peatle.png',
} as const

const DROP_DATE = new Date('2027-01-01T00:00:00+05:30').getTime()

function getTimeLeft() {
  const now = Date.now()
  const diff = Math.max(0, DROP_DATE - now)
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const mins = Math.floor((diff / (1000 * 60)) % 60)
  const secs = Math.floor((diff / 1000) % 60)
  return { days, hours, mins, secs }
}

const pad = (n: number) => String(n).padStart(2, '0')

export default function FullPage() {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  // Desktop refs
  const sectionRef = useRef<HTMLElement | null>(null)
  const topSnakeRef = useRef<HTMLImageElement | null>(null)
  const bottomSnakeRef = useRef<HTMLImageElement | null>(null)

  // Mobile refs (4 alternating mirrored snake passes)
  const mobileSectionRef = useRef<HTMLElement | null>(null)
  const mobileSnake1Ref = useRef<HTMLImageElement | null>(null)
  const mobileSnake2Ref = useRef<HTMLImageElement | null>(null)
  const mobileSnake3Ref = useRef<HTMLImageElement | null>(null)
  const mobileSnake4Ref = useRef<HTMLImageElement | null>(null)

  const [biteMeProduct, setBiteMeProduct] = useState<Product | null>(null)
  const [timeLeft, setTimeLeft] = useState(getTimeLeft)
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'info'
    text: string
  } | null>(null)

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft())
    }, 1000)
    return () => clearInterval(id)
  }, [])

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

  // ── Desktop Scroll-Linked Feathered Snake Mask Reveal (>= 1024px) ──
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.innerWidth < 1024) return
    const section = sectionRef.current
    const topSnake = topSnakeRef.current
    const bottomSnake = bottomSnakeRef.current
    if (!section || !topSnake || !bottomSnake) return

    const ctx = gsap.context(() => {
      const topState = { p: 0 }
      const applyTopMask = () => {
        const v = topState.p * 125
        const mask = `linear-gradient(155deg, rgba(0,0,0,1) ${Math.max(0, v - 22)}%, rgba(0,0,0,0) ${v}%)`
        topSnake.style.webkitMaskImage = mask
        topSnake.style.maskImage = mask
      }
      applyTopMask()

      gsap.to(topState, {
        p: 1,
        ease: 'none',
        onUpdate: applyTopMask,
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          end: '52% center',
          scrub: 1.2,
        },
      })

      const bottomState = { p: 0 }
      const applyBottomMask = () => {
        const v = bottomState.p * 125
        const mask = `linear-gradient(245deg, rgba(0,0,0,1) ${Math.max(0, v - 24)}%, rgba(0,0,0,0) ${v}%)`
        bottomSnake.style.webkitMaskImage = mask
        bottomSnake.style.maskImage = mask
      }
      applyBottomMask()

      gsap.to(bottomState, {
        p: 1,
        ease: 'none',
        onUpdate: applyBottomMask,
        scrollTrigger: {
          trigger: section,
          start: '54% 80%',
          end: 'bottom 85%',
          scrub: 1.2,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // ── Mobile Mirrored Alternating Snake Scroll Reveals (< 1024px) ──
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.innerWidth >= 1024) return
    const section = mobileSectionRef.current
    if (!section) return

    const configs = [
      { ref: mobileSnake1Ref.current, angle: 150, start: 'top 92%', end: '28% center' },   // L → R
      { ref: mobileSnake2Ref.current, angle: 210, start: '22% 85%', end: '52% center' },   // R → L
      { ref: mobileSnake3Ref.current, angle: 150, start: '48% 85%', end: '76% center' },   // L → R
      { ref: mobileSnake4Ref.current, angle: 210, start: '70% 85%', end: 'bottom 90%' },   // R → L
    ]

    const ctx = gsap.context(() => {
      configs.forEach(({ ref, angle, start, end }) => {
        if (!ref) return
        const state = { p: 0 }
        const applyMask = () => {
          const v = state.p * 130
          const mask = `linear-gradient(${angle}deg, rgba(0,0,0,1) ${Math.max(0, v - 26)}%, rgba(0,0,0,0) ${v}%)`
          ref.style.webkitMaskImage = mask
          ref.style.maskImage = mask
        }
        applyMask()

        gsap.to(state, {
          p: 1,
          ease: 'none',
          onUpdate: applyMask,
          scrollTrigger: {
            trigger: section,
            start,
            end,
            scrub: 1.1,
          },
        })
      })
    }, mobileSectionRef)

    return () => ctx.revert()
  }, [])

  const handlePreBook = (label = 'BITE ME.') => {
    if (!biteMeProduct) {
      setActionNotice({
        type: 'info',
        text: `Limited Edition — ${label} pre-booking opens January 1st (only 500 pieces left).`,
      })
      return
    }
    addToCart(biteMeProduct, 1, false)
    setActionNotice({
      type: 'success',
      text: `${biteMeProduct.name} added for pre-booking. Redirecting to checkout...`,
    })
    navigate('/checkout')
  }

  const timerUnits = [
    { value: pad(timeLeft.days), label: 'Days' },
    { value: pad(timeLeft.hours), label: 'Hrs' },
    { value: pad(timeLeft.mins), label: 'Min' },
    { value: pad(timeLeft.secs), label: 'Sec' },
  ]

  return (
    <main className="w-full bg-[#1C0501] text-white font-['Montserrat',sans-serif] selection:bg-[#8A111D] selection:text-white flex flex-col items-center overflow-x-clip">
      {/* 1. Hero Section */}
      <div className="w-full">
        <Hero />
      </div>

      {/* =========================================================================
          2. DESKTOP EXACT FIGMA COMPOSITION (1920 × 2826 proportional stage)
          ========================================================================= */}
      <section
        ref={sectionRef}
        id="buy-biteme"
        aria-label="BITE ME. Full Collection Showcase"
        className="w-full hidden lg:block relative bg-[#1C0501] overflow-hidden"
      >
        {/* Full-bleed Layer 0: Giant Golden Snake Background — feathered scroll mask */}
        <img
          ref={topSnakeRef}
          src={ASSETS.snakeBgTop}
          alt=""
          aria-hidden="true"
          width={1964}
          height={1437}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-0 inset-x-0 top-0 w-full h-[53%] object-cover object-center will-change-[mask-image]"
        />

        {/* Full-bleed Layer 0b: Bottom Golden Snake — feathered scroll mask from right to left */}
        <img
          ref={bottomSnakeRef}
          src={ASSETS.snakeBgBottom}
          alt=""
          aria-hidden="true"
          width={1763}
          height={605}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-10 inset-x-0 w-full h-[23%] object-cover object-center will-change-[mask-image]"
          style={{ top: '65.36%' }}
        />

        <div
          className="relative z-20 w-full max-w-[1920px] mx-auto aspect-[1920/2826] select-none"
          style={{ containerType: 'inline-size' }}
        >
          {/* ── TOP BANNER: "Built To Leave A Mark." (1583 × 725 @ left: 168, top: 177) ── */}
          <div
            className="absolute z-20 overflow-hidden backdrop-blur-md border border-white/10"
            style={{
              left: '8.75%',
              top: '6.26%',
              width: '82.45%',
              height: '25.65%',
              borderRadius: '2.604cqw',
              background:
                'linear-gradient(227deg, rgba(239, 68, 68, 0.30) 6%, rgba(63, 63, 70, 0.30) 100%)',
            }}
          >
            {/* Layer 1: Petals BEHIND branch, bottle, and text */}
            <img
              src={ASSETS.bannerPetals}
              alt=""
              aria-hidden="true"
              width={1583}
              height={725}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 w-full h-full object-cover z-[5] opacity-90"
            />

            {/* Layer 2: Horizontal Snake & Roses Branch — flush edge-to-edge */}
            <img
              src={ASSETS.bannerBranch}
              alt="Golden snake coiled on mossy branch with crimson roses"
              width={1904}
              height={634}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute z-10 h-auto max-w-none object-cover object-bottom"
              style={{
                left: '-2%',
                bottom: '-2%',
                width: '104%',
              }}
            />

            {/* Layer 3: Banner Ruby Heart Bottle (tilted -12.35deg) */}
            <img
              src={ASSETS.bannerBottle}
              alt="BITE ME. ruby heart bottle"
              width={439}
              height={431}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute z-[15] object-contain origin-top-left rotate-[-12.35deg] drop-shadow-[0_24px_38px_rgba(0,0,0,0.45)]"
              style={{
                left: '31.65%',
                top: '29.50%',
                width: '27.73%',
                height: '59.45%',
              }}
            />

            {/* Layer 4: Clean Editorial Banner Masthead */}
            <div
              className="absolute inset-x-0 z-30 flex flex-col items-center text-center px-6"
              style={{ top: '7.2%' }}
            >
              <h2
                className="uppercase font-bold text-[#F4F1EE] font-['Montserrat',sans-serif] tracking-[0.06em] leading-none"
                style={{ fontSize: '2.1cqw' }}
              >
                Built To Leave A Mark.
              </h2>

              <div
                aria-hidden="true"
                className="w-[3.2cqw] h-px bg-white/30 my-[0.75cqw]"
              />

              <p
                className="text-white/70 font-normal font-['Montserrat',sans-serif] tracking-[0.02em] leading-[1.4] whitespace-nowrap"
                style={{ fontSize: '0.88cqw' }}
              >
                25% Extrait de Parfum &nbsp;·&nbsp; Dark Cherry, Crimson Rose &amp; Smoked Vanilla &nbsp;·&nbsp; 8–12 Hrs on Skin
              </p>
            </div>
          </div>

          {/* ── PRODUCT CARD 1 (Left Glass Card: Flagship 50ml) ── */}
          <div
            className="absolute z-10 backdrop-blur-md border border-white/10"
            style={{
              left: '8.75%',
              top: '35.92%',
              width: '44.95%',
              height: '19.00%',
              borderRadius: '2.604cqw',
              background:
                'radial-gradient(65% 75% at 50% 45%, rgba(160,16,32,0.28) 0%, rgba(12,2,4,0.45) 100%)',
            }}
          />

          {/* Pop-out Ruby Heart Bottle overlapping Left Card */}
          <img
            src={ASSETS.cardBottleLeft}
            alt="CHEM BROS BITE ME. 50ml ruby heart perfume bottle"
            width={629}
            height={618}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pointer-events-none select-none absolute z-30 object-contain origin-top-left rotate-[4.70deg] drop-shadow-[0_32px_48px_rgba(0,0,0,0.65)]"
            style={{
              left: '16.23%',
              top: '31.63%',
              width: '32.74%',
              height: '21.86%',
            }}
          />

          {/* ── PRODUCT CARD 2 (Right Glass Card: Travel 10ml — optically balanced) ── */}
          <div
            className="absolute z-10 backdrop-blur-md border border-white/10"
            style={{
              left: '57.19%',
              top: '35.92%',
              width: '34.01%',
              height: '19.00%',
              borderRadius: '2.604cqw',
              background:
                'radial-gradient(60% 70% at 50% 50%, rgba(180,24,42,0.26) 0%, rgba(14,3,5,0.62) 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                borderRadius: '2.604cqw',
                background:
                  'radial-gradient(45% 60% at 50% 50%, rgba(28,5,1,0.55) 0%, rgba(28,5,1,0.18) 100%)',
              }}
            />

            <img
              src={ASSETS.cardBottleRight}
              alt="CHEM BROS Molecule X 10ml travel spray"
              width={220}
              height={580}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 object-contain drop-shadow-[0_28px_42px_rgba(0,0,0,0.75)] z-30"
              style={{
                top: '-7%',
                height: '114%',
                width: 'auto',
              }}
            />
          </div>

          {/* ── SCATTERED MID PETALS OVERLAY ── */}
          <img
            src={ASSETS.midPetals}
            alt=""
            aria-hidden="true"
            width={2417}
            height={987}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pointer-events-none select-none absolute z-20 object-contain opacity-90"
            style={{
              left: '-31.72%',
              top: '50.00%',
              width: '125.89%',
              height: '34.93%',
            }}
          />

          {/* ── LEFT PRODUCT COPY, PRICE & PRIMARY CTA ── */}
          <div
            className="absolute z-30 flex flex-col justify-between items-start"
            style={{
              left: '8.75%',
              top: '56.4%',
              width: '44.95%',
              height: '9.8%',
            }}
          >
            <div className="w-full">
              <div className="flex items-center gap-[0.8cqw]">
                <span
                  className="uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold font-['Montserrat',sans-serif]"
                  style={{ fontSize: '0.7cqw' }}
                >
                  Limited Edition · 50 ml
                </span>
                <span
                  className="inline-flex items-center px-[0.65cqw] py-[0.18cqw] rounded-full bg-white/10 border border-white/15 text-white/80 font-medium font-['Montserrat',sans-serif]"
                  style={{ fontSize: '0.65cqw' }}
                >
                  100 already pre-booked
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-[1cqw] mt-[0.4cqw]">
                <h3
                  className="text-white font-semibold font-['Montserrat',sans-serif] tracking-tight leading-none"
                  style={{ fontSize: '1.75cqw' }}
                >
                  BITE ME.
                </h3>
                <span
                  className="text-white font-semibold font-['Montserrat',sans-serif] tabular-nums leading-none"
                  style={{ fontSize: '1.55cqw' }}
                >
                  ₹3,999
                </span>
              </div>

              <p
                className="text-[#D1D0D1]/80 font-normal font-['Montserrat',sans-serif] leading-[1.5] mt-[0.55cqw]"
                style={{ fontSize: '0.9cqw', maxWidth: '38cqw' }}
              >
                25% Extrait de Parfum crafted in Madurai. Dark cherry, crimson rose, and smoked vanilla — 8–12 hours on skin.
              </p>
            </div>

            <div className="w-full flex items-center justify-between pt-[0.9cqw] border-t border-white/10">
              <span
                className="text-white/50 font-normal font-['Montserrat',sans-serif]"
                style={{ fontSize: '0.76cqw' }}
              >
                Numbered collector bottle · Priority dispatch
              </span>
              <button
                type="button"
                onClick={() => handlePreBook('BITE ME. (50 ml)')}
                className="bg-white/95 hover:bg-white active:scale-[0.98] text-[#1C0501] font-['FONTSPRING_DEMO_-_Lufga_Medium','Montserrat',sans-serif] font-semibold transition-all cursor-pointer flex items-center justify-center shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
                style={{
                  width: '13.5cqw',
                  height: '2.9cqw',
                  borderRadius: '1cqw',
                  fontSize: '0.88cqw',
                }}
              >
                Pre-book Now
              </button>
            </div>
          </div>

          {/* ── RIGHT PRODUCT COPY, PRICE & SECONDARY CTA ── */}
          <div
            className="absolute z-30 flex flex-col justify-between items-start"
            style={{
              left: '57.19%',
              top: '56.4%',
              width: '34.01%',
              height: '9.8%',
            }}
          >
            <div className="w-full">
              <div className="flex items-center gap-[0.8cqw] flex-wrap">
                <span
                  className="uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold font-['Montserrat',sans-serif]"
                  style={{ fontSize: '0.7cqw' }}
                >
                  Travel Edition · 10 ml
                </span>
                <span
                  className="inline-flex items-center px-[0.65cqw] py-[0.18cqw] rounded-full bg-white/10 border border-white/15 text-white/80 font-medium font-['Montserrat',sans-serif]"
                  style={{ fontSize: '0.65cqw' }}
                >
                  100 already pre-booked
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-[1cqw] mt-[0.4cqw]">
                <h3
                  className="text-white font-semibold font-['Montserrat',sans-serif] tracking-tight leading-none"
                  style={{ fontSize: '1.75cqw' }}
                >
                  Molecule X
                </h3>
                <span
                  className="text-white font-semibold font-['Montserrat',sans-serif] tabular-nums leading-none"
                  style={{ fontSize: '1.55cqw' }}
                >
                  ₹799
                </span>
              </div>

              <p
                className="text-[#D1D0D1]/80 font-normal font-['Montserrat',sans-serif] leading-[1.5] mt-[0.55cqw]"
                style={{ fontSize: '0.9cqw' }}
              >
                The exact same 25% Extrait concentration in a pocket-sized spray built for nights that run late.
              </p>
            </div>

            <div className="w-full flex items-center justify-between pt-[0.9cqw] border-t border-white/10">
              <span
                className="text-white/50 font-normal font-['Montserrat',sans-serif]"
                style={{ fontSize: '0.76cqw' }}
              >
                TSA-friendly 10 ml vial
              </span>
              <button
                type="button"
                onClick={() => handlePreBook('BITE ME. — Molecule X (10 ml)')}
                className="bg-white/15 hover:bg-white/25 active:scale-[0.98] backdrop-blur-md border border-white/30 text-white font-['FONTSPRING_DEMO_-_Lufga_Medium','Montserrat',sans-serif] font-medium transition-all cursor-pointer flex items-center justify-center"
                style={{
                  width: '12.5cqw',
                  height: '2.9cqw',
                  borderRadius: '1cqw',
                  fontSize: '0.88cqw',
                }}
              >
                Pre-book Now
              </button>
            </div>
          </div>

          {/* ── BOTTOM GLASSMORPHIC RESERVE BANNER ── */}
          <div
            className="absolute z-20 overflow-hidden backdrop-blur-md border border-white/10 flex flex-col justify-center"
            style={{
              left: '8.75%',
              top: '80.82%',
              width: '82.45%',
              height: '11.32%',
              borderRadius: '2.604cqw',
              paddingLeft: '5.26%',
              paddingRight: '5.26%',
              background:
                'linear-gradient(227deg, rgba(239, 68, 68, 0.30) 6%, rgba(63, 63, 70, 0.30) 100%)',
            }}
          >
            <div className="flex items-center justify-between gap-[2cqw] w-full">
              <div className="flex flex-col items-start">
                <span
                  className="uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold font-['Montserrat',sans-serif]"
                  style={{ fontSize: '0.78cqw' }}
                >
                  Limited Edition · Only 500 Pieces Left
                </span>

                <h2
                  className="text-[#D1D0D1] font-semibold font-['Montserrat',sans-serif] leading-[1.2] mt-[0.55cqw]"
                  style={{ fontSize: '1.875cqw' }}
                >
                  Reserve Your Bottle Before It&apos;s Gone
                </h2>

                <p
                  className="text-[#D1D0D1]/80 font-normal font-['Montserrat',sans-serif] leading-[1.45] mt-[0.55cqw]"
                  style={{
                    fontSize: '0.938cqw',
                    maxWidth: '38cqw',
                  }}
                >
                  Pre-book your Valentine&apos;s Edition BITE ME. Extrait de Parfum now to lock in priority dispatch before the drop sells out.
                </p>
              </div>

              <div className="flex flex-col items-stretch gap-[0.75cqw] shrink-0">
                <div
                  role="timer"
                  aria-live="off"
                  aria-label="Time remaining until drop"
                  className="flex items-center justify-center bg-black/35 backdrop-blur-md border border-white/15"
                  style={{
                    borderRadius: '1.1cqw',
                    padding: '0.72cqw 1.25cqw',
                  }}
                >
                  {timerUnits.map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="bg-white/15 mx-[0.95cqw]"
                          style={{ width: '1px', height: '2.1cqw' }}
                        />
                      )}
                      <div className="flex flex-col items-center min-w-[2.6cqw]">
                        <span
                          className="font-semibold text-white tabular-nums tracking-[0.04em] leading-none"
                          style={{ fontSize: '1.6cqw' }}
                        >
                          {unit.value}
                        </span>
                        <span
                          className="uppercase tracking-[0.22em] text-white/55 font-medium mt-[0.28cqw]"
                          style={{ fontSize: '0.54cqw' }}
                        >
                          {unit.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handlePreBook('BITE ME.')}
                  className="w-full bg-white/90 hover:bg-white active:scale-[0.98] text-[#1C0501] font-['FONTSPRING_DEMO_-_Lufga_Medium','Montserrat',sans-serif] font-semibold transition-all cursor-pointer flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
                  style={{
                    height: '3.05cqw',
                    borderRadius: '1.1cqw',
                    fontSize: '0.938cqw',
                  }}
                >
                  Pre-book Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Action Feedback Notice */}
        {actionNotice && (
          <div
            role="status"
            className={`relative z-30 max-w-lg mx-auto mb-10 rounded-2xl px-4 py-3 border flex items-start gap-2.5 text-xs leading-snug backdrop-blur-md ${
              actionNotice.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-100'
                : 'bg-white/10 border-white/20 text-white/90'
            }`}
          >
            {actionNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#f4a3ac]" />
            )}
            <span>{actionNotice.text}</span>
          </div>
        )}
      </section>

      {/* =========================================================================
          3. MOBILE & TABLET RESPONSIVE LAYOUT (< 1024px)
          Mirrored alternating snake path (L→R, R→L, L→R, R→L) + raised banner bottle
          ========================================================================= */}
      <section
        ref={mobileSectionRef}
        id="buy-biteme-mobile"
        aria-label="BITE ME. Full Collection Showcase"
        className="w-full lg:hidden relative px-4 sm:px-6 pt-10 pb-16 flex flex-col gap-10 bg-[#1C0501] overflow-hidden"
      >
        {/* Pass 1: Top Snake (Left → Right) */}
        <img
          ref={mobileSnake1Ref}
          src={ASSETS.snakeBgTop}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-0 -left-[18%] top-[1%] w-[142%] max-w-none h-auto opacity-80 rotate-[5deg] will-change-[mask-image]"
        />

        {/* Pass 2: Mirrored Snake (Right → Left) */}
        <img
          ref={mobileSnake2Ref}
          src={ASSETS.snakeBgTop}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-0 -right-[18%] top-[27%] w-[142%] max-w-none h-auto opacity-80 -scale-x-100 -rotate-[5deg] will-change-[mask-image]"
        />

        {/* Pass 3: Mirrored Bottom Snake (Left → Right) */}
        <img
          ref={mobileSnake3Ref}
          src={ASSETS.snakeBgBottom}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-0 -left-[16%] top-[56%] w-[148%] max-w-none h-auto opacity-85 -scale-x-100 rotate-[4deg] will-change-[mask-image]"
        />

        {/* Pass 4: Bottom Snake (Right → Left) */}
        <img
          ref={mobileSnake4Ref}
          src={ASSETS.snakeBgBottom}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute z-0 -right-[16%] bottom-[3%] w-[148%] max-w-none h-auto opacity-90 -rotate-[4deg] will-change-[mask-image]"
        />

        {/* ── MOBILE TOP BANNER ── */}
        <div
          className="relative z-10 w-full rounded-[28px] sm:rounded-[32px] overflow-hidden backdrop-blur-md border border-white/10 pt-8 sm:pt-10 flex flex-col items-center text-center"
          style={{
            background:
              'linear-gradient(227deg, rgba(239, 68, 68, 0.28) 6%, rgba(28, 5, 1, 0.62) 100%)',
          }}
        >
          {/* Petals subtly layered behind text & branch */}
          <img
            src={ASSETS.bannerPetals}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-45 z-[5]"
          />

          {/* Banner Text */}
          <div className="relative z-30 flex flex-col items-center max-w-md px-5 sm:px-8">
            <h2 className="uppercase font-bold text-xl sm:text-2xl text-[#F4F1EE] font-['Montserrat',sans-serif] tracking-[0.06em] leading-tight">
              Built To Leave A Mark.
            </h2>
            <div aria-hidden="true" className="w-10 h-px bg-white/30 my-3" />
            <p className="font-['Montserrat',sans-serif] text-xs sm:text-sm font-normal text-white/75 leading-relaxed">
              25% Extrait de Parfum · Dark Cherry, Crimson Rose &amp; Smoked Vanilla · 8–12 Hrs on Skin
            </p>
          </div>

          {/* Edge-to-edge Branch + Bottle slightly raised to sit cleanly on the branch */}
          <div className="relative w-full mt-5 sm:mt-7 flex justify-center items-end overflow-hidden pt-4">
            <img
              src={ASSETS.bannerBottle}
              alt="BITE ME. ruby heart bottle"
              className="relative z-[15] w-[50%] max-w-[220px] sm:max-w-[260px] h-auto object-contain mb-[4%] sm:mb-[5%] rotate-[-9deg] drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
            />
            <img
              src={ASSETS.bannerBranch}
              alt="Golden snake coiled on mossy branch with crimson roses"
              className="pointer-events-none absolute -left-[19%] bottom-0 w-[138%] max-w-none h-auto object-cover object-bottom z-10"
            />
          </div>
        </div>

        {/* ── MOBILE PRODUCT CARD 1 (50ml) ── */}
        <div className="relative z-10 flex flex-col gap-5">
          <div
            className="relative w-full rounded-[28px] sm:rounded-[32px] backdrop-blur-md border border-white/10 py-6 px-6 flex items-center justify-center min-h-[270px]"
            style={{
              background:
                'radial-gradient(65% 75% at 50% 45%, rgba(160,16,32,0.32) 0%, rgba(12,2,4,0.6) 100%)',
            }}
          >
            <img
              src={ASSETS.cardBottleLeft}
              alt="CHEM BROS BITE ME. 50ml ruby heart perfume bottle"
              className="w-[68%] max-w-[260px] h-auto object-contain rotate-[4.7deg] -my-2 drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)]"
            />
          </div>
          <div className="space-y-3 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#f4a3ac] font-semibold">
                Limited Edition · 50 ml
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/80 text-[10px] font-medium">
                100 already pre-booked
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-white text-2xl font-semibold tracking-tight leading-none">
                BITE ME.
              </h3>
              <span className="text-white text-xl font-semibold tabular-nums leading-none">
                ₹3,999
              </span>
            </div>
            <p className="text-[#D1D0D1]/80 text-sm font-normal leading-relaxed">
              25% Extrait de Parfum crafted in Madurai. Dark cherry, crimson rose, and smoked vanilla — 8–12 hours on skin.
            </p>
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-white/50">
                Numbered collector bottle · Priority dispatch
              </span>
              <button
                type="button"
                onClick={() => handlePreBook('BITE ME. (50 ml)')}
                className="w-full sm:w-52 h-12 rounded-2xl bg-white/95 hover:bg-white active:scale-[0.98] text-[#1C0501] text-sm font-semibold transition-all cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
              >
                Pre-book Now
              </button>
            </div>
          </div>
        </div>

        {/* ── MOBILE PRODUCT CARD 2 (10ml) ── */}
        <div className="relative z-10 flex flex-col gap-5">
          <div
            className="relative w-full rounded-[28px] sm:rounded-[32px] backdrop-blur-md border border-white/10 py-6 px-6 flex items-center justify-center min-h-[270px]"
            style={{
              background:
                'radial-gradient(60% 70% at 50% 50%, rgba(180,24,42,0.28) 0%, rgba(14,3,5,0.68) 100%)',
            }}
          >
            <img
              src={ASSETS.cardBottleRight}
              alt="CHEM BROS Molecule X 10ml travel spray"
              className="h-[250px] w-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.75)]"
            />
          </div>
          <div className="space-y-3 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#f4a3ac] font-semibold">
                Travel Edition · 10 ml
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/80 text-[10px] font-medium">
                100 already pre-booked
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-white text-2xl font-semibold tracking-tight leading-none">
                Molecule X
              </h3>
              <span className="text-white text-xl font-semibold tabular-nums leading-none">
                ₹799
              </span>
            </div>
            <p className="text-[#D1D0D1]/80 text-sm font-normal leading-relaxed">
              The exact same 25% Extrait concentration in a pocket-sized spray built for nights that run late.
            </p>
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-white/50">
                TSA-friendly 10 ml vial
              </span>
              <button
                type="button"
                onClick={() => handlePreBook('BITE ME. — Molecule X (10 ml)')}
                className="w-full sm:w-52 h-12 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white text-sm font-medium border border-white/30 transition-all cursor-pointer"
              >
                Pre-book Now
              </button>
            </div>
          </div>
        </div>

        {/* ── MOBILE BOTTOM GLASSMORPHIC RESERVE BANNER ── */}
        <div
          className="relative z-10 w-full rounded-[28px] sm:rounded-[32px] backdrop-blur-md border border-white/10 px-5 py-7 sm:px-10 sm:py-10 space-y-5"
          style={{
            background:
              'linear-gradient(227deg, rgba(239, 68, 68, 0.30) 6%, rgba(28, 5, 1, 0.72) 100%)',
          }}
        >
          <span className="block text-[11px] uppercase tracking-[0.2em] text-[#f4a3ac] font-semibold">
            Limited Edition · Only 500 Pieces Left
          </span>
          <h2 className="text-[#D1D0D1] text-xl sm:text-3xl font-semibold leading-tight">
            Reserve Your Bottle Before It&apos;s Gone
          </h2>
          <p className="text-[#D1D0D1]/80 text-xs sm:text-sm font-normal leading-relaxed">
            Pre-book your Valentine&apos;s Edition BITE ME. Extrait de Parfum now to lock in priority dispatch before the drop sells out.
          </p>

          {/* Aligned Timer + Full-Width CTA Block */}
          <div className="flex flex-col items-stretch gap-3 w-full sm:w-fit">
            <div
              role="timer"
              aria-live="off"
              aria-label="Time remaining until drop"
              className="flex items-center justify-center px-4 py-3 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15"
            >
              {timerUnits.map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="w-px h-7 bg-white/15 mx-3 sm:mx-4"
                    />
                  )}
                  <div className="flex flex-col items-center min-w-[36px] sm:min-w-[44px]">
                    <span className="text-xl sm:text-2xl font-semibold text-white tabular-nums tracking-[0.04em] leading-none">
                      {unit.value}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.2em] text-white/55 font-medium mt-1">
                      {unit.label}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handlePreBook('BITE ME.')}
              className="w-full h-12 sm:h-14 rounded-2xl bg-white/95 hover:bg-white active:scale-[0.98] text-[#1C0501] text-sm sm:text-base font-semibold transition-all cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
            >
              Pre-book Now
            </button>
          </div>
        </div>

        {actionNotice && (
          <div
            role="status"
            className={`relative z-20 rounded-2xl px-3.5 py-2.5 border flex items-start gap-2 text-xs leading-snug ${
              actionNotice.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-100'
                : 'bg-white/10 border-white/20 text-white/90'
            }`}
          >
            {actionNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#f4a3ac]" />
            )}
            <span>{actionNotice.text}</span>
          </div>
        )}
      </section>
    </main>
  )
}
