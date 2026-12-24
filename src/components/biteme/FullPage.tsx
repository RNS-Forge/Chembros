'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AlertCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import Hero from './Hero'
import { useCart } from '../../context/CartContext'
import { getProductsApi } from '../../services/api'
import { trackViewItem } from '../../lib/analytics'
import type { Product } from '../../types'

gsap.registerPlugin(ScrollTrigger)

const SECTION_ASSETS = {
  petals: '/assets/biteme/section/Gemini_Generated_Image%20(6)%202.png',
  snakeBranch:
    '/assets/biteme/section/Golden%20Snake%20and%20Roses%20on%20Mossy%20Branch%20(2)%201.png',
  cardBottle:
    '/assets/biteme/section/Glossy%20Ruby%20Heart%20Perfume%20Bottle%202-1.png',
  giantBottle:
    '/assets/biteme/section/Glossy%20Ruby%20Heart%20Perfume%20Bottle%202-2.png',
} as const

const DESCRIPTION_COPY =
  'A limited edition 25% Extrait de Parfum crafted in Madurai. Dark cherry, crushed crimson rose, and smoked vanilla — 8 to 12 hours on skin.'

// Smooth cubic ease-in-out for cushioned takeoff & landing on each scroll leg
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export default function FullPage() {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const showcaseRef = useRef<HTMLDivElement | null>(null)

  const [biteMeProduct, setBiteMeProduct] = useState<Product | null>(null)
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

  // ── TRUE SINGLE-BOTTLE GSAP Scroll Choreography (Desktop >= 1024px) ──
  // Renders literally ONE bottle image across all 3 stages:
  //   Stage 1: Hero (+2deg, subtle mouse parallax + entrance drop)
  //   Stage 2: "Built To Leave A Mark." banner (-12.35deg)
  //   Stage 3: Bottom-left black card (0deg, scrolls out naturally with the card)
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.innerWidth < 1024) return

    const heroSection = document.getElementById('biteme-hero-section')
    const heroSlot = document.getElementById('biteme-hero-bottle-slot')
    const bannerStage = document.getElementById('biteme-banner-stage')
    const bannerSlot = document.getElementById('biteme-banner-bottle-slot')
    const cardStage = document.getElementById('biteme-card-stage')
    const cardSlot = document.getElementById('biteme-card-bottle-slot')

    if (!heroSection || !heroSlot || !bannerStage || !bannerSlot || !cardStage || !cardSlot) {
      return
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Remove any stale bottle instance (e.g. Fast Refresh)
    const stale = document.getElementById('biteme-single-bottle')
    if (stale) stale.remove()

    const bottle = document.createElement('div')
    bottle.id = 'biteme-single-bottle'
    bottle.style.position = 'fixed'
    bottle.style.top = '0px'
    bottle.style.left = '0px'
    bottle.style.zIndex = '60'
    bottle.style.pointerEvents = 'none'
    bottle.style.transformOrigin = '50% 50%'
    bottle.style.willChange = 'transform, opacity'
    bottle.style.opacity = '0'

    const img = document.createElement('img')
    img.src = SECTION_ASSETS.cardBottle
    img.alt = 'CHEM BROS BITE ME. faceted ruby heart perfume bottle'
    img.draggable = false
    img.decoding = 'async'
    img.style.width = '100%'
    img.style.height = '100%'
    img.style.objectFit = 'contain'
    img.style.display = 'block'
    img.style.willChange = 'filter'
    bottle.appendChild(img)
    document.body.appendChild(bottle)

    // Smooth cursor parallax state (active while resting on Hero)
    const targetMouse = { x: 0, y: 0 }
    const currentMouse = { x: 0, y: 0 }

    // Smooth entrance drop state (0 -> 1 over ~1.1s on page load)
    const mountTime = performance.now()
    const entranceState = { t: prefersReduced ? 1 : 0 }

    // Scroll progress across both legs (0 -> 1)
    const scrollState = { p1: 0, p2: 0 }

    // Compute exact normalized progress directly from live rects so fast scrolls,
    // Lenis smooth scroll, and page reloads at mid-scroll are always 100% accurate.
    const computeProgress = () => {
      const vh = window.innerHeight
      const heroRect = heroSection.getBoundingClientRect()
      const bannerRect = bannerStage.getBoundingClientRect()
      const cardRect = cardStage.getBoundingClientRect()

      // Leg 1: hero top leaves 0  ->  banner center hits viewport center
      const l1Start = heroRect.top
      const l1End = bannerRect.top + bannerRect.height / 2 - vh / 2
      const l1Span = l1Start - l1End
      const p1 = l1Span !== 0 ? Math.min(1, Math.max(0, l1Start / l1Span)) : 0

      // Leg 2: banner center hits viewport center  ->  card center hits viewport center
      const l2Start = bannerRect.top + bannerRect.height / 2 - vh / 2
      const l2End = cardRect.top + cardRect.height / 2 - vh / 2
      const l2Span = l2Start - l2End
      const p2 = l2Span !== 0 ? Math.min(1, Math.max(0, l2Start / l2Span)) : 0

      scrollState.p1 = p1
      scrollState.p2 = p2
    }

    const renderBottle = (now?: number) => {
      if (window.innerWidth < 1024) {
        bottle.style.opacity = '0'
        return
      }

      computeProgress()
      const { p1, p2 } = scrollState

      // Update entrance drop smoothly once on initial load
      if (!prefersReduced && entranceState.t < 1 && now !== undefined) {
        const elapsed = (now - mountTime - 350) / 1100
        if (elapsed <= 0) {
          entranceState.t = 0
        } else if (elapsed >= 1) {
          entranceState.t = 1
        } else {
          entranceState.t = 1 - Math.pow(1 - elapsed, 3)
        }
      }

      // Smooth damped mouse parallax (fades out immediately as user scrolls away from Hero)
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.08
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.08
      const parallaxWeight = Math.max(0, 1 - p1 * 8)
      const px = currentMouse.x * 26 * parallaxWeight
      const py = currentMouse.y * 18 * parallaxWeight
      const pr = currentMouse.x * 3.5 * parallaxWeight

      const isLeg2 = p2 > 0.001
      const rawP = isLeg2 ? p2 : p1
      const e = prefersReduced ? rawP : easeInOutCubic(rawP)
      const lift = prefersReduced ? 0 : Math.sin(rawP * Math.PI)

      const startRect = (isLeg2 ? bannerSlot : heroSlot).getBoundingClientRect()
      const endRect = (isLeg2 ? cardSlot : bannerSlot).getBoundingClientRect()

      const startCx = startRect.left + startRect.width / 2
      const startCy = startRect.top + startRect.height / 2
      const endCx = endRect.left + endRect.width / 2
      const endCy = endRect.top + endRect.height / 2

      // Gentle choreographed lateral arc mid-flight
      const arcX = isLeg2 ? lift * -38 : lift * -26

      // Entrance drop offset (only visible while resting in Hero before first scroll)
      const ent = p1 > 0.02 ? 1 : entranceState.t
      const dropY = (1 - ent) * -72
      const dropRot = (1 - ent) * -6

      const cx = startCx + (endCx - startCx) * e + arcX + px
      const cy = startCy + (endCy - startCy) * e + py + dropY

      const width = startRect.width + (endRect.width - startRect.width) * e
      const height = startRect.height + (endRect.height - startRect.height) * e

      const startRot = isLeg2 ? -12.35 : 2
      const endRot = isLeg2 ? 0 : -12.35
      const rotation =
        startRot +
        (endRot - startRot) * e +
        (isLeg2 ? lift * 4 : lift * -3.5) +
        pr +
        dropRot

      const scale = 1 + lift * 0.075

      // Dynamic drop shadow deepens gently as the bottle lifts off the page
      const shadowBlur = 22 + lift * 26
      const shadowY = 14 + lift * 20
      const shadowAlpha = 0.28 + lift * 0.18
      img.style.filter = `drop-shadow(0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(24, 3, 7, ${shadowAlpha.toFixed(2)}))`

      bottle.style.opacity = `${Math.max(0, Math.min(1, ent)).toFixed(3)}`
      bottle.style.width = `${width.toFixed(2)}px`
      bottle.style.height = `${height.toFixed(2)}px`
      bottle.style.transform = `translate3d(${(cx - width / 2).toFixed(2)}px, ${(cy - height / 2).toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = heroSection.getBoundingClientRect()
      targetMouse.x = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5))
      targetMouse.y = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5))
    }
    const handleMouseLeave = () => {
      targetMouse.x = 0
      targetMouse.y = 0
    }

    heroSection.addEventListener('mousemove', handleMouseMove)
    heroSection.addEventListener('mouseleave', handleMouseLeave)

    // Use GSAP ticker for frame-locked smoothness alongside Lenis & ScrollTrigger
    const tick = () => renderBottle(performance.now())
    gsap.ticker.add(tick)
    const handleResize = () => {
      ScrollTrigger.refresh()
      renderBottle(performance.now())
    }
    window.addEventListener('resize', handleResize)

    renderBottle(performance.now())

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', handleResize)
      heroSection.removeEventListener('mousemove', handleMouseMove)
      heroSection.removeEventListener('mouseleave', handleMouseLeave)
      bottle.remove()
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
    addToCart(biteMeProduct, 1, false)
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
    addToCart(biteMeProduct, 1, true)
    setIsAdded(true)
    setActionNotice({
      type: 'success',
      text: `1 × ${biteMeProduct.name} added to your shopping bag.`,
    })
    setTimeout(() => setIsAdded(false), 2000)
  }

  const displayPrice = biteMeProduct?.price
    ? `₹${biteMeProduct.price.toLocaleString('en-IN')}`
    : '₹1299'

  return (
    <main className="w-full bg-white text-black font-['Montserrat',sans-serif] selection:bg-[#8A111D] selection:text-white flex flex-col items-center overflow-x-clip">
      {/* 1. Hero Section */}
      <div className="w-full">
        <Hero />
      </div>

      {/* Main Content Container — exact 1583px Figma frame width aligned with NavBar */}
      <div
        ref={showcaseRef}
        className="w-full max-w-[1583px] mx-auto px-4 sm:px-6 lg:px-0 pt-6 sm:pt-10 pb-14 sm:pb-20 flex flex-col items-center gap-8 lg:gap-10"
      >
        {/* =========================================================================
            2. EXACT FIGMA SHOWCASE (1583 × 1675 proportional stage on desktop)
            ========================================================================= */}
        <section
          id="buy-biteme"
          aria-label="BITE ME. Product Showcase"
          className="w-full hidden lg:block"
        >
          <div
            className="relative w-full aspect-[1583/1675] select-none"
            style={{ containerType: 'inline-size' }}
          >
            {/* ── TOP BANNER: 1583 × 725 ── */}
            <div
              id="biteme-banner-stage"
              className="absolute left-0 top-0 w-full overflow-hidden z-30"
              style={{
                height: '43.2836%', // 725 / 1675
                borderRadius: '3.1586cqw', // 50px at 1583px
                background:
                  'linear-gradient(227deg, rgba(0, 0, 0, 0.30) 6%, rgba(255, 255, 255, 0.30) 100%)',
              }}
            >
              {/* Layer 1: Golden Snake & Roses Branch (1583 × 538, bottom aligned) */}
              <img
                src={SECTION_ASSETS.snakeBranch}
                alt="Golden snake coiled around mossy branch and crimson roses"
                width={1583}
                height={538}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute left-0 bottom-0 w-full h-auto object-cover pointer-events-none z-10"
              />

              {/* Static anchor for single-bottle Landing 1 (no duplicate <img> rendered on desktop) */}
              <div
                id="biteme-banner-bottle-slot"
                aria-hidden="true"
                className="absolute pointer-events-none"
                style={{
                  left: '34.18%', // 541 / 1583 (exact glass center match with Figma 2.png)
                  top: '21.93%', // 159 / 725
                  width: '27.73%', // 439 / 1583
                  height: '59.59%', // 432 / 725
                }}
              />

              {/* Layer 3: Foreground Scattered Crimson Rose Petals (1583 × 725) */}
              <img
                src={SECTION_ASSETS.petals}
                alt=""
                aria-hidden="true"
                width={1583}
                height={725}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none z-20"
              />

              {/* Layer 4: Centered Editorial Headline & Subtitle */}
              <div
                className="absolute inset-x-0 z-30 flex flex-col items-center text-center pointer-events-auto"
                style={{ top: '7.59%' }} // 55 / 725
              >
                <h2
                  className="font-['Montserrat',sans-serif] font-bold text-black leading-[1.25] tracking-tight"
                  style={{ fontSize: '2.274cqw' }} // 36px at 1583px
                >
                  Built To Leave A Mark.
                </h2>
                <p
                  className="font-['Montserrat',sans-serif] font-normal text-black leading-[1.25] mt-[0.5cqw]"
                  style={{
                    fontSize: '1.263cqw', // 20px at 1583px
                    width: '46.75%', // 740 / 1583
                  }}
                >
                  {DESCRIPTION_COPY}
                </p>
              </div>
            </div>

            {/* ── BOTTOM BENTO STAGE: 1583 × 744 starting at y = 770px ── */}
            <div
              className="absolute left-0 w-full"
              style={{
                top: '45.9701%', // 770 / 1675
                height: '44.4179%', // 744 / 1675
              }}
            >
              {/* Right Top Card — BLACK BACKGROUND (z-0, sits BEHIND giant bottle) */}
              <div
                aria-hidden="true"
                className="absolute bg-black z-0"
                style={{
                  left: '52.495%', // 831 / 1583
                  top: '0%',
                  width: '47.505%', // 752 / 1583
                  height: '48.387%', // 360 / 744
                  borderRadius: '3.1586cqw', // 50px
                }}
              />

              {/* Right Bottom Card — BLACK BACKGROUND (z-0, sits BEHIND giant bottle) */}
              <div
                aria-hidden="true"
                className="absolute bg-black z-0"
                style={{
                  left: '52.495%', // 831 / 1583
                  top: '51.613%', // 384 / 744
                  width: '47.505%', // 752 / 1583
                  height: '48.387%', // 360 / 744
                  borderRadius: '3.1586cqw', // 50px
                }}
              />

              {/* Giant Centerpiece Ruby Heart Bottle (z-10) */}
              <img
                src={SECTION_ASSETS.giantBottle}
                alt=""
                aria-hidden="true"
                width={1483}
                height={1343}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute z-10 pointer-events-none object-contain"
                style={{
                  left: '8.2%',
                  top: '-25.6%',
                  width: '76.8%',
                  height: '148%',
                }}
              />

              {/* Left Card — SOLID OPAQUE BLACK + Upright Bottle (z-20) */}
              <div
                id="biteme-card-stage"
                className="absolute left-0 top-0 bg-black overflow-hidden z-20"
                style={{
                  width: '51.105%', // 809 / 1583
                  height: '100%', // 744 / 744
                  borderRadius: '3.1586cqw', // 50px
                }}
              >
                {/* Static anchor for single-bottle Landing 2 (no duplicate <img> rendered on desktop) */}
                <div
                  id="biteme-card-bottle-slot"
                  aria-hidden="true"
                  className="absolute pointer-events-none"
                  style={{
                    left: '22.99%', // 186 / 809
                    top: '20.97%', // 156 / 744
                    width: '54.26%', // 439 / 809
                    height: '58.06%', // 432 / 744
                  }}
                />
              </div>

              {/* Right Top Card — NOTES TEXT (z-30) */}
              <div
                className="absolute z-30 pointer-events-none font-['Montserrat',sans-serif] text-white font-normal"
                style={{
                  left: '52.495%', // 831 / 1583
                  top: '0%',
                  width: '47.505%', // 752 / 1583
                  height: '48.387%', // 360 / 744
                  fontSize: '1.263cqw', // 20px at 1583px
                  lineHeight: '1.25',
                  textShadow: '0 2px 12px rgba(0, 0, 0, 0.55)',
                }}
              >
                <div
                  className="absolute"
                  style={{ left: '36.70%', top: '14.17%', width: '53%' }}
                >
                  01 · TOP - Blood Orange, Black Cherry, Pink Pepper
                </div>
                <div
                  className="absolute"
                  style={{ left: '45.48%', top: '42.78%', width: '50%' }}
                >
                  02 · HEART - Crimson Rose, Dark Plum, Saffron
                </div>
                <div
                  className="absolute"
                  style={{ left: '46.14%', top: '71.67%', width: '48%' }}
                >
                  03 · BASE - Smoked Vanilla, Amberwood, Patchouli
                </div>
              </div>

              {/* Right Bottom Card — BITE ME BUY CONTENT (z-30) */}
              <div
                className="absolute z-30 overflow-hidden"
                style={{
                  left: '52.495%', // 831 / 1583
                  top: '51.613%', // 384 / 744
                  width: '47.505%', // 752 / 1583
                  height: '48.387%', // 360 / 744
                  borderRadius: '3.1586cqw', // 50px
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.12) 48%, rgba(0,0,0,0) 75%)',
                  }}
                />

                <h3
                  className="absolute font-['Montserrat',sans-serif] font-bold text-white uppercase leading-none"
                  style={{
                    left: '10.11%',
                    top: '16.5%',
                    fontSize: '2.274cqw',
                    textShadow: '0 2px 12px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  BITE ME
                </h3>

                <p
                  className="absolute font-['Montserrat',sans-serif] font-normal text-white/95 leading-[1.65]"
                  style={{
                    left: '10.11%',
                    top: '32%',
                    width: '76.73%',
                    fontSize: '0.884cqw',
                    textShadow: '0 1px 10px rgba(0, 0, 0, 0.55)',
                  }}
                >
                  {DESCRIPTION_COPY}
                </p>

                <div
                  className="absolute font-['Montserrat',sans-serif] font-normal text-white leading-none"
                  style={{
                    left: '10.11%',
                    top: '52.5%',
                    fontSize: '1.516cqw',
                    textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  {displayPrice}
                </div>

                {/* Add to cart */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="absolute bg-neutral-600/40 hover:bg-neutral-500/60 active:scale-[0.98] backdrop-blur-xs text-white font-['Montserrat',sans-serif] font-medium transition-all cursor-pointer flex items-center justify-center"
                  style={{
                    left: '10.11%',
                    top: '68.33%',
                    width: '38.30%',
                    height: '15.56%',
                    borderRadius: '1.516cqw',
                    fontSize: '1.137cqw',
                  }}
                >
                  {isAdded ? 'Added ✓' : 'Add to cart'}
                </button>

                {/* Buy Now */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="absolute bg-neutral-600/40 hover:bg-neutral-500/60 active:scale-[0.98] backdrop-blur-xs text-white font-['Montserrat',sans-serif] font-medium transition-all cursor-pointer flex items-center justify-center"
                  style={{
                    left: '50.00%',
                    top: '68.33%',
                    width: '38.30%',
                    height: '15.56%',
                    borderRadius: '1.516cqw',
                    fontSize: '1.137cqw',
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>

          {actionNotice && (
            <div
              role="status"
              className={`max-w-lg mx-auto -mt-8 rounded-2xl px-4 py-3 border flex items-start gap-2.5 text-xs leading-snug ${
                actionNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-700/25 text-emerald-950'
                  : 'bg-[#FAF9F6] border-black/15 text-neutral-800'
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
        </section>

        {/* =========================================================================
            MOBILE & TABLET RESPONSIVE EQUIVALENT (< 1024px)
            ========================================================================= */}
        <section
          aria-label="BITE ME. Product Showcase"
          className="w-full flex flex-col gap-5 lg:hidden"
        >
          {/* Top Banner */}
          <div
            className="relative w-full rounded-[32px] overflow-hidden pt-8 sm:pt-10 px-5 sm:px-8 flex flex-col items-center text-center"
            style={{
              background:
                'linear-gradient(227deg, rgba(0, 0, 0, 0.30) 6%, rgba(255, 255, 255, 0.30) 100%)',
            }}
          >
            <img
              src={SECTION_ASSETS.petals}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none z-20"
            />
            <div className="relative z-30 space-y-2 max-w-md">
              <h2 className="font-['Montserrat',sans-serif] font-bold text-2xl sm:text-3xl text-black leading-tight">
                Built To Leave A Mark.
              </h2>
              <p className="font-['Montserrat',sans-serif] text-xs sm:text-sm text-black/90 leading-relaxed">
                {DESCRIPTION_COPY}
              </p>
            </div>
            <div className="relative w-full mt-4 pt-2 flex justify-center items-end">
              <img
                src={SECTION_ASSETS.cardBottle}
                alt="BITE ME. ruby heart perfume bottle"
                className="relative z-[15] w-[46%] max-w-[230px] h-auto object-contain -mb-[14%] -rotate-[12.35deg] drop-shadow-[0_14px_24px_rgba(30,4,8,0.22)]"
              />
              <img
                src={SECTION_ASSETS.snakeBranch}
                alt="Golden snake coiled around mossy branch and crimson roses"
                className="absolute inset-x-0 bottom-0 w-full h-auto object-cover z-10 pointer-events-none"
              />
            </div>
            <div className="h-14 sm:h-20 w-full shrink-0" />
          </div>

          {/* Left Bottle Card */}
          <div className="w-full rounded-[32px] bg-black p-8 sm:p-12 flex items-center justify-center">
            <img
              src={SECTION_ASSETS.cardBottle}
              alt="CHEM BROS BITE ME. faceted ruby heart bottle"
              className="w-[70%] max-w-[320px] h-auto object-contain"
            />
          </div>

          {/* Scent Notes Card */}
          <div className="w-full rounded-[32px] bg-black p-6 sm:p-8 text-white font-['Montserrat',sans-serif] text-sm sm:text-base space-y-4">
            <p className="leading-snug">
              01 · TOP - Blood Orange, Black Cherry, Pink Pepper
            </p>
            <p className="leading-snug">
              02 · HEART - Crimson Rose, Dark Plum, Saffron
            </p>
            <p className="leading-snug">
              03 · BASE - Smoked Vanilla, Amberwood, Patchouli
            </p>
          </div>

          {/* BITE ME Buy Card */}
          <div className="w-full rounded-[32px] bg-black p-6 sm:p-8 text-white space-y-4">
            <h3 className="font-['Montserrat',sans-serif] text-2xl sm:text-3xl font-bold uppercase leading-none">
              BITE ME
            </h3>
            <p className="font-['Montserrat',sans-serif] text-xs sm:text-sm text-white/90 leading-relaxed">
              {DESCRIPTION_COPY}
            </p>
            <div className="font-['Montserrat',sans-serif] text-xl sm:text-2xl font-normal text-white">
              {displayPrice}
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                className="h-12 sm:h-14 rounded-2xl bg-neutral-600/40 hover:bg-neutral-500/60 active:scale-[0.98] text-white text-sm sm:text-base font-medium font-['Montserrat',sans-serif] transition-all cursor-pointer"
              >
                {isAdded ? 'Added ✓' : 'Add to cart'}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 sm:h-14 rounded-2xl bg-neutral-600/40 hover:bg-neutral-500/60 active:scale-[0.98] text-white text-sm sm:text-base font-medium font-['Montserrat',sans-serif] transition-all cursor-pointer"
              >
                Buy Now
              </button>
            </div>
            {actionNotice && (
              <div
                role="status"
                className={`rounded-2xl px-3.5 py-2.5 border flex items-start gap-2 text-xs leading-snug ${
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
          </div>
        </section>

        {/* =========================================================================
            3. FINAL DROP BANNER
            ========================================================================= */}
        <section className="w-full relative rounded-[28px] sm:rounded-[38px] lg:rounded-[44px] p-[1px] bg-gradient-to-r from-white/20 via-[#e63946]/35 to-white/10 shadow-[0_20px_50px_rgba(24,2,6,0.28)]">
          <div className="relative w-full rounded-[27px] sm:rounded-[37px] lg:rounded-[43px] overflow-hidden bg-[#0c0103] px-6 sm:px-10 lg:px-16 py-10 sm:py-12 lg:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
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
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.14] mix-blend-overlay pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              }}
            />

            <div className="relative z-10 space-y-2.5">
              <div className="flex items-center gap-3 text-[11px] font-['Montserrat',sans-serif] tracking-[0.26em] uppercase text-[#f4a3ac] font-medium">
                <span className="w-7 h-px bg-gradient-to-r from-[#e63946] to-transparent" />
                <span>Limited Edition · Valentine&apos;s Release</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold font-['Montserrat',sans-serif] uppercase tracking-[-0.02em] leading-[1.05] bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
                Reserve Your Bottle Before It&apos;s Gone
              </h2>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 shrink-0">
              <div className="flex items-center gap-5 sm:border-r sm:border-white/15 sm:pr-7">
                <div>
                  <span className="block text-[9px] font-['Montserrat',sans-serif] uppercase tracking-[0.2em] text-white/45">
                    Drop Date
                  </span>
                  <span className="text-sm font-semibold font-['Montserrat',sans-serif] uppercase text-white tracking-wider">
                    Jan 01
                  </span>
                </div>
                <div className="w-px h-7 bg-white/15" />
                <div>
                  <span className="block text-[9px] font-['Montserrat',sans-serif] uppercase tracking-[0.2em] text-white/45">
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
                className="group w-full sm:w-auto px-9 h-12 sm:h-14 rounded-full bg-white hover:bg-[#ffe6e9] active:scale-[0.98] text-black text-xs font-['Montserrat',sans-serif] uppercase tracking-[0.18em] font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 shadow-[0_10px_28px_rgba(230,57,70,0.32)]"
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
