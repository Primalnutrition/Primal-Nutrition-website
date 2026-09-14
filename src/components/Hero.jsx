import { useEffect, useRef, useState } from 'react'
import Picture from './Picture.jsx'
import { useCart } from '../context/CartContext.jsx'
import { PROOF, OFFER } from '../data/proof.js'

/* Homepage hero.
   First screen answers the three questions cold traffic has:
   what is it, how much is it, why should I trust you.
   The manifesto headline stays — it is the brand — but it now sits next to
   the product name, the price and the proof instead of replacing them.

   Background film only loads on large screens (most Indian paid traffic is
   4G Android, and a 5MB mp4 before the CTA is a leak, not a feature). */
const FILM_POSTER = '/brand/primal-montage-poster.webp'
const FILM_SRC = '/brand/primal-montage.mp4'
const REEL_SRC = '/brand/trex-reel-final.mp4'

export default function Hero() {
  const { addToCart } = useCart()
  const [showFilm, setShowFilm] = useState(false)
  const [reelOpen, setReelOpen] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    const apply = () => setShowFilm(mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  const rupee = (n) => `₹${n.toLocaleString('en-IN')}`

  return (
    <section className="relative overflow-hidden bg-ink pt-24 lg:pt-32 pb-14 lg:pb-20">
      {/* Backdrop — poster everywhere, film on desktop */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <img src={FILM_POSTER} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40 lg:opacity-60" loading="eager" decoding="async" />
        {showFilm && (
          <video
            src={FILM_SRC}
            poster={FILM_POSTER}
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/70" />
        <div className="absolute -top-40 right-[-10%] w-[640px] h-[640px] rounded-full bg-amber/15 blur-[160px]" />
      </div>

      <div className="container-x relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Copy */}
          <div className="lg:col-span-7">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em] flex items-center gap-3">
              <span className="inline-block w-2 h-2 rounded-full bg-gradient-primal animate-shimmer" />
              T-Rex · India's first 7-in-1 natural liquid
            </div>

            <h1 className="font-display uppercase leading-[0.9] tracking-tight text-[3.6rem] sm:text-7xl lg:text-[6.75rem] mb-6">
              Built for the<br />
              men India<br />
              <span className="text-shimmer">forgot to make.</span>
            </h1>

            <p className="text-lg lg:text-xl text-bone/75 max-w-xl leading-relaxed mb-8">
              <span className="text-bone font-semibold">Himalayan Shilajit + 6 Ayurvedic herbs</span> in one {OFFER.size} liquid.
              Strength, testosterone and recovery support — a licensed Ayurvedic medicine, lab-tested every batch, no stimulants.
            </p>

            {/* Price + CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <button
                onClick={() => addToCart('trex-liquid', 'trex-1', 1, true)}
                className="btn-primary text-base"
              >
                Buy T-Rex — {rupee(OFFER.price)}
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/></svg>
              </button>
              <a href="#formula" className="btn-ghost text-base">See what's inside</a>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] uppercase tracking-[0.18em] font-brand text-bone/55 mb-10">
              <span className="text-bone/85">
                {rupee(OFFER.price)} <span className="line-through text-bone/35 ml-1">{rupee(OFFER.compareAt)}</span>
              </span>
              <Dot />
              <span>{OFFER.size} · {OFFER.servings} servings</span>
              <Dot />
              <span>COD available</span>
              <Dot />
              <span>Free shipping</span>
            </div>

            {/* Trust row */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 border-t border-bone/10 pt-6 max-w-2xl">
              <Trust value={PROOF.buyersLabel} label="Verified buyers" />
              <Trust value={`${PROOF.rating} ★`} label="Average rating" />
              <Trust value="3rd-party" label="Lab-tested batches" />
              <Trust value={`Ayush ${PROOF.licence}`} label="Mfg. licence" />
            </dl>
          </div>

          {/* Product */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-[420px] lg:max-w-none">
              <div className="absolute inset-x-6 top-10 bottom-0 rounded-[2rem] bg-amber/25 blur-3xl" aria-hidden="true" />
              <div className="relative rounded-[1.75rem] overflow-hidden border border-bone/10 bg-ink-800/70 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
                <Picture
                  src="/products/trex-v2-01.png"
                  alt="T-Rex 500ml liquid — Himalayan Shilajit + 6 Ayurvedic herbs"
                  width={1122}
                  height={1402}
                  className="w-full h-auto block max-h-[440px] sm:max-h-[520px] lg:max-h-none object-cover"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  draggable={false}
                />
                <button
                  onClick={() => setReelOpen(true)}
                  className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-ink/80 backdrop-blur-md border border-bone/15 px-4 py-2 text-[11px] uppercase tracking-[0.2em] font-brand font-semibold text-bone hover:border-amber hover:text-amber transition"
                >
                  <span className="w-5 h-5 rounded-full bg-amber text-ink flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 ml-0.5" viewBox="0 0 20 20" fill="currentColor"><path d="M6 4l10 6-10 6z"/></svg>
                  </span>
                  Watch the film · 60s
                </button>
                <span className="absolute top-4 right-4 rounded-full bg-amber text-ink text-[10px] uppercase tracking-[0.2em] font-brand font-bold px-3 py-1.5">
                  {OFFER.flavour} · {OFFER.size}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {reelOpen && <ReelModal onClose={() => setReelOpen(false)} />}
    </section>
  )
}

function Dot() {
  return <span className="w-1 h-1 rounded-full bg-bone/25" aria-hidden="true" />
}

function Trust({ value, label }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.22em] text-bone/45 font-brand mb-1">{label}</dt>
      <dd className="font-display text-2xl leading-none text-bone">{value}</dd>
    </div>
  )
}

/* Full-screen brand film. Opened on demand — never autoplays over the page. */
function ReelModal({ onClose }) {
  const videoRef = useRef(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    videoRef.current?.play().catch(() => {
      // Autoplay with sound can be blocked — fall back to muted.
      if (videoRef.current) { videoRef.current.muted = true; setMuted(true); videoRef.current.play().catch(() => {}) }
    })
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  return (
    <div className="fixed inset-0 z-[60] bg-ink animate-fade-up" role="dialog" aria-label="T-Rex brand film">
      <video ref={videoRef} src={REEL_SRC} loop playsInline muted={muted} preload="auto" poster="/products/trex-liquid-01.webp" className="w-full h-full object-cover" />
      <button onClick={onClose} aria-label="Close video" className="absolute top-6 left-6 w-12 h-12 rounded-full bg-ink/70 backdrop-blur-md border border-bone/20 flex items-center justify-center text-bone hover:bg-amber hover:text-ink transition">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
      <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="absolute top-6 right-6 px-4 h-12 rounded-full bg-ink/70 backdrop-blur-md border border-amber/30 flex items-center justify-center text-bone text-xs uppercase tracking-widest font-brand hover:bg-amber hover:text-ink transition">
        {muted ? 'Unmute' : 'Mute'}
      </button>
    </div>
  )
}
