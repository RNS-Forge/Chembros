'use client'
import { useEffect, useRef, useState } from 'react'

export function extractYouTubeId(url: string): string | null {
  if (!url) return null
  try {
    const trimmed = url.trim()
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed
    const parsed = new URL(trimmed)
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0]
      return id || null
    }
    if (parsed.hostname.includes('youtube.com') || parsed.hostname.includes('youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v')
      if (v) return v
      const parts = parsed.pathname.split('/').filter(Boolean)
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live')
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return parts[embedIdx + 1]
      }
    }
  } catch {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/)
    if (match) return match[1]
  }
  return null
}

interface YouTubeAmbientPlayerProps {
  src: string
  muted: boolean
  title?: string
  coverScale?: number
}

/**
 * Chromeless YouTube ambient player:
 * - Hides YouTube bottom/hover controls and blocks user taps via a z-10 shield
 * - Loops 0.4s BEFORE video end via postMessage so YouTube never shows "More videos" / recommendations
 * - Delays fade-in until playerState === 1 (PLAYING) to hide initial pre-play UI
 */
export default function YouTubeAmbientPlayer({
  src,
  muted,
  title = 'Chembros Film',
  coverScale = 1.14,
}: YouTubeAmbientPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [originParam, setOriginParam] = useState('')
  const prevMutedRef = useRef<boolean>(muted)
  const durationRef = useRef<number>(0)
  const videoId = extractYouTubeId(src)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setOriginParam(window.location.origin)
    }
  }, [])

  useEffect(() => {
    setIframeLoaded(false)
    setIsPlaying(false)
    durationRef.current = 0
  }, [videoId])

  // Fallback: ensure player becomes visible even if postMessage events are throttled
  useEffect(() => {
    if (!iframeLoaded || isPlaying) return
    const timer = setTimeout(() => setIsPlaying(true), 2200)
    return () => clearTimeout(timer)
  }, [iframeLoaded, isPlaying])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes('youtube')) return
      const win = iframeRef.current?.contentWindow
      if (!win || event.source !== win) return

      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
        if (data?.event !== 'infoDelivery' || !data?.info) return

        const info = data.info
        if (typeof info.duration === 'number' && info.duration > 0) {
          durationRef.current = info.duration
        }

        // Fade in once actual video playback begins
        if (info.playerState === 1) {
          setIsPlaying(true)
        }

        // Seek back to 0 right before the video ends so YouTube NEVER triggers
        // the end-screen recommended videos overlay
        const dur = durationRef.current
        if (
          (dur > 1 && typeof info.currentTime === 'number' && info.currentTime >= dur - 0.4) ||
          info.playerState === 0
        ) {
          win.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }), '*')
          win.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: '' }), '*')
        }
      } catch {}
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  useEffect(() => {
    if (prevMutedRef.current === muted) return
    prevMutedRef.current = muted
    const win = iframeRef.current?.contentWindow
    if (!win || !iframeLoaded) return
    try {
      win.postMessage(JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: '' }), '*')
    } catch {}
  }, [muted, iframeLoaded])

  if (!videoId) return null

  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    controls: '0',
    disablekb: '1',
    fs: '0',
    iv_load_policy: '3',
    cc_load_policy: '0',
    modestbranding: '1',
    rel: '0',
    playsinline: '1',
    enablejsapi: '1',
  })
  if (originParam) {
    params.set('origin', originParam)
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`
  const pct = Math.round(coverScale * 100)

  return (
    <div
      className="absolute inset-0 w-full h-full overflow-hidden bg-neutral-900 select-none pointer-events-none"
      style={{ containerType: 'size' }}
    >
      <iframe
        key={videoId}
        ref={iframeRef}
        src={embedUrl}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        tabIndex={-1}
        aria-hidden="true"
        onLoad={() => {
          setIframeLoaded(true)
          const win = iframeRef.current?.contentWindow
          if (win) {
            try {
              win.postMessage(JSON.stringify({ event: 'listening', id: videoId }), '*')
            } catch {}
          }
        }}
        style={{
          width: `max(${pct}cqw, calc(${pct}cqh * 16 / 9))`,
          height: `max(${pct}cqh, calc(${pct}cqw * 9 / 16))`,
        }}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-0 pointer-events-none select-none transition-opacity duration-500 ${
          isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {/* Transparent shield blocks clicks/taps so YouTube never shows hover/pause overlays */}
      <div className="absolute inset-0 z-10 pointer-events-auto bg-transparent" aria-hidden="true" />
    </div>
  )
}
