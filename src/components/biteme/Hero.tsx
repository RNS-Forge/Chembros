'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ArrowDownRight } from 'lucide-react'

const DROP_DATE = new Date('2027-01-01T00:00:00+05:30').getTime()

const BG_DESKTOP = '/assets/biteme/desktopbg.png'
const BG_MOBILE = '/assets/biteme/mobilebg.png'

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

// Isolated timer so 1-second ticks never re-render the Hero images
function DropTimer({ variant }: { variant: 'mobile' | 'desktop' }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft)

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const timerUnits = [
    { value: pad(timeLeft.days), label: 'Days' },
    { value: pad(timeLeft.hours), label: 'Hrs' },
    { value: pad(timeLeft.mins), label: 'Min' },
    { value: pad(timeLeft.secs), label: 'Sec' },
  ]

  if (variant === 'mobile') {
    return (
      <div
        role="timer"
        aria-live="off"
        aria-label="Time remaining until drop"
        className="w-full flex items-center justify-center px-4 py-2.5 sm:py-3 rounded-2xl bg-black/50 backdrop-blur-md border border-white/15 font-['Montserrat',sans-serif]"
      >
        {timerUnits.map((unit, idx) => (
          <React.Fragment key={unit.label}>
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="w-px h-6 sm:h-7 bg-white/15 mx-3.5 sm:mx-5"
              />
            )}
            <div className="flex flex-col items-center min-w-[36px] sm:min-w-[44px]">
              <span className="text-lg sm:text-2xl font-semibold text-white tabular-nums tracking-[0.04em] leading-none">
                {unit.value}
              </span>
              <span className="text-[8px] sm:text-[8.5px] uppercase tracking-[0.2em] text-white/55 font-medium mt-1">
                {unit.label}
              </span>
            </div>
          </React.Fragment>
        ))}
      </div>
    )
  }

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label="Time remaining until drop"
      className="flex items-center px-4 py-2.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 font-['Montserrat',sans-serif]"
    >
      {timerUnits.map((unit, idx) => (
        <React.Fragment key={unit.label}>
          {idx > 0 && (
            <span aria-hidden="true" className="w-px h-6 bg-white/15 mx-3" />
          )}
          <div className="flex flex-col items-center min-w-[30px]">
            <span className="text-base font-semibold text-white tabular-nums tracking-[0.04em] leading-none">
              {unit.value}
            </span>
            <span className="text-[8px] uppercase tracking-[0.2em] text-white/55 font-medium mt-1">
              {unit.label}
            </span>
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function Hero() {
  const [entered, setEntered] = useState(false)

  // Smooth mouse parallax refs (desktop only, zero re-renders)
  const wordmarkParallaxRef = useRef<HTMLDivElement | null>(null)
  const branchParallaxRef = useRef<HTMLDivElement | null>(null)
  const bottleParallaxRef = useRef<HTMLDivElement | null>(null)

  const targetMouse = useRef({ x: 0, y: 0 })
  const currentMouse = useRef({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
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
    if (typeof window === 'undefined' || window.innerWidth < 1024) return

    const animate = () => {
      currentMouse.current.x +=
        (targetMouse.current.x - currentMouse.current.x) * 0.06
      currentMouse.current.y +=
        (targetMouse.current.y - currentMouse.current.y) * 0.06

      const { x, y } = currentMouse.current

      if (wordmarkParallaxRef.current) {
        const wx = x * -10
        const wy = y * -6
        wordmarkParallaxRef.current.style.transform = `translate3d(${wx.toFixed(2)}px, ${wy.toFixed(2)}px, 0)`
      }

      if (branchParallaxRef.current) {
        const tx = x * -18
        const ty = y * -8
        branchParallaxRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(1.02)`
      }

      if (bottleParallaxRef.current) {
        const bx = x * 24
        const by = y * 14
        const br = x * 2.2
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

  const scrollToShowcase = () => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024
    const target = document.getElementById(
      isDesktop ? 'biteme-products-desktop-top' : 'biteme-products-mobile'
    )
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section
      id="biteme-hero-section"
      aria-labelledby="biteme-hero-title"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[100svh] lg:h-[100dvh] min-h-[600px] lg:min-h-[620px] bg-[#1C0501] lg:bg-[#1a0204] text-white overflow-x-clip overflow-y-visible flex items-center justify-center z-20 touch-pan-y"
    >
      <style>{`
        @keyframes biteme-orbit-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .biteme-orbit-ring {
          animation: biteme-orbit-spin 16s linear infinite;
          will-change: transform;
        }
        @keyframes biteme-bottle-float {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(10.36deg);
          }
          50% {
            transform: translate3d(0, -10px, 0) rotate(11.6deg);
          }
        }
        .biteme-mobile-float {
          animation: biteme-bottle-float 4.2s ease-in-out infinite;
          will-change: transform;
          backface-visibility: hidden;
        }
      `}</style>

      <h1 id="biteme-hero-title" className="sr-only">
        BITE ME. — CHEM BROS Valentine&apos;s Edition Extrait de Parfum
      </h1>

      {/* Layer 0: Desktop Background Image (GPU-promoted, zero blur cost) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute inset-0 z-0 overflow-hidden pointer-events-none select-none transform-gpu"
        style={{
          background:
            'radial-gradient(60% 70% at 50% 45%, #5d050a 0%, #2b0205 60%, #120102 100%)',
        }}
      >
        <img
          src={BG_DESKTOP}
          alt=""
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="w-full h-full object-cover object-center transform-gpu"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(75% 65% at 50% 48%, rgba(0,0,0,0) 35%, rgba(16,2,3,0.58) 100%)',
          }}
        />
      </div>

      {/* =========================================================================
          MOBILE & TABLET HERO LAYOUT (< 1024px)
          Bottle lifted + branch dropped slightly so the snake head stays visible
          ========================================================================= */}
      <div className="lg:hidden relative z-20 w-full h-full flex flex-col justify-between items-center px-5 pt-[84px] pb-6 sm:px-10 sm:pt-28 sm:pb-10 overflow-hidden bg-[#1C0501] touch-pan-y">
        {/* Layer 0 (Mobile): Dedicated Mobile Background Image */}
        <img
          src={BG_MOBILE}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="pointer-events-none select-none absolute inset-0 z-0 w-full h-full object-cover object-center transform-gpu"
        />

        {/* Mobile Exported Rose Petals */}
        <img
          src="/assets/biteme/mobilepet.webp"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="pointer-events-none select-none absolute inset-0 z-[2] w-full h-full object-cover object-center transform-gpu"
        />

        {/* Mobile Exported Branch & Golden Snake — lowered so the snake head is clear */}
        <img
          src="/assets/biteme/mobiletree.webp"
          alt="Coiled golden serpent over mossy branch and crimson roses"
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          draggable={false}
          className="pointer-events-none select-none absolute inset-x-0 bottom-[-3%] sm:bottom-[-1%] z-[4] w-full h-auto object-contain object-bottom transform-gpu"
        />

        {/* Subtle bottom fade so timer & buttons stay crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] z-[6]"
          style={{
            background:
              'linear-gradient(to top, rgba(28,5,1,0.92) 0%, rgba(28,5,1,0.5) 45%, rgba(28,5,1,0) 100%)',
          }}
        />

        {/* Top + Center Group — shifted slightly upward so bottle clears the snake head */}
        <div className="relative z-10 flex-1 w-full flex flex-col items-center justify-center gap-2 sm:gap-5 -mt-6 sm:-mt-8 min-h-0 pointer-events-none select-none">
          {/* Wordmark */}
          <div className="w-full max-w-[280px] sm:max-w-[420px] flex justify-center shrink-0">
            <img
              src="/assets/biteme/text.png"
              alt="BITE ME."
              width={1514}
              height={504}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              draggable={false}
              className={`w-full h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] transition-opacity duration-[900ms] ease-out ${
                entered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>

          {/* Floating Ruby Heart Bottle + Zero-cost Radial Halo */}
          <div className="relative flex items-center justify-center w-full flex-1 min-h-0 max-h-[240px] sm:max-h-[360px]">
            <div
              aria-hidden="true"
              className="absolute w-[230px] h-[230px] sm:w-[330px] sm:h-[330px] rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(220,38,56,0.34) 0%, rgba(160,16,32,0.12) 42%, rgba(0,0,0,0) 70%)',
              }}
            />
            <img
              id="biteme-hero-bottle-mobile"
              src="/assets/biteme/bottle.png"
              alt="CHEM BROS BITE ME. faceted ruby heart perfume bottle"
              width={543}
              height={534}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              draggable={false}
              className={`relative h-[94%] max-h-[235px] sm:max-h-[350px] w-auto object-contain biteme-mobile-float transition-opacity duration-[900ms] ease-out ${
                entered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Bottom Dock: Scarcity + Timer + Two Action Buttons */}
        <div
          className={`relative z-20 w-full max-w-[380px] sm:max-w-[420px] flex flex-col items-center gap-2.5 sm:gap-3.5 shrink-0 pt-2 transition-opacity duration-[900ms] ease-out ${
            entered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="text-[9.5px] sm:text-[11px] uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold font-['Montserrat',sans-serif] text-center">
            Limited Edition · Only 500 Pieces Left
          </span>

          <DropTimer variant="mobile" />

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={scrollToShowcase}
              className="h-11 sm:h-13 rounded-2xl bg-white/95 hover:bg-white active:scale-[0.98] text-[#1C0501] text-xs sm:text-sm font-semibold font-['Montserrat',sans-serif] transition-transform cursor-pointer shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
            >
              Pre-book Now
            </button>
            <button
              type="button"
              onClick={scrollToShowcase}
              className="h-11 sm:h-13 rounded-2xl bg-white/12 hover:bg-white/20 active:scale-[0.98] backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium font-['Montserrat',sans-serif] transition-transform cursor-pointer"
            >
              Explore
            </button>
          </div>
        </div>
      </div>


      {/* =========================================================================
          DESKTOP HERO STAGE (>= 1024px)
          ========================================================================= */}
      <div className="hidden lg:block relative w-full h-full max-w-[1920px] mx-auto pointer-events-none select-none">
        {/* Layer 1: Centered BITE ME. Wordmark */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[15%] w-[54%] xl:w-[52%] max-w-[880px] h-[38%] z-10">
          <div
            ref={wordmarkParallaxRef}
            className="w-full h-full will-change-transform flex items-center justify-center"
          >
            <img
              src="/assets/biteme/text.png"
              alt="BITE ME."
              width={1514}
              height={504}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              draggable={false}
              className={`w-full h-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)] transition-opacity duration-[1000ms] ease-out ${
                entered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Layer 2: Zoomed Full-Bleed Golden Snake & Roses Branch */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[-16%] xl:bottom-[-19%] w-[130%] xl:w-[126%] max-w-none h-auto z-20">
          <div
            ref={branchParallaxRef}
            className="w-full h-auto will-change-transform origin-bottom flex items-end justify-center"
          >
            <img
              src="/assets/biteme/tree.png"
              alt="Coiled golden serpent over mossy horizontal branch and crimson roses"
              width={2172}
              height={724}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              draggable={false}
              className={`w-full h-auto object-contain object-bottom transition-opacity duration-[1000ms] ease-out ${
                entered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Layer 3: Enlarged Tilted Ruby Heart Bottle + Zero-cost Radial Halo */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[34%] xl:top-[33%] w-[27%] xl:w-[26%] max-w-[460px] aspect-[543/534] z-30">
          <div
            aria-hidden="true"
            className="absolute inset-[-18%] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(220,38,56,0.32) 0%, rgba(160,16,32,0.12) 42%, rgba(0,0,0,0) 70%)',
            }}
          />

          <div
            ref={bottleParallaxRef}
            className="relative w-full h-full will-change-transform origin-center"
          >
            <img
              id="biteme-hero-bottle"
              src="/assets/biteme/bottle.png"
              alt="CHEM BROS BITE ME. faceted ruby heart perfume bottle"
              width={543}
              height={534}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              draggable={false}
              className={`w-full h-full object-contain rotate-[10.36deg] drop-shadow-[0_24px_40px_rgba(0,0,0,0.58)] transition-opacity duration-[1000ms] ease-out ${
                entered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* Layer 4: Rotating Orbital "LIMITED EDITION" Badge + Center Pre-Book Button */}
        <div
          className={`pointer-events-auto absolute right-[6%] top-[24%] z-40 transition-opacity duration-[900ms] ease-out ${
            entered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="relative w-[148px] h-[148px] flex items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full biteme-orbit-ring pointer-events-none"
            >
              <defs>
                <path
                  id="biteme-orbit-path"
                  d="M 80,80 m -62,0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"
                />
              </defs>
              <text
                fill="#FFFFFF"
                fontSize="11.5"
                fontWeight="600"
                letterSpacing="3.4"
                className="font-['Montserrat',sans-serif] uppercase"
              >
                <textPath href="#biteme-orbit-path" startOffset="0%">
                  LIMITED EDITION • LIMITED EDITION •
                </textPath>
              </text>
            </svg>

            <button
              type="button"
              onClick={scrollToShowcase}
              aria-label="Pre-book BITE ME. Limited Edition"
              className="relative w-[82px] h-[82px] rounded-full bg-white/12 hover:bg-white/25 active:scale-95 backdrop-blur-md border border-white/35 text-white font-['Montserrat',sans-serif] font-semibold uppercase tracking-[0.1em] text-[10px] leading-tight flex flex-col items-center justify-center gap-0.5 transition-transform cursor-pointer shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
            >
              <span>Pre-book</span>
              <ArrowDownRight className="w-3 h-3 opacity-80" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Layer 5: Isolated Segmented Glass Countdown + Secondary CTA (bottom-left) */}
        <div
          className={`pointer-events-auto flex absolute left-[5%] bottom-8 z-40 items-center gap-3.5 transition-opacity duration-[900ms] ease-out ${
            entered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <DropTimer variant="desktop" />

          <button
            type="button"
            onClick={scrollToShowcase}
            className="h-[52px] px-5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 backdrop-blur-md border border-white/20 text-[10px] uppercase tracking-[0.18em] text-white font-semibold font-['Montserrat',sans-serif] transition-transform cursor-pointer"
          >
            Explore
          </button>
        </div>
      </div>
    </section>
  )
}
