import { useState, useEffect, useRef, useCallback } from 'react'

// Banner art is pre-normalised by scripts/normalize-banners.js:
//   desktop → 1920×823 (21:9), mobile → 1080×1920 (9:16)
// so every slide fills the stage edge-to-edge with no cropping or stretching.
// Each entry ships as AVIF / WebP / JPG; the <picture> element picks the best.
const BANNERS = [
  { base: '/banners/banner-01', alt: "T-Rex — India's first 7-in-1 natural liquid. Himalayan Shilajit + 6 Ayurvedic herbs. Buy now ₹1,999." },
  { base: '/banners/banner-02', alt: 'T-Rex 7-in-1 natural liquid — for men who choose to be dangerous. 12,400+ verified buyers.' },
  { base: '/banners/banner-03', alt: 'The Rare Herb Series — Liver Detox, Black Maca, Cordyceps, Royal Jelly, Tongkat Ali. Sourced from the wild, built for performance.' },
  { base: '/banners/banner-04', alt: "Nature's most potent androgens — Royal Jelly, Tongkat Ali, Black Maca. Explore the Rare Herb Series." },
  { base: '/banners/banner-05', alt: 'T-Rex — sourced from the rarest corners of the earth.' },
]

const DSK = { w: 1920, h: 823 }
const MOB = { w: 1080, h: 1920 }
const AUTO_MS = 4500

function BannerPicture({ base, alt, eager }) {
  return (
    <picture>
      <source media="(max-width: 767px)" type="image/avif" srcSet={`${base}-mob.avif`} />
      <source media="(max-width: 767px)" type="image/webp" srcSet={`${base}-mob.webp`} />
      <source media="(max-width: 767px)" srcSet={`${base}-mob.jpg`} width={MOB.w} height={MOB.h} />
      <source type="image/avif" srcSet={`${base}-dsk.avif`} />
      <source type="image/webp" srcSet={`${base}-dsk.webp`} />
      <img
        src={`${base}-dsk.jpg`}
        alt={alt}
        width={DSK.w}
        height={DSK.h}
        className="absolute inset-0 w-full h-full object-cover object-center"
        loading={eager ? 'eager' : 'lazy'}
        fetchpriority={eager ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
      />
    </picture>
  )
}

export default function BannerCarousel({ slides, autoMs = AUTO_MS }) {
  const items = slides ? slides.map((i) => BANNERS[i]).filter(Boolean) : BANNERS
  const [active, setActive] = useState(0)
  const timerRef = useRef(null)
  const touchStartX = useRef(null)

  const go = useCallback((idx) => {
    setActive((idx + items.length) % items.length)
  }, [items.length])

  const restart = useCallback(() => {
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => setActive((p) => (p + 1) % items.length), autoMs)
  }, [items.length, autoMs])

  useEffect(() => {
    restart()
    return () => clearInterval(timerRef.current)
  }, [restart])

  const prev = () => { go(active - 1); restart() }
  const next = () => { go(active + 1); restart() }

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 40) { dx < 0 ? next() : prev() }
    touchStartX.current = null
  }

  return (
    <div
      className="relative w-full overflow-hidden select-none bg-ink"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="Primal Nutrition banners"
    >
      {/* Stage — aspect ratio matches the normalised art exactly, so the
          image never has to crop or letterbox at runtime. */}
      <div className="relative w-full aspect-[9/16] md:aspect-[21/9]">
        {items.map((b, i) => (
          <div
            key={b.base}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              i === active ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={i !== active}
          >
            <BannerPicture base={b.base} alt={b.alt} eager={i === 0} />
          </div>
        ))}
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={prev}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white transition"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button
        onClick={next}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white transition"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
        {items.map((b, i) => (
          <button
            key={b.base}
            onClick={() => { go(i); restart() }}
            aria-label={`Go to banner ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === active ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
