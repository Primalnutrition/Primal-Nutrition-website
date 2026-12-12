import { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { usePage } from '../context/RouterContext.jsx'
import { productById } from '../data/products.js'
import { BENEFIT_ICONS } from '../lib/benefitIcons.jsx'
import { track } from '../lib/metaPixel.js'
import Picture from './Picture.jsx'
import Footer from './Footer.jsx'
import { reviews as testimonials } from './Reviews.jsx'

/*
 * Light (cream / white) product page, used for products with `theme: 'light'`
 * (currently MAMMOTH Cream of Rice). The rest of the site stays dark; this page
 * opens with a black band so the transparent site header stays readable, then
 * switches to a warm cream canvas with black type and the pouch's coral accent.
 *
 * Every number on this page comes from product.pdp, which is copied from the
 * printed pouch. Do not add claims here that are not on the label.
 */

// Default palette = MAMMOTH (coral pouch). A product can override any key with
// pdp.palette (e.g. PROTON uses its royal blue). Values are exposed as CSS
// variables on the page root so every section, including sub-components, follows.
const PALETTE = {
  page: '#FAF6F1',      // warm off-white canvas
  card: '#F1E7DC',      // cream image card
  line: '#E6DCD0',
  muted: '#6B6259',
  acc: '#EC7747',       // pouch accent colour
  acc2: '#E2683A',
  acc3: '#D9592A',
  acc4: '#C4501E',
  acc5: '#B8451A',
  tint: '#FCE0D4',      // section wash
  tint2: '#FFF6F0',
  tint3: '#FDEDE4',     // icon chips
  tint4: '#FFF1EA',     // FAQ wash
  tint5: '#FFF3EC',
  tint6: '#F6AE8F',
  select: '#FFF8F3',    // selected pack row
  onAcc: '#FFE3D6',     // eyebrow text on accent backgrounds
  glow: 'rgba(236,119,71,0.55)',
  shadow: 'rgba(120,40,10,0.5)',
  pop: '#FDEDE4',       // badge / highlight fill (PROTON: pouch butter-cream)
  popSoft: '#FFF6F0',
}
const paletteVars = (over = {}) =>
  Object.fromEntries(Object.entries({ ...PALETTE, ...over }).map(([k, v]) => [`--lp-${k}`, v]))

const C = {
  page: 'var(--lp-page)',
  card: 'var(--lp-card)',
  line: 'var(--lp-line)',
  ink: 'var(--lp-ink, #141414)',
  muted: 'var(--lp-muted)',
  coral: 'var(--lp-acc)',
}

const TRUST_ICONS = {
  fssai: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  factory: <><path d="M3 21V10l5 3V10l5 3V7l8 4v10H3Z" /><path d="M7 17h2M12 17h2M17 17h1" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" /></>,
}

const PREPAID_SAVING = 200 // mirrors the site-wide prepaid discount shown on every PDP

export default function LightProductDetail({ productId }) {
  const product = productById(productId)
  const { addToCart } = useCart()
  const { navigate } = usePage()
  const [idx, setIdx] = useState(0)
  const [qty, setQty] = useState(1)
  const [showPanel, setShowPanel] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [adding, setAdding] = useState(false)
  const [showBar, setShowBar] = useState(false)
  const [variantId, setVariantId] = useState(product?.variants[0]?.id)
  const [zoomAt, setZoomAt] = useState(null) // gallery index open in the full-screen viewer
  const swipe = useRef(null)

  const comingSoon = !!product?.comingSoon
  const variant = product?.variants.find((v) => v.id === variantId) || product?.variants[0]
  const pdp = product?.pdp || {}
  const quotes = pdp.testimonials || (pdp.showTestimonials ? testimonials : [])
  const gallery = product?.gallery?.length ? product.gallery : [product?.image]
  const servings = product?.servings || 33
  // Where the coming-soon state sends people (defaults to MAMMOTH's live flavour).
  const fallback = pdp.comingSoonFallback || { id: 'mammoth-cream-of-rice', label: 'Shop Hazelnut Praline Tart' }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setIdx(0)
    setVariantId(product?.variants[0]?.id)
    if (!product || product.comingSoon) return
    track('ViewContent', {
      content_ids: [variant?.id || product.id],
      content_type: 'product',
      value: variant?.price,
      currency: 'INR',
    })
  }, [productId])

  // Warm the rest of the gallery so thumbnails switch instantly, and use the
  // product's own tab icon while its page is open.
  useEffect(() => {
    const warm = (src) => {
      if (!src) return null
      const im = new Image()
      im.decoding = 'async'
      im.src = src.replace(/\.(png|jpe?g)$/i, '.avif')
      return im
    }
    const imgs = (gallery || []).slice(1).map(warm)
    // The sideways sliders (ingredients, five ways) sit off screen, so lazy
    // loading only starts them when someone scrolls there. Fetch them early,
    // once the first screen has finished loading.
    const later = [
      ...(pdp.inside?.items || []).map((it) => it.image),
      ...(pdp.ways?.items || []).map((it) => it.image),
      ...(pdp.process?.items || []).map((it) => it.image),
      pdp.training?.image,
      ...Object.values(pdp.aplus || {}).map((a) => a?.src),
      ...(pdp.recipes?.items || []).map((it) => it.image),
    ].filter(Boolean)
    const run = () => later.forEach((src) => imgs.push(warm(src)))
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200))
    const start = () => idle(run)
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    const link = document.querySelector('link[rel="icon"]')
    const prev = link?.getAttribute('href')
    if (link && pdp.favicon) { link.setAttribute('href', pdp.favicon); link.setAttribute('type', 'image/png') }
    return () => {
      window.removeEventListener('load', start)
      imgs.length = 0
      if (link && pdp.favicon && prev) { link.setAttribute('href', prev); link.setAttribute('type', 'image/svg+xml') }
    }
  }, [productId])

  // Benefit cards light up one at a time as they pass the middle of the screen.
  useEffect(() => {
    const cards = document.querySelectorAll('[data-litcard]')
    if (!cards.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => (e.isIntersecting ? e.target.setAttribute('data-lit', '') : e.target.removeAttribute('data-lit'))),
      { rootMargin: '-42% 0px -42% 0px' },
    )
    cards.forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [productId])

  useEffect(() => {
    const onScroll = () => setShowBar(!comingSoon && window.scrollY > 760)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!product) return null

  const add = () => {
    if (comingSoon) return
    setAdding(true)
    addToCart(product.id, variant.id, qty, true)
    setTimeout(() => setAdding(false), 900)
  }
  const price = (n) => `₹${n.toLocaleString('en-IN')}`
  const go = (d) => setIdx((i) => (i + d + gallery.length) % gallery.length)

  return (
    <div style={{ ...paletteVars(pdp.palette), background: C.page, color: C.ink }} className={`font-sans ${pdp.wide ? 'lp-wide' : ''} ${comingSoon ? '' : 'pb-24'}`}>
      {/* Black band behind the fixed site header + announcement strip */}
      <div className="bg-[#0A0A0A] text-white">
        <div className="h-16 lg:h-20" />
        <div style={{ background: C.coral }}>
          <div className="container-x py-2.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[12px] sm:text-[13px] font-brand font-semibold tracking-wide">
            <span>Free pan-India shipping</span>
            <span className="hidden sm:inline text-white/30">|</span>
            <span>Pay online &amp; save {price(PREPAID_SAVING)}</span>
            <span className="hidden sm:inline text-white/30">|</span>
            <span>Cash on delivery available</span>
          </div>
        </div>
      </div>

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className={pdp.heroDark ? 'lp-hero-dark' : ''} style={pdp.heroDark ? undefined : { background: 'linear-gradient(180deg, #FFFFFF 0%, var(--lp-tint2) 45%, var(--lp-tint) 100%)' }}>
      <div className="container-x pt-8 lg:pt-12 pb-16">
        <div className="text-[12px] mb-6" style={{ color: C.muted }}>
          <button onClick={() => navigate('home')} className="hover:underline">Home</button>
          <span className="mx-2">/</span>
          <button onClick={() => navigate('shop')} className="hover:underline">Shop</button>
          <span className="mx-2">/</span>
          <span style={{ color: C.ink }}>{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-start">
          {/* Gallery */}
          <div className="relative min-w-0 flex flex-col-reverse gap-4 lg:block lg:pl-[104px] lg:sticky lg:top-24">
            <div className="min-w-0 flex lg:flex-col gap-3 overflow-x-auto pb-1 lg:pb-0 lg:absolute lg:left-0 lg:top-0 lg:bottom-0 lg:w-[92px] lg:overflow-x-hidden lg:overflow-y-auto [scrollbar-width:thin]">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setIdx(i)}
                  aria-label={`Image ${i + 1}`}
                  className={`shrink-0 w-[68px] h-[68px] lg:w-[84px] lg:h-[84px] rounded-2xl overflow-hidden border-2 transition ${i === idx ? 'lp-sel border-[#141414]' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  style={{ background: C.card }}
                >
                  <Picture src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <div
              className="relative w-full min-w-0 rounded-[28px] overflow-hidden aspect-square touch-pan-y"
              style={{ background: C.card }}
              onTouchStart={(e) => { swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
              onTouchEnd={(e) => {
                const s0 = swipe.current
                swipe.current = null
                if (!s0) return
                const dx = e.changedTouches[0].clientX - s0.x
                const dy = e.changedTouches[0].clientY - s0.y
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
              }}
            >
              <button type="button" onClick={() => setZoomAt(idx)} aria-label="Open image full screen" className="block w-full h-full cursor-zoom-in">
                <Picture
                  src={gallery[idx]}
                  alt={`${product.name} ${product.subtitle}`}
                  className="w-full h-full object-cover"
                  loading="eager"
                  fetchPriority="high"
                  draggable={false}
                />
              </button>
              <span aria-hidden="true" className="absolute bottom-4 left-4 w-9 h-9 rounded-full bg-white/90 text-[#141414] shadow-sm flex items-center justify-center pointer-events-none">
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.8-4.8M10.5 7.5v6M7.5 10.5h6" /></svg>
              </span>
              {product.badge && idx === 0 && (
                <span className="absolute top-4 left-4 text-[11px] font-brand font-bold uppercase tracking-widest text-white rounded-full px-3 py-1" style={{ background: C.coral }}>
                  {product.badge}
                </span>
              )}
              <button onClick={() => go(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#141414] shadow flex items-center justify-center hover:bg-white">‹</button>
              <button onClick={() => go(1)} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#141414] shadow flex items-center justify-center hover:bg-white">›</button>
              <span className="lp-card absolute bottom-4 right-4 text-[13px] font-brand font-semibold bg-white/95 rounded-full px-3.5 py-1.5 shadow-sm">
                {idx + 1} <span style={{ color: C.muted }}>/ {gallery.length}</span>
              </span>
            </div>
          </div>

          {/* Buy box */}
          <div className="min-w-0">
            <div className="flex items-center gap-3 text-[12px] font-brand font-bold uppercase tracking-[0.25em]" style={{ color: C.muted }}>
              <span className="w-6 h-[2px]" style={{ background: C.muted }} />
              {pdp.eyebrow}
            </div>
            {pdp.wordmark ? (
              <h1 className="mt-4">
                <Picture src={pdp.wordmark} alt={product.name} className="block w-full max-w-[440px] h-auto drop-shadow-[0_6px_0_rgba(8,32,90,0.45)]" />
              </h1>
            ) : (
              <h1 className="font-display text-[64px] sm:text-[84px] leading-[0.9] tracking-tight mt-3">{product.name}</h1>
            )}
            <div className={`font-display text-[26px] sm:text-[30px] leading-none ${pdp.wordmark ? 'mt-4' : 'mt-1'}`} style={{ color: 'var(--lp-accText, var(--lp-acc))' }}>{product.subtitle}</div>

            {comingSoon ? (
              <div className="mt-6 inline-flex items-center gap-3 rounded-full px-5 py-3 text-white font-brand font-bold uppercase tracking-[0.18em] text-[14px]" style={{ background: C.coral }}>
                Coming soon
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline gap-3 mt-6">
                  <span className="text-[38px] font-brand font-extrabold leading-none">{price(variant.price)}</span>
                  {variant.compareAt && (
                    <span className="text-lg line-through" style={{ color: C.muted }}><span className="text-[12px] font-brand font-bold uppercase tracking-wider mr-1.5 no-underline inline-block">MRP</span>{price(variant.compareAt)}</span>
                  )}
                  {variant.save && (
                    <span className="text-[12px] font-brand font-bold rounded-full px-2.5 py-1" style={{ background: 'var(--lp-chip, var(--lp-acc))', color: 'var(--lp-chipText, #fff)' }}>{variant.save}</span>
                  )}
                </div>
                {pdp.priceNote && (
                  <div className="mt-4 inline-block max-w-full rounded-xl overflow-hidden shadow-[0_8px_18px_-10px_rgba(0,0,0,0.5)]">
                    <div className="lp-stripes h-2.5" />
                    <div className="px-4 py-2 text-[12.5px] sm:text-[13px] font-brand font-extrabold uppercase tracking-wide" style={{ background: 'var(--lp-pop)', color: 'var(--lp-acc5)' }}>
                      {pdp.priceNote}
                    </div>
                  </div>
                )}
                <div className="text-[13px] font-brand font-semibold mt-2" style={{ color: 'var(--lp-accText, var(--lp-acc))' }}>
                  {servings * (variant.units || 1)} servings · {price(Math.round(variant.price / (servings * (variant.units || 1))))} per serving
                </div>
                <div className="text-[12px] mt-0.5" style={{ color: C.muted }}>MRP inclusive of all taxes · {variant.sub}</div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px] font-semibold">
                  <span>✓ Cash on delivery</span>
                  <span>✓ Free shipping</span>
                  <span>✓ Ships in 24 h</span>
                </div>
                {/* Phones: the full purchase card sits a few screens down, so offer the order button right here. */}
                <button
                  onClick={add}
                  className="lg:hidden mt-4 w-full rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.15em] text-[15px] py-4 hover:bg-black transition"
                >
                  {adding ? '✓ Added' : `Add to cart · ${price(variant.price * qty)}`}
                </button>
              </>
            )}

            <p className="text-[18px] leading-relaxed mt-5" style={{ color: 'var(--lp-body, #3B3631)' }}>{pdp.heroClaim}</p>

            {pdp.heroIcons && (
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 border-y" style={{ borderColor: 'var(--lp-rule, var(--lp-line))' }}>
                {pdp.heroIcons.map((h, n) => (
                  <div key={h.label} className={`py-4 px-2 text-center ${n % 2 ? 'border-l' : ''} ${n > 1 ? 'border-t sm:border-t-0' : ''} ${n > 0 ? 'sm:border-l' : ''}`} style={{ borderColor: 'var(--lp-rule, var(--lp-line))' }}>
                    <Hex name={h.icon} fancy className="mx-auto w-[60px] h-[60px]" />
                    <div className="text-[13.5px] font-brand font-bold mt-2 leading-tight">{h.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Flavour */}
            {pdp.flavour && (
              <div className="mt-7">
                <div className="text-[13px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.muted }}>
                  Flavour: <span style={{ color: C.ink }}>{pdp.flavour}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-4">
                  {(pdp.flavours || [{ id: product.id, label: pdp.flavour, image: product.image }]).map((f) => {
                    const active = f.id === product.id
                    return (
                      <button
                        key={f.id}
                        onClick={() => !active && productById(f.id) && navigate('product', { id: f.id })}
                        aria-label={`${f.label}${f.comingSoon ? ' (coming soon)' : ''}`}
                        aria-pressed={active}
                        className="inline-flex flex-col items-center"
                      >
                        <div className={`relative w-[92px] h-[92px] rounded-2xl overflow-hidden border-2 transition ${active ? 'lp-sel border-[#141414]' : 'border-transparent opacity-80 hover:opacity-100 hover:border-[#141414]/40'}`} style={{ background: C.card }}>
                          {f.image
                            ? <Picture src={f.image} alt={f.label} className="w-full h-full object-cover" />
                            : <span className="absolute inset-0 flex items-center justify-center pb-4 font-display text-[30px] text-white/95" style={{ background: f.swatch }}>{f.label.split(' ').map((w) => w[0]).join('').slice(0, 3)}</span>}
                          {active && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#141414] text-white text-[11px] flex items-center justify-center">✓</span>}
                          {f.comingSoon && (
                            <span className="absolute inset-x-0 bottom-0 bg-[#141414]/85 text-white text-[9px] font-brand font-bold uppercase tracking-[0.15em] py-1 text-center">Coming soon</span>
                          )}
                        </div>
                        <div className="text-[13px] font-semibold mt-2 text-center max-w-[110px] leading-tight">{f.label}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Stats bar + nutrition toggle */}
            {pdp.quickStats && (
              <div className="lp-card mt-7 rounded-[22px] border overflow-hidden" style={{ borderColor: C.line, background: '#fff' }}>
                <div className="grid grid-cols-2 sm:grid-cols-[repeat(4,1fr)_auto]">
                  {pdp.quickStats.map((s, i) => (
                    <div key={s.label} className={`px-4 py-4 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t sm:border-t-0' : ''} ${i > 0 ? 'sm:border-l' : ''}`} style={{ borderColor: C.line }}>
                      <div className="font-display text-[34px] leading-none">
                        {s.value}<span className="text-[18px] ml-0.5">{s.unit}</span>
                      </div>
                      <div className="text-[11px] font-brand font-bold uppercase tracking-[0.15em] mt-1.5 truncate" style={{ color: C.muted }}>{s.label}</div>
                    </div>
                  ))}
                  <button
                    onClick={() => setShowPanel((v) => !v)}
                    className="col-span-2 sm:col-span-1 bg-[#141414] text-white px-5 py-4 text-left hover:bg-black transition"
                  >
                    <div className="font-brand font-bold text-[17px] leading-tight">Nutrition facts</div>
                    <div className="text-[11px] font-brand font-bold uppercase tracking-[0.2em] text-white/70 mt-1">
                      Full panel {showPanel ? '▴' : '▾'}
                    </div>
                  </button>
                </div>
                {showPanel && <NutritionTable pdp={pdp} />}
              </div>
            )}

            {/* Pills */}
            <div className={`flex flex-wrap items-center gap-2.5 mt-4 ${pdp.wide ? 'justify-center' : ''}`}>
              {(pdp.pills || []).map((p) => (
                <span key={p} className="text-[14px] font-semibold rounded-full px-4 py-2 bg-[#E8F3EC] text-[#1F6B3A] whitespace-nowrap">✓ {p}</span>
              ))}
              {pdp.servingNote && <span className={`text-[14px] ${pdp.wide ? 'basis-full text-center' : 'ml-1'}`} style={{ color: C.muted }}>{pdp.servingNote}</span>}
            </div>

            {/* Purchase */}
            {comingSoon ? (
              <div className="mt-7 rounded-[24px] p-5 bg-white border text-center" style={{ borderColor: C.line }}>
                <button disabled className="w-full rounded-full bg-[#141414]/15 text-[#141414]/55 font-brand font-bold uppercase tracking-[0.15em] text-[15px] py-4 cursor-not-allowed">
                  Coming soon
                </button>
                <p className="text-[13px] mt-3" style={{ color: C.muted }}>
                  {pdp.comingSoonNote || `${pdp.flavour} is not available to order yet.`}{' '}
                  <button onClick={() => navigate(fallback.id === 'shop' ? 'shop' : 'product', { id: fallback.id })} className="underline font-semibold" style={{ color: C.ink }}>
                    {fallback.label}
                  </button>
                </p>
              </div>
            ) : (
              <div className="lp-card mt-7 rounded-[24px] p-4 sm:p-5 bg-white border" style={{ borderColor: C.line }}>
                {product.variants.length > 1 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2.5 px-1">
                      <div className="text-[13px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.muted }}>Choose your pack</div>
                      <div className="text-[12px] font-brand font-bold uppercase tracking-wider" style={{ color: C.coral }}>Bundle &amp; save</div>
                    </div>
                    <div role="radiogroup" aria-label="Pack size" className="grid gap-2.5">
                      {product.variants.map((v) => {
                        const active = v.id === variant.id
                        const units = v.units || 1
                        return (
                          <button
                            key={v.id}
                            role="radio"
                            aria-checked={active}
                            onClick={() => setVariantId(v.id)}
                            className={`relative text-left rounded-2xl border-2 px-4 py-3.5 flex items-center gap-3 transition ${active ? 'border-[#141414] bg-[color:var(--lp-select)]' : 'border-[color:var(--lp-line)] hover:border-[#141414]/40'}`}
                          >
                            <span className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? 'border-[#141414]' : 'border-[#BDB2A5]'}`}>
                              {active && <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />}
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="font-brand font-bold text-[16px]">{v.label}</span>
                                {v.popular && <span className="text-[10px] font-brand font-bold uppercase tracking-wider text-white rounded-full px-2 py-0.5" style={{ background: C.coral }}>Best value</span>}
                              </span>
                              <span className="block text-[12px] mt-0.5" style={{ color: C.muted }}>
                                {v.sub}{units > 1 ? ` · ${price(Math.round(v.price / units))} per pouch` : ''}
                              </span>
                            </span>
                            <span className="text-right shrink-0">
                              <span className="block font-brand font-extrabold text-[18px] leading-none">{price(v.price)}</span>
                              {v.compareAt && <span className="block text-[12px] line-through mt-1" style={{ color: C.muted }}>{price(v.compareAt)}</span>}
                              {units > 1 && v.save && <span className="block text-[11px] font-bold mt-0.5" style={{ color: '#1F6B3A' }}>{v.save}</span>}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 rounded-2xl p-1.5" style={{ background: C.page }}>
                  <div className="rounded-xl bg-white shadow-sm px-3 sm:px-4 py-3">
                    <div className="font-brand font-bold text-[13.5px] sm:text-[15px] whitespace-nowrap">Cash on delivery</div>
                    <div className="text-[15px] mt-0.5">{price(variant.price)}</div>
                  </div>
                  <div className="rounded-xl px-3 sm:px-4 py-3">
                    <div className="font-brand font-bold text-[13.5px] sm:text-[15px] whitespace-nowrap">Pay online</div>
                    <div className="text-[15px] mt-0.5">
                      {price(variant.price - PREPAID_SAVING)}{' '}
                      <span className="text-[11px] font-bold text-white rounded-full px-2 py-0.5 ml-1" style={{ background: C.coral }}>−{price(PREPAID_SAVING)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-[12px] mt-2 px-1" style={{ color: C.muted }}>You choose how to pay at checkout.</div>

                <div className="flex items-stretch gap-3 mt-4">
                  <div className="flex items-center rounded-full border" style={{ borderColor: C.line }}>
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="w-11 h-full text-xl">−</button>
                    <span className="w-8 text-center font-bold">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Increase quantity" className="w-11 h-full text-xl">+</button>
                  </div>
                  <button
                    onClick={add}
                    className="flex-1 min-w-0 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[13px] sm:text-[15px] px-3 py-4 whitespace-nowrap hover:bg-black transition"
                  >
                    {adding ? '✓ Added' : <><span className="sm:hidden">Add · {price(variant.price * qty)}</span><span className="hidden sm:inline">Add to cart · {price(variant.price * qty)}</span></>}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-[11px] font-brand font-semibold uppercase tracking-wider" style={{ color: C.muted }}>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>Free shipping</div>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>Ships in 24 h</div>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>COD available</div>
                </div>
              </div>
            )}

            {pdp.video && !comingSoon && (
              <div className="mt-4 rounded-[24px] bg-white border p-3 flex items-center gap-4" style={{ borderColor: C.line }}>
                <video
                  src={pdp.video.src}
                  poster={pdp.video.poster}
                  controls
                  playsInline
                  preload="none"
                  className="w-[112px] sm:w-[132px] aspect-[9/16] rounded-2xl object-cover shrink-0 bg-black"
                />
                <div className="min-w-0">
                  <div className="text-[12px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.coral }}>Watch · {pdp.video.length}</div>
                  <div className="font-display text-[26px] leading-[0.95] mt-1">{pdp.video.title}</div>
                  <p className="text-[14px] mt-1.5" style={{ color: C.muted }}>{pdp.video.caption}</p>
                </div>
              </div>
            )}

            {pdp.trustBadges?.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Certifications">
                {pdp.trustBadges.map((b) => (
                  <div key={b.title} className="lp-card rounded-2xl bg-white border px-2.5 py-3 text-center" style={{ borderColor: C.line }}>
                    {b.logo ? (
                      <span className="mx-auto h-10 flex items-center justify-center">
                        <Picture src={b.logo} alt={`${b.title} logo`} className="max-h-10 max-w-[84px] w-auto object-contain" />
                      </span>
                    ) : (
                      <span className="mx-auto w-10 h-10 rounded-full flex items-center justify-center bg-[#141414] text-white">
                        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TRUST_ICONS[b.icon]}</svg>
                      </span>
                    )}
                    <div className="font-brand font-bold text-[12.5px] leading-tight mt-2">{b.title}</div>
                    <div className="text-[10.5px] leading-tight mt-1" style={{ color: C.muted }}>{b.sub}</div>
                  </div>
                ))}
              </div>
            ) : (
              pdp.trustLine && <p className="text-[12px] mt-4" style={{ color: C.muted }}>{pdp.trustLine}</p>
            )}
          </div>
        </div>
      </div>
      </section>

      {pdp.stripes && <div className="lp-stripes h-5" />}
      {pdp.ticker && <Ticker items={pdp.ticker} />}

      {pdp.hooks && <Hooks data={pdp.hooks} />}

      {pdp.inside && <InsideSlider data={pdp.inside} />}
      {pdp.fuelFirst && pdp.lowPurine && <LowPurine data={pdp.lowPurine} />}
      {pdp.fuelFirst && pdp.recipes?.items?.length > 0 && <Recipes recipes={pdp.recipes} />}

      {/* ── Why it works ─────────────────────────────────── */}
      {pdp.benefits && (
        <section className="py-20" style={{ background: 'var(--lp-tint)' }}>
          <div className="container-x">
            <SectionHead eyebrow={pdp.mechanism?.eyebrow} title={pdp.benefitsHeading} bigEyebrow />
            <div className={`mt-10 ${pdp.aplus?.benefits ? 'grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 items-center' : ''}`}>
            {pdp.aplus?.benefits && (
              <Picture src={pdp.aplus.benefits.src} alt={pdp.aplus.benefits.alt} loading="lazy" className="w-full rounded-[28px] shadow-[0_30px_60px_-30px_var(--lp-shadow)]" />
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              {pdp.benefits.map((b) => (
                <div
                  key={b.title}
                  data-litcard={pdp.wide ? '' : undefined}
                  className="group rounded-[22px] p-6 bg-white cursor-default transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_var(--lp-glow)] hover:bg-gradient-to-br hover:from-[var(--lp-acc)] hover:via-[var(--lp-acc2)] hover:to-[var(--lp-acc4)] data-[lit]:-translate-y-1 data-[lit]:shadow-[0_18px_40px_-18px_var(--lp-glow)] data-[lit]:bg-gradient-to-br data-[lit]:from-[var(--lp-acc)] data-[lit]:via-[var(--lp-acc2)] data-[lit]:to-[var(--lp-acc4)]"
                >
                  {b.hex ? (
                    <Hex name={b.hex} fancy className="w-[68px] h-[68px] transition-transform duration-300 group-hover:scale-110" />
                  ) : (
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[color:var(--lp-tint3)] transition-transform duration-300 group-hover:scale-110">
                    <svg viewBox="0 0 32 32" className="w-6 h-6 text-[color:var(--lp-acc)]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {BENEFIT_ICONS[b.icon]}
                    </svg>
                  </div>
                  )}
                  <div className="font-display text-[28px] leading-none mt-4 transition-colors duration-300 group-hover:text-white group-data-[lit]:text-white">{b.title}</div>
                  <p className="text-[15px] mt-2 text-[color:var(--lp-muted)] transition-colors duration-300 group-hover:text-white/90 group-data-[lit]:text-white/90">{b.line}</p>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>
      )}

      {!pdp.fuelFirst && pdp.lowPurine && <LowPurine data={pdp.lowPurine} />}
      {pdp.madeHow && <MadeHow data={pdp.madeHow} />}
      {pdp.complete && <CompleteProtein data={pdp.complete} />}
      {pdp.training && <Training data={pdp.training} />}
      {pdp.ways && <Ways data={pdp.ways} />}

      {/* ── Recipes: scrolling image + recipe rows ───────── */}
      {!pdp.fuelFirst && pdp.recipes?.items?.length > 0 && <Recipes recipes={pdp.recipes} />}

      {/* ── How to prepare ───────────────────────────────── */}
      {pdp.protocol && (
        <section className="py-20 text-white" style={{ background: 'linear-gradient(135deg, var(--lp-acc) 0%, var(--lp-acc3) 55%, var(--lp-acc5) 100%)' }}>
          <div className="container-x grid lg:grid-cols-2 gap-12 items-center">
            {pdp.protocol.image && (
              <div className="rounded-[28px] overflow-hidden" style={{ background: C.card }}>
                <Picture src={pdp.protocol.image} alt={pdp.protocol.imageAlt || ''} loading="lazy" className="w-full aspect-square object-cover" />
              </div>
            )}
            <div>
              <SectionHead eyebrow={pdp.protocol.eyebrow} title={pdp.protocol.title} left light />
              <ol className="mt-8 space-y-3">
                {[pdp.protocol.when, pdp.protocol.how, pdp.protocol.withWhat].filter(Boolean).map((s, i) => (
                  <li key={i} className="flex items-center gap-4 rounded-2xl p-4 shadow-sm" style={{ background: 'var(--lp-tint2)', color: C.ink }}>
                    {pdp.protocol.icons?.[i] ? (
                      <span className="relative shrink-0">
                        <Hex name={pdp.protocol.icons[i]} fancy className="w-[68px] h-[68px]" />
                        <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-[#141414] text-white text-[11px] font-bold flex items-center justify-center">{i + 1}</span>
                      </span>
                    ) : (
                      <span className="shrink-0 w-12 h-12 rounded-xl bg-[#141414] text-white font-display text-[24px] flex items-center justify-center">0{i + 1}</span>
                    )}
                    <span className="text-[16px]">{s}</span>
                  </li>
                ))}
              </ol>
              {pdp.protocol.cycle && (
                <p className="mt-4 text-[14px] rounded-2xl border border-white/40 px-4 py-3 text-white/90">
                  <span className="font-bold text-white">{pdp.protocol.cycleLabel || 'Microwave'}: </span>
                  {pdp.protocol.cycle.replace(/^Or /, '')}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {pdp.compare3 && <Compare3 data={pdp.compare3} packImage={product.image} />}

      {/* ── Who it's for + full label ────────────────────── */}
      <section className="py-20">
        <div className="container-x grid lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-6">
          {!pdp.hideWhoFor && <div className="rounded-[24px] bg-white border p-7" style={{ borderColor: C.line }}>
            <div className="font-display text-[34px] leading-none">Made for</div>
            <ul className="mt-5 space-y-3">
              {(pdp.whoFor || []).map((w) => (
                <li key={w} className="flex gap-3 text-[16px]"><span style={{ color: '#1F6B3A' }}>✓</span>{w}</li>
              ))}
            </ul>
            {pdp.whoNotFor?.length > 0 && (
              <>
                <div className="text-[12px] font-brand font-bold uppercase tracking-[0.2em] mt-7" style={{ color: C.muted }}>Skip it if</div>
                <ul className="mt-3 space-y-2">
                  {pdp.whoNotFor.map((w) => (
                    <li key={w} className="flex gap-3 text-[15px]" style={{ color: C.muted }}><span>✕</span>{w}</li>
                  ))}
                </ul>
              </>
            )}
          </div>}
          {pdp.aplus?.nutrition && (
            <Picture src={pdp.aplus.nutrition.src} alt={pdp.aplus.nutrition.alt} loading="lazy" className="w-full rounded-[24px]" />
          )}
          </div>
          <div className="rounded-[24px] bg-white border overflow-hidden self-start" style={{ borderColor: C.line }}>
            <div className="px-7 pt-7 font-display text-[34px] leading-none">Nutritional information</div>
            <NutritionTable pdp={pdp} collapsible />
            {pdp.ingredients && (
              <div className="px-7 pb-7 text-[13px] leading-relaxed" style={{ color: C.muted }}>
                <span className="font-bold" style={{ color: C.ink }}>Ingredients: </span>{pdp.ingredients}
                {pdp.allergens && <div className="mt-2">{pdp.allergens}</div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {pdp.comparison && <Comparison data={pdp.comparison} />}

      {pdp.teaser && <Teaser t={pdp.teaser} onOpen={() => navigate('product', { id: pdp.teaser.id })} />}

      {quotes.length > 0 && <CustomerReviews key={product.id} quotes={quotes} photos={pdp.reviewPhotos} name={product.name} />}

      {/* ── FAQ ──────────────────────────────────────────── */}
      {pdp.process && <Ways data={pdp.process} />}
      {pdp.testing && <Testing data={pdp.testing} />}

      {pdp.faq?.length > 0 && (
        <section className="py-20" style={{ background: 'var(--lp-tint4)' }}>
          <div className="container-x max-w-3xl">
            <SectionHead eyebrow="Questions" title="Asked & answered." />
            <div className="mt-10 divide-y" style={{ borderColor: C.line }}>
              {pdp.faq.map((f, i) => (
                <div key={f.q} className="py-1" style={{ borderColor: C.line }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex items-center justify-between gap-4 py-4 text-left">
                    <span className="font-brand font-semibold text-[17px]">{f.q}</span>
                    <span className="text-2xl leading-none" style={{ color: C.muted }}>{openFaq === i ? '−' : '+'}</span>
                  </button>
                  {openFaq === i && <p className="pb-5 text-[16px] leading-relaxed" style={{ color: C.muted }}>{f.a}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {pdp.boughtTogether && <BoughtTogether data={pdp.boughtTogether} />}

      {/* ── Closing CTA ──────────────────────────────────── */}
      <section className="py-16 lg:py-20 text-white" style={{ background: `linear-gradient(135deg, ${C.coral}, var(--lp-acc3) 60%, var(--lp-acc5))` }}>
        <div className={`container-x ${pdp.aplus?.closing ? 'grid lg:grid-cols-2 gap-10 items-center' : 'text-center'}`}>
          {pdp.aplus?.closing && (
            <Picture src={pdp.aplus.closing.src} alt={pdp.aplus.closing.alt} loading="lazy" className="w-full max-w-[520px] mx-auto rounded-[28px] shadow-[0_30px_60px_-25px_rgba(60,20,5,0.6)]" />
          )}
          <div className={pdp.aplus?.closing ? 'text-center lg:text-left' : ''}>
            <div className="font-display text-[48px] sm:text-[64px] leading-[0.95]">{comingSoon ? 'Coming soon.' : pdp.closingTitle || 'Refuel. Recharge. Repeat.'}</div>
            {pdp.ctaLine && <p className="mt-3 text-[17px] text-white/90">{pdp.ctaLine}</p>}
            {comingSoon ? (
              <button onClick={() => navigate(fallback.id === 'shop' ? 'shop' : 'product', { id: fallback.id })} className="mt-7 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.15em] text-[15px] px-10 py-4 hover:bg-black transition">
                {fallback.label}
              </button>
            ) : (
              <button onClick={add} className="mt-7 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.15em] text-[15px] px-10 py-4 hover:bg-black transition">
                {adding ? '✓ Added' : `Add ${product.name} · ${price(variant.price)}`}
              </button>
            )}
          </div>
        </div>
      </section>

      <Footer />

      {zoomAt !== null && (
        <Lightbox images={gallery} start={zoomAt} alt={`${product.name} ${product.subtitle}`} onClose={(i) => { setIdx(i); setZoomAt(null) }} />
      )}

      {/* ── Floating Buy now (always visible, bottom centre) ── */}
      {!comingSoon && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] max-w-[420px]">
          <button
            onClick={add}
            className={`relative overflow-hidden w-full flex items-center justify-between gap-3 rounded-full pl-6 pr-2 text-white shadow-[0_18px_40px_-12px_var(--lp-shadow)] transition hover:scale-[1.02] ${pdp.stripes ? 'pt-3.5 pb-2' : 'py-2'}`}
            style={{ background: `linear-gradient(135deg, ${C.coral}, var(--lp-acc3))` }}
            aria-label={`Buy now: ${product.name} ${variant.label}, ${price(variant.price)}`}
          >
            {pdp.stripes && <span className="lp-stripes absolute inset-x-0 top-0 h-2" aria-hidden="true" />}
            <span className="text-left leading-tight min-w-0">
              <span className="block font-brand font-extrabold uppercase tracking-[0.14em] text-[15px]">{adding ? '✓ Added to cart' : 'Buy now'}</span>
              <span className="block text-[12px] text-white/85 truncate">{pdp.priceNote ? pdp.priceNoteShort || pdp.priceNote : `${variant.label} · ${pdp.flavour}`}</span>
            </span>
            <span className="shrink-0 rounded-full bg-[#141414] font-brand font-bold text-[15px] px-5 py-3">{price(variant.price)}</span>
          </button>
        </div>
      )}
    </div>
  )
}

/* Reviews as one swipeable row, so the section stays one screen tall however
   many there are. Every quote stays in the page; arrows move a viewful. */
function CustomerReviews({ quotes, photos, name }) {
  const row = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const measure = () => {
    const el = row.current
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }
  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const page = (dir) => row.current?.scrollBy({ left: dir * row.current.clientWidth, behavior: 'smooth' })

  return (
    <section id="pdp-reviews" className="py-14 lg:py-16 bg-white">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <SectionHead left eyebrow="Customer reviews" title="From the first 100 orders." />
          <div className="hidden sm:flex gap-2 shrink-0">
            {[[-1, '‹', 'Previous reviews', edge.start], [1, '›', 'Next reviews', edge.end]].map(([dir, glyph, label, off]) => (
              <button key={label} type="button" onClick={() => page(dir)} disabled={off} aria-label={label}
                className="w-11 h-11 rounded-full border text-2xl leading-none transition disabled:opacity-30" style={{ borderColor: C.line }}>
                {glyph}
              </button>
            ))}
          </div>
        </div>
        {photos?.length > 0 && (
          <div className="mt-6 flex gap-2.5 overflow-x-auto">
            {photos.map((src) => (
              <a key={src} href={src} target="_blank" rel="noreferrer" className="w-[76px] h-[76px] sm:w-24 sm:h-24 shrink-0 rounded-2xl overflow-hidden border" style={{ borderColor: C.line }}>
                <Picture src={src} alt={`${name} photo`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </a>
            ))}
          </div>
        )}
        <div ref={row} onScroll={measure} tabIndex={0} role="region" aria-label="Customer reviews, scroll sideways for more"
          className="mt-6 flex gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {quotes.map((r) => (
            <figure key={r.name} className="snap-start shrink-0 w-[82%] sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] rounded-[24px] border p-6 flex flex-col" style={{ borderColor: C.line }}>
              <blockquote className="flex-1 text-[15px] leading-relaxed">“{r.body}”</blockquote>
              <figcaption className="mt-5 pt-4 border-t" style={{ borderColor: C.line }}>
                <div className="text-[15px] font-brand font-semibold">{r.name}</div>
                <div className="text-[12px]" style={{ color: C.muted }}>{r.city}</div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-4 text-[12px]" style={{ color: C.muted }}>{quotes.length} reviews<span className="sm:hidden"> · swipe for more</span></div>
      </div>
    </section>
  )
}

function SectionHead({ eyebrow, title, sub, left, bigEyebrow, light }) {
  return (
    <div className={left ? '' : 'text-center max-w-2xl mx-auto'}>
      {eyebrow && <div className={`${bigEyebrow ? 'text-[15px] sm:text-[17px]' : 'text-[12px]'} font-brand font-bold uppercase tracking-[0.25em]`} style={{ color: light ? 'var(--lp-onAcc)' : C.coral }}>{eyebrow}</div>}
      {title && <h2 className={`${light ? 'lp-h-on' : 'lp-h'} font-display text-[44px] sm:text-[56px] leading-[0.95] mt-2`}>{title}</h2>}
      {sub && <p className="text-[17px] mt-3" style={{ color: C.muted }}>{sub}</p>}
    </div>
  )
}

// Row forms: [name, ...values] · ['Heading'] (group heading) · ['~text'] (small
// note line) · name starting with '*' = highlighted row. With `collapsible`, only
// the first `collapseAfter` rows show until the button is pressed.
function NutritionTable({ pdp, collapsible }) {
  const n = pdp.nutrition
  const [all, setAll] = useState(false)
  if (!n) return null
  const cut = collapsible && n.collapseAfter && !all
  const rows = cut ? n.rows.slice(0, n.collapseAfter) : n.rows
  const span = n.cols.length + 1
  return (
    <div className="px-5 sm:px-7 py-5 border-t" style={{ borderColor: C.line }}>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-left" style={{ color: C.muted }}>
            <th className="font-semibold pb-2">Nutrients</th>
            {n.cols.map((c) => <th key={c} className="font-semibold pb-2 pl-2 text-right whitespace-nowrap text-[12px]">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...vals], r) => {
            if (!vals.length && name.startsWith('~')) {
              return <tr key={r}><td colSpan={span} className="pb-2 pl-4 text-[12px]" style={{ color: C.muted }}>{name.slice(1)}</td></tr>
            }
            if (!vals.length) {
              return (
                <tr key={r} className="border-t" style={{ borderColor: C.line }}>
                  <td colSpan={span} className="pt-4 pb-1.5">
                    <span className="lp-step font-brand font-extrabold uppercase tracking-wider text-[12px]" style={{ color: 'var(--lp-acc)' }}>{name}</span>
                  </td>
                </tr>
              )
            }
            const hl = name.startsWith('*')
            const label = hl ? name.slice(1) : name
            const sub = label.startsWith('  ')
            return (
              <tr key={r} className="border-t" style={{ borderColor: C.line, background: hl ? 'var(--lp-popSoft)' : undefined }}>
                <td className={`py-1.5 ${hl ? 'pl-2 font-bold' : sub ? 'pl-4' : 'font-semibold'}`} style={hl ? { color: 'var(--lp-acc4)' } : sub ? { color: C.muted } : undefined}>{label.trim()}</td>
                {vals.map((v, i) => <td key={i} className={`py-1.5 pl-2 text-right tabular-nums ${hl ? 'font-bold' : ''} ${hl && i === vals.length - 1 ? 'pr-2' : ''}`}>{v}</td>)}
              </tr>
            )
          })}
        </tbody>
      </table>
      {collapsible && n.collapseAfter && (
        <button onClick={() => setAll((v) => !v)} aria-expanded={all} className="mt-4 w-full rounded-full border-2 py-3 text-[12.5px] font-brand font-bold uppercase tracking-wider transition hover:bg-[color:var(--lp-tint2)]" style={{ borderColor: 'var(--lp-acc)', color: 'var(--lp-acc)' }}>
          {all ? 'Show less ▴' : `${n.moreLabel || 'Show full table'} ▾`}
        </button>
      )}
      {n.note && (!cut) && <p className="text-[11px] mt-3 leading-relaxed" style={{ color: C.muted }}>{n.note}</p>}
    </div>
  )
}

/* ── Recipes ──────────────────────────────────────────────
   A left-right carousel: one card per recipe (photo beside the recipe), moved
   by swipe, trackpad, the arrows or the dots. Scrolling is CSS scroll-snap, so
   it keeps working without JS. If a recipe photo is missing the card shows a
   branded tile instead of a broken image. */

const svgProps = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }

// Step icons (what you do) and use icons (what it is good for).
const RECIPE_ICONS = {
  scoop: <><path d="M3 10h10a5 5 0 0 1-10 0Z" /><path d="M13 10l7-4" /><path d="M6 19h.01M9 20h.01M11 18h.01" /></>,
  pour: <><path d="M12 3s4 4.5 4 7.5a4 4 0 0 1-8 0C8 7.5 12 3 12 3Z" /><path d="M4 17h16a6 6 0 0 1-6 4h-4a6 6 0 0 1-6-4Z" /></>,
  stir: <><path d="M3 12h18a9 9 0 0 1-18 0Z" /><path d="M13 12l6-9" /><path d="M8 16c1.5 1 3.5 1 5 0" /></>,
  bowl: <><path d="M3 12h18a9 9 0 0 1-18 0Z" /><path d="M8 8c0-1 1-1.5 1-2.5M12 8c0-1 1-1.5 1-2.5M16 8c0-1 1-1.5 1-2.5" /></>,
  blender: <><path d="M7 3h10l-1.5 11h-7L7 3Z" /><path d="M8 14h8v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4Z" /><path d="M16.6 6H19v4h-2.9" /></>,
  freeze: <><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" /><path d="M9.5 4 12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5" /></>,
  shaker: <><path d="M7 7h10l-1.2 14H8.2L7 7Z" /><path d="M8 7l1-3h6l1 3" /><path d="M7.5 12h9" /></>,
  fruit: <><path d="M12 8c-4-3-8 0-8 4.5C4 17 8 21 12 21s8-4 8-8.5C20 8 16 5 12 8Z" /><path d="M12 8V4M12 6c1-1.5 2.5-2 4-2" /></>,
  crunch: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><circle cx="12" cy="16" r="3" /></>,
  drizzle: <><path d="M3 6c2-2 4 2 6 0s4-2 6 0 4 2 6 0" /><path d="M7 10v5M12 9v10M17 10v4" /></>,
  grain: <><path d="M12 21V9" /><path d="M12 9c0-3 2-6 2-6s2 3 2 6-2 4-4 4" /><path d="M12 13c0-3-2-6-2-6s-2 3-2 6 2 4 4 4" /><path d="M12 17c2 0 4-1 5-3M12 20c-2 0-4-1-5-3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>,
  bolt: <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" />,
  dumbbell: <path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" />,
  dessert: <><path d="M6 11a6 6 0 0 1 12 0" /><path d="M5 11h14l-2.5 9h-9L5 11Z" /><path d="M12 5V3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  sugar: <><path d="M4 9l8-4 8 4-8 4-8-4Z" /><path d="M4 9v6l8 4 8-4V9" /><path d="M12 13v6" /></>,
}

function RIcon({ name, className }) {
  return <svg {...svgProps} className={className} aria-hidden="true">{RECIPE_ICONS[name] || RECIPE_ICONS.bowl}</svg>
}

function RecipeImage({ item }) {
  const [failed, setFailed] = useState(false)
  if (failed || !item.image) {
    return (
      <div
        className="w-full h-full min-h-[280px] flex flex-col items-center justify-center text-center p-8"
        style={{ background: 'linear-gradient(160deg, #FFFFFF 0%, var(--lp-tint) 40%, var(--lp-tint6) 75%, var(--lp-acc) 100%)' }}
        role="img"
        aria-label={item.alt || item.name}
      >
        <span className="font-display text-[96px] leading-none text-white/90">{item.n}</span>
        <span className="font-display text-[34px] leading-none mt-2 text-[#141414]">{item.name}</span>
      </div>
    )
  }
  return (
    <Picture
      src={item.image}
      alt={item.alt || item.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-full h-full min-h-[280px] object-cover"
    />
  )
}

function RecipeCard({ item, total, cardRef }) {
  return (
    <article
      ref={cardRef}
      aria-label={`Recipe ${item.n} of ${String(total).padStart(2, '0')}: ${item.name}`}
      className="snap-center shrink-0 w-[86vw] sm:w-[78vw] lg:w-[1080px] max-w-[1080px] rounded-[28px] overflow-hidden bg-white border grid lg:grid-cols-[1.12fr_1fr] shadow-[0_30px_70px_-35px_rgba(120,40,10,0.45)]"
      style={{ borderColor: C.line }}
    >
      <div className="relative aspect-square lg:aspect-auto">
        <div className="absolute inset-0"><RecipeImage item={item} /></div>
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-[12px] font-brand font-bold bg-white/95 rounded-full px-3 py-1.5 shadow-sm">
          <svg {...svgProps} className="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          {item.time}
        </span>
      </div>

      <div className="p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="font-display text-[40px] leading-none" style={{ color: C.coral }}>{item.n}</span>
          <span className="text-[12px] font-brand font-bold uppercase tracking-[0.25em]" style={{ color: C.muted }}>{item.tag}</span>
        </div>
        <h3 className="font-display text-[34px] sm:text-[40px] leading-[0.95] mt-1.5">{item.name}</h3>
        <p className="text-[15px] mt-2" style={{ color: '#3B3631' }}>{item.blurb}</p>

        <div className="mt-4 rounded-2xl px-4 py-3.5" style={{ background: C.page }}>
          <div className="text-[11px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.muted }}>You need</div>
          <ul className="mt-2 space-y-1">
            {item.ingredients.map((x) => (
              <li key={x} className="flex gap-2.5 text-[14px]"><span style={{ color: C.coral }}>●</span>{x}</li>
            ))}
          </ul>
        </div>

        <ol className="mt-4 space-y-2">
          {item.steps.map((st, i) => (
            <li key={st.text} className="flex items-center gap-3 text-[14px]">
              <span className="relative shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-[color:var(--lp-tint3)] text-[color:var(--lp-acc)]">
                <RIcon name={st.icon} className="w-6 h-6" />
                <span className="absolute -top-1.5 -left-1.5 w-[18px] h-[18px] rounded-full bg-[#141414] text-white text-[10px] font-bold flex items-center justify-center">{i + 1}</span>
              </span>
              <span>{st.text}</span>
            </li>
          ))}
        </ol>

        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t" style={{ borderColor: C.line }}>
            {item.tags.map((t) => (
              <span key={t.label} className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] text-white text-[12px] font-brand font-semibold px-3 py-1.5">
                <RIcon name={t.icon} className="w-3.5 h-3.5 text-[color:var(--lp-tint6)]" />
                {t.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

function Recipes({ recipes }) {
  const trackRef = useRef(null)
  const cardRefs = useRef([])
  const [active, setActive] = useState(0)
  const n = recipes.items.length

  const goTo = (i) => {
    const k = Math.max(0, Math.min(i, n - 1))
    const track = trackRef.current
    const el = cardRefs.current[k]
    if (!track || !el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const onScroll = () => {
      const mid = track.scrollLeft + track.clientWidth / 2
      let best = 0
      let bestD = Infinity
      cardRefs.current.forEach((el, i) => {
        if (!el) return
        const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid)
        if (d < bestD) { bestD = d; best = i }
      })
      setActive(best)
    }
    onScroll()
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [])

  const arrow = 'w-12 h-12 rounded-full bg-white border text-xl flex items-center justify-center transition hover:bg-[#141414] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-inherit'

  return (
    <section
      className="py-20 lg:py-28 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, var(--lp-tint5) 18%, var(--lp-tint) 100%)' }}
    >
      <div className="container-x">
        <SectionHead eyebrow={recipes.eyebrow} title={recipes.title?.join(' ')} sub={recipes.sub} />
        {recipes.leadImage && (
          <Picture src={recipes.leadImage} alt={recipes.leadImageAlt || ''} loading="lazy" className="mt-10 w-full max-w-[560px] mx-auto rounded-[28px] shadow-[0_30px_70px_-35px_var(--lp-shadow)]" />
        )}
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label="Recipes"
        tabIndex={0}
        className="relative mt-12 flex gap-5 lg:gap-8 overflow-x-auto snap-x snap-mandatory pb-6 px-[7vw] lg:px-[max(24px,calc((100vw-1080px)/2))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus:outline-none"
      >
        {recipes.items.map((item, i) => (
          <RecipeCard key={item.name} item={item} total={n} cardRef={(el) => { cardRefs.current[i] = el }} />
        ))}
      </div>

      <div className="container-x">
        <div className="flex items-center justify-center gap-5 mt-4">
          <button onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous recipe" className={arrow} style={{ borderColor: C.line }}>←</button>
          <div className="flex items-center gap-2">
            {recipes.items.map((item, i) => (
              <button
                key={item.name}
                onClick={() => goTo(i)}
                aria-label={`Go to recipe ${i + 1}: ${item.name}`}
                aria-current={i === active}
                className={`h-2.5 rounded-full transition-all ${i === active ? 'w-8 bg-[#141414]' : 'w-2.5 bg-[#141414]/25 hover:bg-[#141414]/50'}`}
              />
            ))}
          </div>
          <button onClick={() => goTo(active + 1)} disabled={active === n - 1} aria-label="Next recipe" className={arrow} style={{ borderColor: C.line }}>→</button>
        </div>
        <div className="text-center text-[12px] font-brand font-bold uppercase tracking-[0.2em] mt-3" style={{ color: C.muted }}>
          {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · swipe for more
        </div>

        {recipes.uses?.length > 0 && (
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {recipes.uses.map((u) => <UseTile key={u.label} u={u} />)}
          </div>
        )}
        {recipes.note && <p className="text-center text-[12px] mt-8" style={{ color: C.muted }}>{recipes.note}</p>}
      </div>
    </section>
  )
}

/* One tile in the "Clean carbs · Breakfast fuel · …" strip. With a mouse it
   turns coral on hover; on touch screens (no hover) it lights up while it sits
   in the middle of the screen as you scroll past it. */
function UseTile({ u }) {
  const ref = useRef(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia?.('(hover: none)').matches || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setLit(e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      data-lit={lit || undefined}
      className="group rounded-[22px] border px-4 py-5 text-center cursor-default transition-all duration-300 bg-white/85 border-[color:var(--lp-line)] hover:-translate-y-1 hover:border-transparent hover:shadow-[0_18px_40px_-18px_var(--lp-glow)] hover:bg-gradient-to-br hover:from-[var(--lp-acc)] hover:via-[var(--lp-acc2)] hover:to-[var(--lp-acc4)] data-[lit]:-translate-y-1 data-[lit]:border-transparent data-[lit]:shadow-[0_18px_40px_-18px_var(--lp-glow)] data-[lit]:bg-gradient-to-br data-[lit]:from-[var(--lp-acc)] data-[lit]:via-[var(--lp-acc2)] data-[lit]:to-[var(--lp-acc4)]"
    >
      <span className="mx-auto w-14 h-14 rounded-full flex items-center justify-center text-white bg-gradient-to-br from-[var(--lp-acc)] to-[var(--lp-acc3)] transition-all duration-300 group-hover:scale-110 group-hover:bg-none group-hover:bg-white group-hover:text-[color:var(--lp-acc)] group-data-[lit]:scale-110 group-data-[lit]:bg-none group-data-[lit]:bg-white group-data-[lit]:text-[color:var(--lp-acc)]">
        <RIcon name={u.icon} className="w-7 h-7" />
      </span>
      <div className="font-display text-[24px] leading-none mt-3 transition-colors duration-300 group-hover:text-white group-data-[lit]:text-white">{u.label}</div>
      <div className="text-[12.5px] mt-1.5 text-[color:var(--lp-muted)] transition-colors duration-300 group-hover:text-white/90 group-data-[lit]:text-white/90">{u.line}</div>
    </div>
  )
}

// Generic, unbranded oats pouch drawn in SVG: a comparison with "regular oats"
// as a category, never a specific competitor's pack.
function OatsBowl() {
  return (
    <svg viewBox="0 0 96 80" className="h-[64px] sm:h-[84px] w-auto shrink-0" aria-hidden="true">
      <ellipse cx="48" cy="34" rx="38" ry="12" fill="#F3E3BF" stroke="#5C4A2A" strokeWidth="2.5" />
      <g fill="#D9B872" stroke="#8A6B2E" strokeWidth="1">
        <ellipse cx="30" cy="32" rx="6" ry="3" transform="rotate(-20 30 32)" /><ellipse cx="44" cy="29" rx="6" ry="3" transform="rotate(15 44 29)" />
        <ellipse cx="58" cy="33" rx="6" ry="3" transform="rotate(-10 58 33)" /><ellipse cx="68" cy="30" rx="5" ry="2.5" transform="rotate(25 68 30)" />
        <ellipse cx="38" cy="37" rx="5.5" ry="2.8" transform="rotate(30 38 37)" /><ellipse cx="52" cy="38" rx="5.5" ry="2.8" transform="rotate(-25 52 38)" />
      </g>
      <path d="M10 36c2 22 16 36 38 36s36-14 38-36" fill="#C99A4A" stroke="#5C4A2A" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M34 74h28" stroke="#5C4A2A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function OatsPack() {
  return (
    <svg viewBox="0 0 80 100" className="h-[84px] sm:h-[104px] w-auto" aria-hidden="true">
      <path d="M12 8h56l2 6-2 4v70a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V18l-2-4 2-6Z" fill="#D9CBB5" stroke="#B7A486" strokeWidth="1.5" />
      <path d="M12 14h56" stroke="#B7A486" strokeWidth="1.5" />
      <rect x="20" y="30" width="40" height="7" rx="2" fill="#B7A486" opacity="0.7" />
      <rect x="24" y="42" width="32" height="4" rx="2" fill="#B7A486" opacity="0.5" />
      <ellipse cx="40" cy="70" rx="16" ry="9" fill="#EFE5D2" stroke="#B7A486" strokeWidth="1.2" />
      <g fill="#C8B48F">
        <ellipse cx="34" cy="68" rx="3" ry="1.8" /><ellipse cx="41" cy="66" rx="3" ry="1.8" transform="rotate(20 41 66)" />
        <ellipse cx="46" cy="71" rx="3" ry="1.8" transform="rotate(-15 46 71)" /><ellipse cx="38" cy="73" rx="3" ry="1.8" />
      </g>
    </svg>
  )
}

function Comparison({ data }) {
  return (
    <section className="py-20 bg-white">
      <div className="container-x max-w-5xl">
        <SectionHead eyebrow={data.eyebrow} title={data.title} />
        <div className="mt-10 rounded-[28px] border-2 border-[#141414] overflow-hidden shadow-[6px_7px_0_var(--lp-acc4)]">
          <div className="grid grid-cols-[1fr_1.3fr_1.3fr] text-[12px] sm:text-[14px] font-brand font-bold uppercase tracking-wider">
            <div className="px-4 sm:px-6 py-4" style={{ background: C.page }} />
            <div className="px-3 sm:px-6 py-4 text-white flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-4 text-center sm:text-left" style={{ background: C.coral }}>
              {data.packImage && (
                <span className="shrink-0 rounded-xl overflow-hidden bg-white/95 p-1 shadow-sm">
                  <Picture src={data.packImage} alt="MAMMOTH Cream of Rice pouch" loading="lazy" className="h-[76px] sm:h-[96px] w-auto object-contain" />
                </span>
              )}
              <span>{data.cols[0]}</span>
            </div>
            <div className="px-3 sm:px-6 py-4 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left" style={{ background: '#E9D7B4', color: '#5C4A2A' }}>
              <OatsBowl />
              <span>{data.cols[1]}</span>
            </div>
          </div>
          {data.rows.map(([label, icon, a, b]) => (
            <div key={label} className="grid grid-cols-[1fr_1.3fr_1.3fr] border-t text-[13px] sm:text-[15px]" style={{ borderColor: C.line }}>
              <div className="px-3 sm:px-6 py-4 font-brand font-bold flex items-start gap-2.5" style={{ background: C.page }}>
                <span className="shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white border-2 border-[#141414] shadow-[2px_3px_0_#141414]" style={{ background: 'var(--lp-acc)' }}>
                  <RIcon name={icon} className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px]" />
                </span>
                <span className="pt-1.5 sm:pt-2 font-display text-[19px] sm:text-[24px] leading-none tracking-wide uppercase">{label}</span>
              </div>
              <div className="px-3 sm:px-6 py-4 flex gap-2.5 bg-[color:var(--lp-tint2)] font-semibold"><span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-[13px] font-bold" style={{ background: '#1F8A4C' }}>✓</span><span className="pt-0.5">{a}</span></div>
              <div className="px-3 sm:px-6 py-4 flex gap-2.5" style={{ color: '#6B5A3C', background: '#FBF5E8' }}><span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold" style={{ background: '#E9D7B4', color: '#7A6238' }}>✕</span><span className="pt-0.5">{b}</span></div>
            </div>
          ))}
        </div>
        {data.note && <p className="text-center text-[12px] mt-4" style={{ color: C.muted }}>{data.note}</p>}
      </div>
    </section>
  )
}

function Teaser({ t, onOpen }) {
  return (
    <section className="py-14" style={{ background: 'linear-gradient(135deg, #FBE6EC 0%, #F2C2D0 55%, #C8577E 100%)' }}>
      <div className="container-x grid sm:grid-cols-[200px_1fr_auto] gap-6 sm:gap-10 items-center text-center sm:text-left">
        <button onClick={onOpen} className="mx-auto w-[180px] sm:w-[200px] rounded-[24px] overflow-hidden bg-white shadow-[0_20px_40px_-20px_rgba(90,26,62,0.6)]" aria-label={`${t.title}, coming soon`}>
          <Picture src={t.image} alt={`MAMMOTH Cream of Rice ${t.title} pouch`} loading="lazy" className="w-full aspect-square object-cover" />
        </button>
        <div>
          <span className="inline-block text-[11px] font-brand font-bold uppercase tracking-[0.25em] text-white rounded-full px-3 py-1" style={{ background: '#5A1A3E' }}>{t.eyebrow} · Coming soon</span>
          <div className="font-display text-[40px] sm:text-[52px] leading-[0.95] mt-3" style={{ color: '#3A0F28' }}>{t.title}</div>
          <p className="text-[16px] mt-2" style={{ color: '#5A1A3E' }}>{t.line}</p>
        </div>
        <button onClick={onOpen} className="mx-auto rounded-full text-white font-brand font-bold uppercase tracking-[0.15em] text-[14px] px-8 py-4 hover:opacity-90 transition" style={{ background: '#5A1A3E' }}>
          Take a look →
        </button>
      </div>
    </section>
  )
}


/* ── Retro hexagon badges (PROTON) ─────────────────────────
   Same idea as the cream hexagon icons on the back of the pouch. */
const HEX_ICONS = {
  yeast: <><circle cx="9" cy="14.5" r="6" /><circle cx="17.5" cy="7" r="4" /><circle cx="7.5" cy="13" r="1" fill="currentColor" /></>,
  cocoa: <><path d="M12 2c4 3 6 7 6 10s-2 7-6 10c-4-3-6-7-6-10s2-7 6-10z" /><path d="M12 2v20M9 5.5c-1 4-1 9 0 13M15 5.5c1 4 1 9 0 13" /></>,
  leaf: <><path d="M5 19C5 10 10 5 20 4c0 10-5 16-13 16" /><path d="M5 19c3-5 6-8 10-10" /></>,
  enzyme: <><path d="M19 7.5A9 9 0 1 0 19 16.5L11 12z" /><circle cx="20.5" cy="12" r="1.4" fill="currentColor" /></>,
  bolt: <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9z" />,
  molecule: <><path d="M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5z" /><circle cx="12" cy="3.5" r="1.7" fill="currentColor" /><circle cx="19.4" cy="16.25" r="1.7" fill="currentColor" /><circle cx="4.6" cy="16.25" r="1.7" fill="currentColor" /></>,
  shield: <><path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  vat: <><path d="M6 4h12v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" /><path d="M6 9h12" /><circle cx="10" cy="13" r="1" fill="currentColor" /><circle cx="14" cy="15.5" r="1" fill="currentColor" /></>,
  extract: <><circle cx="7" cy="12" r="4.5" /><path d="M13 12h8M18 9l3 3-3 3" /></>,
  filter: <path d="M4 4h16l-6 8v6l-4 2v-8z" />,
  scoop: <><path d="M3 9h10v4a5 5 0 0 1-10 0z" /><path d="M13 10.5h8" /></>,
  glass: <><path d="M6 3h12l-1.5 17a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z" /><path d="M6.6 9.5h10.8" /></>,
  shaker: <><path d="M8 8h8l-1 13H9z" /><path d="M7 5h10v3H7z" /><path d="M10 2h4v3h-4z" /><path d="M10.5 12.5h3" /></>,
  milk: <><path d="M10 2h4v4l2.5 3.5V20a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V9.5L10 6z" /><path d="M7.5 13.5h9" /></>,
  sprout: <><path d="M12 21v-8" /><path d="M12 12.5c0-4-3-6.5-7.5-6.5 0 4 3 6.5 7.5 6.5z" /><path d="M12 15c0-3.5 2.5-5.5 7-5.5 0 3.5-2.5 5.5-7 5.5z" /><path d="M7 21h10" /></>,
  grain: <><path d="M12 22V9" /><path d="M12 9c-2.5-1-3.5-3-3.5-5.5C11 4 12 6 12 9zM12 9c2.5-1 3.5-3 3.5-5.5C13 4 12 6 12 9z" /><path d="M12 14c-3 0-5-1.5-6-4 3 0 5 1.5 6 4zM12 14c3 0 5-1.5 6-4-3 0-5 1.5-6 4zM12 19c-3 0-5-1.5-6-4 3 0 5 1.5 6 4zM12 19c3 0 5-1.5 6-4-3 0-5 1.5-6 4z" /></>,
  bowl: <><path d="M3 11h18a9 9 0 0 1-18 0z" /><path d="M8 21h8M9 7c0-1.5 1.5-1.5 1.5-3M13.5 7c0-1.5 1.5-1.5 1.5-3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  flame: <path d="M12 22c-4 0-6.5-2.8-6.5-6.3 0-3.5 2.7-5.4 3.8-8.7.800 2 1.9 2.8 3 2.8C12.3 7.5 13 5 15 3c0 4 3.5 6 3.5 10.5C18.5 18.5 16 22 12 22z" />,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></>,
  mill: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /><circle cx="12" cy="12" r="8" /></>,
  nut: <><path d="M5 10a7 7 0 0 1 14 0" /><path d="M5.5 10h13c0 6-3 11-6.5 11S5.5 16 5.5 10z" /><path d="M12 3V1.5" /></>,
  helix: <><path d="M7 3c0 6 10 6 10 12s-10 3-10 6" /><path d="M17 3c0 6-10 6-10 12s10 3 10 6" /><path d="M9 7h6M9 17h6" /></>,
  dumbbell: <path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" />,
  drop: <path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" />,
  test: <><path d="M9 2h6M10 2v6L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V2" /><path d="m9 15.5 2 2 4-4" /></>,
}

// `fancy` = retro badge: double outline, tinted glyph and a sparkle.
function Hex({ name, className = 'w-16 h-16', fancy }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" style={{ overflow: 'visible' }}>
      {fancy && <path d="M32 3 57 17.5v29L32 61 7 46.5v-29z" fill="var(--lp-acc5)" transform="translate(2.5 3)" />}
      <path d="M32 3 57 17.5v29L32 61 7 46.5v-29z" fill="var(--lp-pop)" stroke="var(--lp-acc)" strokeWidth="2.5" strokeLinejoin="round" />
      {fancy && <path d="M32 8.5 52.3 20.2v23.6L32 55.5 11.7 43.8V20.2z" fill="none" stroke="var(--lp-acc)" strokeWidth="1" strokeDasharray="2 2.6" strokeLinejoin="round" />}
      <g transform={fancy ? 'translate(17 17) scale(1.25)' : 'translate(18 18) scale(1.1667)'} fill={fancy ? 'rgba(22,80,194,0.16)' : 'none'} stroke="var(--lp-acc)" strokeWidth={fancy ? 1.9 : 1.8} strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--lp-acc)' }}>
        {HEX_ICONS[name]}
      </g>
      {fancy && <path d="M55 2c.6 3.6 1.4 4.4 5 5-3.6.6-4.4 1.4-5 5-.6-3.6-1.4-4.4-5-5 3.6-.6 4.4-1.4 5-5z" fill="var(--lp-pop)" stroke="var(--lp-acc)" strokeWidth="1" strokeLinejoin="round" />}
    </svg>
  )
}

/* ── What's inside: sideways slider, one card per ingredient ── */
function InsideSlider({ data }) {
  const ref = useRef(null)
  const move = (d) => ref.current?.scrollBy({ left: d * 280, behavior: 'smooth' })
  const arrow = 'w-11 h-11 rounded-full border-2 text-xl flex items-center justify-center transition bg-white hover:bg-[color:var(--lp-acc)] hover:text-white'
  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            {data.mascot && <Picture src={data.mascot} alt="" loading="lazy" className="shrink-0 w-[92px] sm:w-[130px] h-auto mix-blend-multiply" />}
            <SectionHead eyebrow={data.eyebrow} title={data.title} sub={data.sub} left />
          </div>
          <div className="hidden sm:flex gap-2 shrink-0" style={{ color: 'var(--lp-acc)' }}>
            <button onClick={() => move(-1)} aria-label="Previous" className={arrow} style={{ borderColor: 'var(--lp-acc)' }}>←</button>
            <button onClick={() => move(1)} aria-label="Next" className={arrow} style={{ borderColor: 'var(--lp-acc)' }}>→</button>
          </div>
        </div>
      </div>
      <div ref={ref} className="mt-10 flex gap-5 overflow-x-auto snap-x snap-mandatory px-5 sm:px-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {data.items.map((it, i) => (
          <article key={it.name} className="snap-start shrink-0 w-[250px] sm:w-[270px] rounded-[26px] border-2 p-6 text-center" style={{ borderColor: 'var(--lp-line)', background: 'var(--lp-page)' }}>
            <div className="relative mx-auto w-[168px] h-[168px] rounded-full overflow-hidden flex items-center justify-center" style={{ background: 'var(--lp-pop)', boxShadow: 'inset 0 0 0 3px var(--lp-acc)' }}>
              {it.image
                ? <Picture src={it.image} alt={it.name} loading="lazy" className="w-full h-full object-cover" />
                : <Hex name={it.icon} className="w-24 h-24" />}
            </div>
            <div className="mt-5 text-[11px] font-brand font-bold uppercase tracking-[0.25em]" style={{ color: 'var(--lp-acc)' }}>0{i + 1}{it.amount ? ` · ${it.amount}` : ''}</div>
            <h3 className="font-brand font-extrabold uppercase tracking-wide text-[17px] leading-tight mt-1.5">{it.name}</h3>
            <p className="text-[14px] mt-2 leading-snug" style={{ color: C.muted }}>{it.line}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

/* ── How the protein is made: boxed steps on the deep pouch colour ── */
function MadeHow({ data }) {
  return (
    <section className="text-white" style={{ background: 'linear-gradient(160deg, var(--lp-acc3), var(--lp-acc5))' }}>
      <div className="lp-stripes h-5" />
      <div className="container-x max-w-4xl py-20">
        <SectionHead eyebrow={data.eyebrow} title={data.title} light />
        {data.sub && <p className="text-center text-[17px] mt-4 max-w-2xl mx-auto text-white/90">{data.sub}</p>}
        <ol className="mt-10 rounded-[28px] border-2 divide-y-2" style={{ borderColor: 'var(--lp-pop)' }}>
          {data.steps.map((st, i) => (
            <li key={st.h} className="flex items-center gap-5 px-5 sm:px-8 py-6" style={{ borderColor: 'var(--lp-pop)' }}>
              <Hex name={st.icon} fancy className="shrink-0 w-[68px] h-[68px] sm:w-[84px] sm:h-[84px]" />
              <div>
                <div className="lp-step font-display text-[30px] leading-none" style={{ color: 'var(--lp-pop)' }}>
                  <span className="opacity-60 mr-2">0{i + 1}</span>{st.h}
                </div>
                <p className="text-[15px] sm:text-[16px] mt-1.5 text-white/90">{st.b}</p>
              </div>
            </li>
          ))}
        </ol>
        {data.note && <p className="text-center text-[12px] mt-4 text-white/70">{data.note}</p>}
      </div>
      <div className="lp-stripes h-5" />
    </section>
  )
}

/* ── Complete protein: the nine essential amino acids, from the pack ── */
function CompleteProtein({ data }) {
  const max = Math.max(...data.aminos.map((a) => a.g))
  return (
    <section className="py-20" style={{ background: 'var(--lp-tint)' }}>
      <div className="container-x grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 items-center">
        <div>
          <SectionHead eyebrow={data.eyebrow} title={data.title} left />
          <p className="text-[17px] mt-4 leading-relaxed" style={{ color: '#2B3442' }}>{data.body}</p>
          {data.mascot && <Picture src={data.mascot} alt="" loading="lazy" className="float-right w-[120px] sm:w-[170px] h-auto mix-blend-multiply -mt-4 ml-3" />}
          <div className="grid grid-cols-2 gap-3 mt-7 max-w-md clear-both">
            {data.stats.map((st) => (
              <div key={st.label} className="rounded-[22px] border-2 px-5 py-4" style={{ background: 'var(--lp-pop)', borderColor: 'var(--lp-acc)' }}>
                <div className="font-display text-[44px] leading-none" style={{ color: 'var(--lp-acc)' }}>{st.value}<span className="text-[22px] ml-1">{st.unit}</span></div>
                <div className="text-[12px] font-brand font-bold uppercase tracking-[0.15em] mt-1.5" style={{ color: 'var(--lp-acc4)' }}>{st.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[28px] bg-white border-2 p-5 sm:p-7" style={{ borderColor: 'var(--lp-line)' }}>
          <div className="flex items-center justify-between text-[11px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.muted }}>
            <span>Essential amino acid</span><span>g per scoop</span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {data.aminos.map((a) => (
              <li key={a.name} className="grid grid-cols-[112px_1fr_44px] sm:grid-cols-[130px_1fr_48px] items-center gap-3 text-[14px]">
                <span className="font-semibold">{a.name}{a.bcaa && <sup className="ml-0.5 text-[9px] font-bold" style={{ color: 'var(--lp-acc)' }}>BCAA</sup>}</span>
                <span className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--lp-tint3)' }}>
                  <span className="block h-full rounded-full" style={{ width: `${(a.g / max) * 100}%`, background: a.bcaa ? 'var(--lp-acc)' : 'var(--lp-tint6)' }} />
                </span>
                <span className="text-right tabular-nums font-bold">{a.g.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          {data.note && <p className="text-[11px] mt-4 leading-relaxed" style={{ color: C.muted }}>{data.note}</p>}
        </div>
      </div>
    </section>
  )
}

/* ── Three-way comparison (PROTON vs whey vs plant) ── */
function Compare3({ data, packImage }) {
  const cell = (v, own) => {
    if (v === true) return <span className="mx-auto w-8 h-8 rounded-full flex items-center justify-center text-white text-[15px] font-bold" style={{ background: own ? 'var(--lp-acc)' : '#2B3442' }}>✓</span>
    if (v === false) return <span className="mx-auto w-8 h-8 rounded-full border-2 flex items-center justify-center text-[13px] opacity-40" style={{ borderColor: 'currentColor' }}>✕</span>
    return <span className="text-[11.5px] sm:text-[13px] leading-tight">{v}</span>
  }
  const grid = 'grid grid-cols-[1.15fr_1fr_1fr_1fr] sm:grid-cols-[1.4fr_1fr_1fr_1fr]'
  return (
    <section className="py-20" style={{ background: 'var(--lp-popSoft)' }}>
      <div className="container-x max-w-4xl">
        {data.mascot && <Picture src={data.mascot} alt="" loading="lazy" className="mx-auto w-[130px] sm:w-[160px] h-auto mix-blend-multiply mb-2" />}
        <SectionHead eyebrow={data.eyebrow} title={data.title} sub={data.sub} />
        <div className="mt-10">
          <div className={`${grid} items-end text-center font-brand font-extrabold uppercase tracking-wider text-[12px] sm:text-[14px]`}>
            <div />
            <div className="rounded-t-[26px] bg-white pt-4 pb-3 px-2" style={{ color: 'var(--lp-acc)' }}>
              <Picture src={packImage} alt="PROTON pouch" loading="lazy" className="mx-auto h-[72px] sm:h-[96px] w-auto object-contain mix-blend-multiply" />
              <div className="mt-1">{data.cols[0]}</div>
            </div>
            {[1, 2].map((n) => (
              <div key={n} className="pb-3">
                {data.colIcons?.[n] && <Hex name={data.colIcons[n]} fancy className="mx-auto w-[58px] h-[58px] sm:w-[72px] sm:h-[72px] mb-2" />}
                {data.cols[n]}
              </div>
            ))}
          </div>
          {data.rows.map(([label, a, b, c], i) => (
            <div key={label} className={`${grid} items-stretch text-center border-t border-dashed`} style={{ borderColor: 'var(--lp-acc)' }}>
              <div className="py-4 pr-2 text-left font-brand font-bold uppercase tracking-wide text-[12px] sm:text-[14px] flex items-center">{label}</div>
              <div className={`bg-white py-4 px-1.5 flex items-center justify-center ${i === data.rows.length - 1 ? 'rounded-b-[26px]' : ''}`}>{cell(a, true)}</div>
              <div className="py-4 px-1.5 flex items-center justify-center">{cell(b)}</div>
              <div className="py-4 px-1.5 flex items-center justify-center">{cell(c)}</div>
            </div>
          ))}
        </div>
        {data.note && <p className="text-center text-[12px] mt-6 max-w-2xl mx-auto leading-relaxed" style={{ color: C.muted }}>{data.note}</p>}
      </div>
    </section>
  )
}

/* ── Frequently bought together ── */
function BoughtTogether({ data }) {
  const { addToCart } = useCart()
  const { navigate } = usePage()
  const items = data.ids.map((id) => productById(id)).filter(Boolean).map((p) => ({ p, v: p.variants[0] }))
  const [on, setOn] = useState(() => Object.fromEntries(items.map(({ p }) => [p.id, true])))
  const [added, setAdded] = useState(false)
  const picked = items.filter(({ p }) => on[p.id])
  const total = picked.reduce((n, { v }) => n + v.price, 0)
  const mrp = picked.reduce((n, { v }) => n + (v.compareAt || v.price), 0)
  const price = (n) => `₹${n.toLocaleString('en-IN')}`
  const addAll = () => {
    picked.forEach(({ p, v }, i) => addToCart(p.id, v.id, 1, i === picked.length - 1))
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }
  return (
    <section className="py-20 bg-white">
      <div className="container-x max-w-5xl">
        <SectionHead eyebrow={data.eyebrow} title={data.title} sub={data.sub} />
        <div className="mt-10 rounded-[28px] p-4 sm:p-6 grid lg:grid-cols-[1fr_300px] gap-5 items-center" style={{ background: 'var(--lp-popSoft)' }}>
          <div className="flex flex-col sm:flex-row items-stretch gap-3 sm:gap-4">
            {items.map(({ p, v }, i) => (
              <div key={p.id} className="contents">
                {i > 0 && <span className="self-center shrink-0 w-10 h-10 rounded-full bg-white border-2 flex items-center justify-center text-xl font-bold" style={{ borderColor: 'var(--lp-acc)', color: 'var(--lp-acc)' }}>+</span>}
                <label className={`relative flex-1 rounded-[22px] bg-white border-2 p-4 cursor-pointer transition ${on[p.id] ? '' : 'opacity-55'}`} style={{ borderColor: on[p.id] ? 'var(--lp-acc)' : 'var(--lp-line)' }}>
                  <input type="checkbox" checked={!!on[p.id]} onChange={() => setOn((o) => ({ ...o, [p.id]: !o[p.id] }))} className="absolute top-4 left-4 w-5 h-5 accent-[color:var(--lp-acc)]" aria-label={`Include ${p.name}`} />
                  <Picture src={p.image} alt={`${p.name} ${p.subtitle}`} loading="lazy" className="mx-auto w-full max-w-[190px] aspect-square object-cover rounded-2xl" />
                  <div className="font-brand font-extrabold uppercase tracking-wide text-[15px] leading-tight mt-3">{p.name}</div>
                  <div className="text-[13px] leading-snug mt-0.5" style={{ color: C.muted }}>{p.subtitle}</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-brand font-extrabold text-[18px]" style={{ color: 'var(--lp-acc)' }}>{price(v.price)}</span>
                    {v.compareAt && <span className="text-[13px] line-through" style={{ color: C.muted }}>{price(v.compareAt)}</span>}
                  </div>
                  <button type="button" onClick={(e) => { e.preventDefault(); navigate('product', { id: p.id }) }} className="text-[12px] underline mt-1" style={{ color: C.muted }}>View product</button>
                </label>
              </div>
            ))}
          </div>
          <div className="rounded-[22px] bg-white p-5">
            {mrp > total && <div className="rounded-full text-center text-[13px] font-brand font-bold uppercase tracking-wider py-2 mb-4" style={{ background: 'var(--lp-pop)', color: 'var(--lp-acc5)' }}>Save {price(mrp - total)} on MRP</div>}
            {mrp > total && (
              <div className="flex items-center justify-between text-[15px] pb-3 border-b" style={{ borderColor: C.line, color: C.muted }}>
                <span>MRP</span><span className="line-through">{price(mrp)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3">
              <span className="text-[15px]" style={{ color: C.muted }}>Total</span>
              <span className="font-brand font-extrabold text-[28px]" style={{ color: 'var(--lp-acc)' }}>{price(total)}</span>
            </div>
            <button onClick={addAll} disabled={!picked.length} className="mt-4 w-full rounded-full text-white font-brand font-bold uppercase tracking-[0.14em] text-[14px] py-4 transition hover:opacity-90 disabled:opacity-40" style={{ background: 'var(--lp-acc)' }}>
              {added ? '✓ Added' : picked.length > 1 ? `Add ${picked.length} to cart` : 'Add to cart'}
            </button>
            {data.note && <p className="text-[11px] mt-3 text-center" style={{ color: C.muted }}>{data.note}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Scrolling ticker in the pouch's cream strip ── */
function Ticker({ items }) {
  const run = [...items, ...items, ...items, ...items]
  return (
    <div className="overflow-hidden border-y-2" style={{ background: 'var(--lp-pop)', borderColor: 'var(--lp-acc5)', color: 'var(--lp-acc5)' }} aria-label={items.join(', ')}>
      <div className="flex w-max animate-marquee py-2.5" style={{ animationDuration: '150s' }} aria-hidden="true">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {run.map((t, i) => (
              <span key={i} className="flex items-center font-brand font-extrabold uppercase tracking-[0.12em] text-[13px] sm:text-[14px] whitespace-nowrap">
                <span className="px-5">{t}</span><span aria-hidden="true">•</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Batch testing accordion ── */
function Testing({ data }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="py-20" style={{ background: 'var(--lp-page)' }}>
      <div className="container-x max-w-3xl">
        <SectionHead eyebrow={data.eyebrow} title={data.title} sub={data.sub} />
        <div className="mt-10 space-y-3">
          {data.items.map((it, i) => (
            <div key={it.h} className="rounded-[20px] bg-white border-2 overflow-hidden" style={{ borderColor: open === i ? 'var(--lp-acc)' : 'var(--lp-line)' }}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full flex items-center gap-4 px-4 sm:px-5 py-3.5 text-left">
                <Hex name={it.icon} fancy className="shrink-0 w-12 h-12" />
                <span className="flex-1 font-brand font-extrabold uppercase tracking-wide text-[15px] sm:text-[16px]">{it.h}</span>
                <span className="text-2xl leading-none" style={{ color: 'var(--lp-acc)' }}>{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p className="px-5 pb-5 pl-[84px] text-[15px] leading-relaxed" style={{ color: C.muted }}>{it.b}</p>}
            </div>
          ))}
        </div>
        {data.note && <p className="text-center text-[12px] mt-5" style={{ color: C.muted }}>{data.note}</p>}
      </div>
    </section>
  )
}

/* ── Hook lines: three loud statements under the hero ── */
function Hooks({ data }) {
  return (
    <section className="py-16 lg:py-20" style={{ background: 'var(--lp-popSoft)' }}>
      <div className="container-x grid lg:grid-cols-3 gap-5">
        {data.map((h, i) => (
          <div key={h.h} className="relative rounded-[26px] bg-white border-2 p-7 pt-9 shadow-[6px_7px_0_var(--lp-acc4)]" style={{ borderColor: 'var(--lp-acc)' }}>
            <span className="absolute -top-4 left-6 rounded-full px-3 py-1 text-[12px] font-brand font-extrabold uppercase tracking-widest" style={{ background: 'var(--lp-acc)', color: 'var(--lp-pop)' }}>0{i + 1}</span>
            <h3 className="lp-step font-display text-[30px] leading-[1.1]" style={{ color: 'var(--lp-acc)' }}>{h.h}</h3>
            <p className="text-[16px] mt-3 leading-relaxed" style={{ color: '#2B3442' }}>{h.b}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ── Low purine: its own band ── */
function LowPurine({ data }) {
  return (
    <section style={{ background: 'var(--lp-pop)' }}>
      <div className="lp-stripes h-5" />
      <div className="container-x py-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-center">
        <div>
          <div className="flex items-center gap-4">
            <Hex name={data.icon || 'shield'} fancy className="shrink-0 w-[84px] h-[84px]" />
            <SectionHead eyebrow={data.eyebrow} title={data.title} left />
          </div>
          <p className="text-[18px] mt-6 leading-relaxed" style={{ color: 'var(--lp-acc5)' }}>{data.body}</p>
        </div>
        <ol className="space-y-3">
          {data.points.map((pt, i) => (
            <li key={pt.h} className="flex items-start gap-4 rounded-[22px] bg-white border-2 p-5" style={{ borderColor: 'var(--lp-acc)' }}>
              <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-brand font-extrabold text-[15px]" style={{ background: 'var(--lp-acc)', color: 'var(--lp-pop)' }}>{i + 1}</span>
              <span>
                <span className="block font-brand font-extrabold uppercase tracking-wide text-[15px]">{pt.h}</span>
                <span className="block text-[15px] mt-1" style={{ color: C.muted }}>{pt.b}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ── Training: what a scoop gives someone who trains ── */
function Training({ data }) {
  return (
    <section className="py-20 bg-white">
      <div className="container-x">
        <SectionHead eyebrow={data.eyebrow} title={data.title} sub={data.sub} />
        <div className="mt-10 grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-5">
          {data.images ? (
            <div className="relative rounded-[28px] overflow-hidden aspect-[8/5] lg:aspect-auto lg:min-h-[320px] grid grid-cols-2 gap-1.5">
              {data.images.map((im) => (
                <div key={im.src} className="relative overflow-hidden">
                  <Picture src={im.src} alt={im.alt || ''} loading="lazy" className="absolute inset-0 w-full h-full object-cover object-[center_25%]" />
                </div>
              ))}
              {data.caption && <div className="absolute inset-x-0 bottom-0 p-6 text-[15px] font-brand font-bold text-white" style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.65), transparent)' }}>{data.caption}</div>}
            </div>
          ) : (
            <div className="relative rounded-[28px] overflow-hidden aspect-square sm:aspect-[4/3] lg:aspect-auto lg:min-h-[320px] flex items-end" style={{ background: data.image ? '#0A2C6E' : 'var(--lp-popSoft)' }}>
              <Picture src={data.image || data.mascot} alt={data.imageAlt || ''} loading="lazy" className={data.image ? 'absolute inset-0 w-full h-full object-cover object-[center_30%]' : 'absolute inset-0 w-full h-full object-contain p-8 mix-blend-multiply'} />
              {data.caption && <div className="relative w-full p-6 text-[15px] font-brand font-bold" style={{ color: data.image ? '#fff' : 'var(--lp-acc5)', background: data.image ? 'linear-gradient(0deg, rgba(0,0,0,0.65), transparent)' : undefined }}>{data.caption}</div>}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-5">
            {data.tiles.map((t) => (
              <div key={t.h} className="rounded-[26px] border-2 p-6" style={{ borderColor: 'var(--lp-line)', background: 'var(--lp-page)' }}>
                <div className="text-[13px] font-brand font-extrabold uppercase tracking-[0.18em]" style={{ color: C.muted }}>{t.h}</div>
                <div className="lp-step font-display text-[52px] leading-none mt-4" style={{ color: 'var(--lp-acc)', fontSize: 'clamp(34px, 4vw, 46px)' }}>{t.value}</div>
                <div className="h-2.5 rounded-full mt-3" style={{ background: 'var(--lp-pop)', boxShadow: 'inset 0 0 0 1.5px var(--lp-acc)' }} />
                <p className="text-[14.5px] mt-3 leading-relaxed" style={{ color: '#2B3442' }}>{t.b}</p>
              </div>
            ))}
          </div>
        </div>
        {data.note && <p className="text-center text-[12px] mt-6 max-w-3xl mx-auto leading-relaxed" style={{ color: C.muted }}>{data.note}</p>}
      </div>
    </section>
  )
}

/* ── Ways to use: sideways slider on the blue band ── */
function Ways({ data }) {
  const ref = useRef(null)
  const move = (d) => ref.current?.scrollBy({ left: d * 300, behavior: 'smooth' })
  const arrow = 'w-11 h-11 rounded-full border-2 text-xl flex items-center justify-center transition hover:bg-[color:var(--lp-pop)] hover:text-[color:var(--lp-acc5)]'
  return (
    <section className="text-white" style={{ background: 'linear-gradient(135deg, var(--lp-acc) 0%, var(--lp-acc3) 55%, var(--lp-acc5) 100%)' }}>
      <div className="lp-stripes h-5" />
      <div className="py-20">
        <div className="container-x flex items-end justify-between gap-6">
          <SectionHead eyebrow={data.eyebrow} title={data.title} sub={null} left light />
          <div className="hidden sm:flex gap-2 shrink-0" style={{ color: 'var(--lp-pop)' }}>
            <button onClick={() => move(-1)} aria-label="Previous" className={arrow} style={{ borderColor: 'var(--lp-pop)' }}>←</button>
            <button onClick={() => move(1)} aria-label="Next" className={arrow} style={{ borderColor: 'var(--lp-pop)' }}>→</button>
          </div>
        </div>
        {data.sub && <p className="container-x text-[17px] mt-3 text-white/90">{data.sub}</p>}
        <div ref={ref} className="mt-10 flex gap-5 overflow-x-auto snap-x snap-mandatory px-5 sm:px-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {data.items.map((it, i) => (
            <article key={it.h} className="snap-start shrink-0 w-[260px] sm:w-[290px]">
              <div className="relative aspect-square rounded-[24px] overflow-hidden flex items-center justify-center" style={{ background: 'var(--lp-pop)' }}>
                {it.image
                  ? <Picture src={it.image} alt={it.alt || it.h} loading="lazy" className="w-full h-full object-cover" />
                  : <Hex name={it.icon} fancy className="w-28 h-28" />}
                <span className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-brand font-extrabold uppercase tracking-widest" style={{ background: 'var(--lp-acc5)', color: 'var(--lp-pop)' }}>0{i + 1}</span>
              </div>
              <h3 className="lp-step font-display text-[30px] leading-none mt-5 text-center" style={{ color: 'var(--lp-pop)' }}>{it.h}</h3>
              <p className="text-[15px] mt-2 text-center text-white/90 leading-snug px-2">{it.b}</p>
            </article>
          ))}
        </div>
        {data.note && <p className="container-x text-[12.5px] mt-6 text-white/75 max-w-3xl">{data.note}</p>}
      </div>
      <div className="lp-stripes h-5" />
    </section>
  )
}

/* ── Full-screen image viewer ─────────────────────────────
   Swipe or arrows to move between images; tap/click to zoom in at that point,
   then drag (or move the mouse) to look around; tap again to zoom out. */
function Lightbox({ images, start, alt, onClose }) {
  const [i, setI] = useState(start)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const box = useRef(null)
  const touch = useRef(null)
  const go = (d) => { setZoom(false); setI((n) => (n + d + images.length) % images.length) }
  const close = () => onClose(i)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  })

  const pointTo = (x, y) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    const px = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))
    const py = Math.min(100, Math.max(0, ((y - r.top) / r.height) * 100))
    setOrigin(`${px}% ${py}%`)
  }

  return (
    <div className="fixed inset-0 z-[70] bg-[#05070d] text-white flex flex-col" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div className="flex items-center justify-between px-4 py-3 shrink-0">
        <span className="text-[14px] font-brand font-semibold">{i + 1} / {images.length}</span>
        <span className="hidden sm:block text-[12px] text-white/60">{zoom ? 'Move to look around · click to zoom out' : 'Click the image to zoom'}</span>
        <button onClick={close} aria-label="Close" className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-2xl flex items-center justify-center">×</button>
      </div>
      <div
        ref={box}
        className={`relative flex-1 min-h-0 overflow-hidden flex items-center justify-center ${zoom ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'}`}
        onClick={(e) => { if (!zoom) pointTo(e.clientX, e.clientY); setZoom((z) => !z) }}
        onMouseMove={(e) => zoom && pointTo(e.clientX, e.clientY)}
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, moved: false } }}
        onTouchMove={(e) => {
          if (!touch.current) return
          touch.current.moved = true
          if (zoom) pointTo(e.touches[0].clientX, e.touches[0].clientY)
        }}
        onTouchEnd={(e) => {
          const t = touch.current
          touch.current = null
          if (!t || zoom || !t.moved) return
          const dx = e.changedTouches[0].clientX - t.x
          if (Math.abs(dx) > 40) { e.preventDefault(); go(dx < 0 ? 1 : -1) }
        }}
      >
        <Picture
          key={images[i]}
          src={images[i]}
          alt={alt}
          draggable={false}
          className="max-w-full max-h-full object-contain select-none transition-transform duration-200 ease-out"
          style={{ transform: zoom ? 'scale(2.4)' : 'none', transformOrigin: origin }}
        />
        {images.length > 1 && !zoom && (
          <>
            <button onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous image" className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#141414] text-2xl flex items-center justify-center">‹</button>
            <button onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next image" className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[#141414] text-2xl flex items-center justify-center">›</button>
          </>
        )}
      </div>
      <div className="shrink-0 flex gap-2 overflow-x-auto px-4 py-3 justify-start sm:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {images.map((src, n) => (
          <button key={src} onClick={() => { setZoom(false); setI(n) }} aria-label={`Image ${n + 1}`} className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 ${n === i ? 'border-white' : 'border-transparent opacity-50'}`}>
            <Picture src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}
