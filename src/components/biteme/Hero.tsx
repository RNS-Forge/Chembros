'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { getProductsApi } from '../../services/api'
import { trackViewItem } from '../../lib/analytics'
import type { Product } from '../../types'

export default function Hero() {
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [biteMeProduct, setBiteMeProduct] = useState<Product | null>(null)
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'info'
    text: string
  } | null>(null)

  // Sequenced entrance state
  const [entered, setEntered] = useState(false)

  // Smooth mouse parallax + idle loop refs (zero re-renders)
  const petalsRef = useRef<HTMLDivElement | null>(null)
  const treeParallaxRef = useRef<HTMLDivElement | null>(null)
  const bottleParallaxRef = useRef<HTMLDivElement | null>(null)

  const targetMouse = useRef({ x: 0, y: 0 }) // normalized -0.5 to 0.5
  const currentMouse = useRef({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    // Double rAF ensures the initial hidden state paints cleanly before transitioning
    let frame1 = 0
    let frame2 = 0
    frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        setEntered(true)
      })
    })
    return () => {
      cancelAnimationFrame(frame1)
      cancelAnimationFrame(frame2)
    }
  }, [])

  useEffect(() => {
    const startTime = performance.now()

    const animate = (now: number) => {
      const t = (now - startTime) * 0.001 // elapsed seconds

      // Smooth damped lerp toward cursor target
      currentMouse.current.x +=
        (targetMouse.current.x - currentMouse.current.x) * 0.06
      currentMouse.current.y +=
        (targetMouse.current.y - currentMouse.current.y) * 0.06

      const { x, y } = currentMouse.current

      // 1. Petals: continuous organic idle loop + mouse hover drift
      if (petalsRef.current) {
        const idleX = Math.sin(t * 0.75) * 14 + Math.cos(t * 0.4) * 6
        const idleY = Math.cos(t * 0.6) * 10 + Math.sin(t * 0.95) * 5
        const idleR = Math.sin(t * 0.45) * 1.6

        const px = x * -54 + idleX
        const py = y * -36 + idleY
        const pr = x * -4 + idleR
        petalsRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${pr.toFixed(2)}deg)`
      }

      // 2. Tree & Snake (goldenex.png): gentle drift with overscan to hide edge gaps
      if (treeParallaxRef.current) {
        const tx = x * -16
        const ty = y * -10
        const tr = x * -0.9
        treeParallaxRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${tr.toFixed(2)}deg) scale(1.06)`
      }

      // 3. Bottle (opposite/foreground pop on hover)
      if (bottleParallaxRef.current) {
        const bx = x * 28
        const by = y * 20
        const br = x * 3.5
        bottleParallaxRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) rotate(${br.toFixed(2)}deg)`
      }

      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    targetMouse.current = {
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    }
  }

  const handleMouseLeave = () => {
    targetMouse.current = { x: 0, y: 0 }
  }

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
        text: "Valentine's Edition — BITE ME. pre-booking opens January 1st (limited to 500 pieces).",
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
        text: "Valentine's Edition — BITE ME. is not live in the storefront catalog yet. Pre-booking opens January 1st.",
      })
      return
    }
    addToCart(biteMeProduct, 1, true)
    setActionNotice({
      type: 'success',
      text: `${biteMeProduct.name} added to your shopping bag.`,
    })
  }

  return (
    <section
      id="biteme-hero-section"
      aria-labelledby="biteme-hero-title"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[100dvh] bg-white text-black overflow-hidden flex items-center justify-center"
    >
      {/* Fluid Composition Stage */}
      <div className="relative w-full min-h-[100dvh] lg:h-[min(100dvh,56.25vw)] lg:min-h-[620px] flex flex-col justify-between pt-20 pb-8 lg:py-0 overflow-hidden">
        {/* Layer 1: Scattered Crimson Rose Petals (z-0, continuous loop + hover parallax) */}
        <div
          ref={petalsRef}
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 will-change-transform"
        >
          <img
            src="/assets/biteme/peatles.png"
            alt=""
            width={2117}
            height={1191}
            decoding="async"
            draggable={false}
            className={`w-full h-full object-contain scale-[0.94] lg:scale-[0.95] transition-opacity duration-[1600ms] ease-out ${
              entered ? 'opacity-85 lg:opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Layer 2: Aligned max-w-[1583px] Text & Buttons Container (Step 3: slow fade-rise) */}
        <div className="relative z-20 w-full max-w-[1583px] mx-auto px-4 sm:px-6 lg:px-0 lg:h-full flex items-center pointer-events-none">
          <div
            className={`pointer-events-auto w-full lg:w-[36%] lg:max-w-[490px] lg:mt-[6%] flex flex-col items-start gap-5 will-change-transform transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-[1100ms] ${
              entered
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-6'
            }`}
          >
            <h1 id="biteme-hero-title" className="sr-only">
              BITE ME. — CHEM BROS Valentine&apos;s Edition Extrait de Parfum
            </h1>

            <div className="w-full flex flex-col items-start gap-3">
              <img
                src="/assets/biteme/biteme_webp.webp"
                alt="BITE ME."
                width={746}
                height={259}
                decoding="async"
                draggable={false}
                className="w-full max-w-[20rem] sm:max-w-[24rem] lg:max-w-[420px] h-auto aspect-[746/259] object-contain object-left select-none"
              />

              <p
                className="w-full max-w-[28rem] text-black font-normal font-['Montserrat',sans-serif] leading-[1.5] [text-wrap:pretty]"
                style={{
                  fontSize: 'clamp(0.92rem, 0.72rem + 0.45vw, 1.15rem)',
                }}
              >
                Crafted in Madurai at 25% Extrait de Parfum concentration — a little danger, a little obsession, and absolutely no innocence.
              </p>
            </div>

            {/* Outlined Pill Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={handleBuyNow}
                className="min-w-[7.5rem] lg:min-w-[8.25rem] px-6 py-2.5 lg:py-3 rounded-[14px] border border-[#2D2D2D]/70 bg-white/85 backdrop-blur-xs text-[#2D2D2D] hover:bg-[#2D2D2D] hover:text-white active:scale-[0.98] font-medium font-['Montserrat',sans-serif] leading-none transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D2D2D]"
                style={{
                  fontSize: 'clamp(0.85rem, 0.78rem + 0.15vw, 0.95rem)',
                }}
              >
                Buy now
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                className="min-w-[9.5rem] lg:min-w-[10.5rem] px-6 py-2.5 lg:py-3 rounded-[14px] border border-[#2D2D2D]/70 bg-white/85 backdrop-blur-xs text-[#2D2D2D] hover:bg-[#2D2D2D] hover:text-white active:scale-[0.98] font-medium font-['Montserrat',sans-serif] leading-none transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D2D2D]"
                style={{
                  fontSize: 'clamp(0.85rem, 0.78rem + 0.15vw, 0.95rem)',
                }}
              >
                Add to cart
              </button>
            </div>

            {/* Accessible Action Feedback Notice */}
            {actionNotice && (
              <div
                role="status"
                className={`max-w-[30rem] rounded-2xl px-4 py-2.5 border flex items-start gap-2.5 text-sm leading-snug backdrop-blur-xs ${
                  actionNotice.type === 'success'
                    ? 'bg-emerald-50/95 border-emerald-700/30 text-emerald-950'
                    : 'bg-neutral-50/95 border-[#2D2D2D]/25 text-[#2D2D2D]'
                }`}
              >
                {actionNotice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8A111D]" aria-hidden="true" />
                )}
                <span>{actionNotice.text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Layer 3: Botanical Snake Branch & Faceted Ruby Flacon */}
        <div className="relative z-10 mt-6 sm:mt-8 lg:mt-0 w-full aspect-[1503/1080] lg:absolute lg:left-[24%] lg:bottom-0 lg:top-auto lg:w-[82%] lg:h-[100%] pointer-events-none select-none">
          {/* Parallax wrapper for Tree & Snake */}
          <div
            ref={treeParallaxRef}
            className="w-full h-full will-change-transform origin-bottom-right"
          >
            {/* Step 1: Tree & Snake glide in smoothly first */}
            <img
              src="/assets/biteme/goldenex.png"
              alt="Coiled golden serpent over mossy branches and crimson roses"
              width={1503}
              height={1080}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className={`w-full h-full object-contain object-right-bottom block will-change-transform transition-all duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                entered
                  ? 'opacity-100 translate-x-0 scale-100'
                  : 'opacity-0 translate-x-10 scale-[0.98]'
              }`}
            />
          </div>

          {/* Static non-parallaxed anchor used by FullPage single-bottle GSAP flight */}
          <div
            id="biteme-hero-bottle-slot"
            aria-hidden="true"
            className="absolute left-[37%] top-[28%] w-[27%] h-auto aspect-[532/590] pointer-events-none"
          />

          {/* Mobile/tablet only (< 1024px). On desktop, FullPage renders ONE single bottle for all 3 stages */}
          <div
            ref={bottleParallaxRef}
            className="lg:hidden absolute left-[37%] top-[28%] w-[27%] h-auto aspect-[532/590] will-change-transform origin-bottom"
          >
            {/* Step 2: Bottle descends gently from the top and settles */}
            <img
              id="biteme-hero-bottle"
              src="/assets/biteme/bottle_webp.webp"
              alt="CHEM BROS BITE ME. faceted ruby heart perfume bottle"
              width={532}
              height={590}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className={`w-full h-full origin-bottom object-contain drop-shadow-[0_18px_32px_rgba(30,4,8,0.28)] will-change-transform transition-all duration-[1300ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-[600ms] ${
                entered
                  ? 'opacity-100 translate-y-0 rotate-[2deg]'
                  : 'opacity-0 -translate-y-20 -rotate-[4deg]'
              }`}
            />
          </div>
        </div>

        {/* Layer 4: Smooth Bottom White Fade + Subtle Progressive Blur */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-28 sm:h-36 lg:h-44 z-30"
        >
          {/* Soft masked blur to dissolve the hard cut edge of the branch */}
          <div
            className="absolute inset-0 backdrop-blur-[6px]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 75%, black 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, black 75%, black 100%)',
            }}
          />
          {/* Smooth multi-stop white gradient melt */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 38%, rgba(255,255,255,0.75) 72%, rgba(255,255,255,0.96) 90%, #FFFFFF 100%)',
            }}
          />
        </div>
      </div>
    </section>
  )
}
