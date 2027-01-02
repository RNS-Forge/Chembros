'use client'

import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { SHOW_BITE_ME_10ML } from '../lib/product-options'

export default function NewLaunchBanner() {
  return (
    <section
      aria-label="New Launch: BITE ME."
      className="w-full flex justify-center items-center select-none pt-6 sm:pt-10 lg:pt-12 pb-2 sm:pb-4 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 font-['Montserrat',sans-serif]"
    >
      <Link
        to="/bite-me"
        className="group relative w-full max-w-[1583px] rounded-[24px] sm:rounded-[32px] lg:rounded-[36px] overflow-hidden bg-[#1C0501] border border-white/10 shadow-[0_18px_48px_rgba(28,5,1,0.38)] hover:border-[#f4a3ac]/30 hover:shadow-[0_24px_60px_rgba(120,16,28,0.35)] transition-all duration-500 active:scale-[0.995]"
      >
        {/* Subtle Crimson Background Image */}
        <img
          src="/assets/biteme/desktopbg.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-50 group-hover:scale-[1.03] transition-transform duration-700 ease-out"
        />

        {/* Editorial Readability Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(28,5,1,0.95) 0%, rgba(28,5,1,0.78) 48%, rgba(68,8,16,0.52) 100%)',
          }}
        />

        {/* Subtle BITE ME. Petals Texture on the Right */}
        <img
          src="/assets/biteme/section/peatle.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none select-none absolute -right-10 -top-10 w-[340px] sm:w-[460px] h-auto object-contain opacity-30 group-hover:opacity-45 transition-opacity duration-500"
        />

        {/* Soft Zero-cost Crimson Radial Glow behind Bottle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] sm:right-[14%] top-1/2 -translate-y-1/2 w-[220px] h-[220px] sm:w-[300px] sm:h-[300px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(220,38,56,0.32) 0%, rgba(160,16,32,0.10) 45%, rgba(0,0,0,0) 72%)',
          }}
        />

        {/* Content Row */}
        <div className="relative z-10 flex items-center justify-between gap-4 sm:gap-8 px-5 py-6 sm:px-10 sm:py-7 lg:px-14 lg:py-8">
          {/* Left Editorial Block */}
          <div className="flex flex-col items-start min-w-0 flex-1 space-y-2.5 sm:space-y-3">
            <span className="text-[8px] sm:text-[10.5px] uppercase tracking-[0.22em] text-[#f4a3ac] font-semibold">
            VALENTINE’S LIMITED EDITION 2027
            </span>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <img
                src="/assets/biteme/text.png"
                alt="BITE ME."
                width={1514}
                height={504}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-8 sm:h-11 lg:h-[52px] w-auto object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.6)]"
              />
              <span
                aria-hidden="true"
                className="hidden sm:block w-px h-7 bg-white/20"
              />
              <span className="hidden sm:inline text-white/65 text-xs font-medium tracking-[0.06em] uppercase">
                {SHOW_BITE_ME_10ML ? '50 ml & 10 ml' : '50 ml'}
              </span>
            </div>

            <p className="text-[#D1D0D1]/80 text-xs sm:text-sm font-normal leading-relaxed max-w-lg">
             Pre-book your Valentine&apos;s Edition BITE ME. Extrait de Parfum now to lock in priority dispatch before the drop sells out.
            </p>
          </div>

          {/* Right Bottle Showcase + Crisp Ivory CTA */}
          <div className="flex items-center gap-4 sm:gap-6 lg:gap-10 shrink-0">
            <img
              src="/assets/biteme/bottle.png"
              alt="BITE ME. ruby heart perfume bottle"
              width={543}
              height={534}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-20 sm:h-24 md:h-28 lg:h-[118px] w-auto object-contain rotate-[10deg] group-hover:rotate-[6deg] group-hover:-translate-y-1 transition-transform duration-500 ease-out drop-shadow-[0_18px_30px_rgba(0,0,0,0.68)]"
            />

            <span className="hidden sm:inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#F4F1EE] text-[#1C0501] text-xs lg:text-sm font-semibold tracking-[0.02em] whitespace-nowrap shadow-[0_10px_26px_rgba(0,0,0,0.35)] group-hover:bg-white transition-colors">
              <span>Pre-book</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
            </span>
          </div>
        </div>
      </Link>
    </section>
  )
}
