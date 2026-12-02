import { useEffect, useRef, useState } from 'react'
import { BENEFIT_ICONS } from '../lib/benefitIcons.jsx'
import { useCart } from '../context/CartContext.jsx'
import { usePage } from '../context/RouterContext.jsx'
import { productById, products, tiers } from '../data/products.js'
import { stacks, pricingFor } from '../data/stacks.js'
import ProductVisual from './ProductVisual.jsx'
import ProductGallery from './ProductGallery.jsx'
import Picture from './Picture.jsx'
import IngredientShowcase from './IngredientShowcase.jsx'
import HomeReels from './HomeReels.jsx'
import Footer from './Footer.jsx'
import StickyProductCTA from './StickyProductCTA.jsx'
import LabTested from './LabTested.jsx'
import ProblemStory from './ProblemStory.jsx'
import { track } from '../lib/metaPixel.js'

// "50 servings" / "30 days" → per-day price string, e.g. "₹40/day"
function perDay(variant) {
  const m = /(\d+)\s*(servings|days)/i.exec(variant?.sub || '')
  if (!m) return null
  const days = Number(m[1])
  if (!days) return null
  return `₹${Math.round(variant.price / days).toLocaleString('en-IN')}/day`
}

export default function ProductDetail({ productId }) {
  const product = productById(productId)
  const { addToCart, openCart } = useCart()
  const { navigate } = usePage()
  const [variantId, setVariantId] = useState(product?.variants[0]?.id)
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [adding, setAdding] = useState(false)

  // Scroll to top when product changes
  useEffect(() => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' })
    if (product) setVariantId(product.variants[0].id)
  }, [productId])

  // Scroll-reveal for product page sections — runs AFTER this component renders,
  // so elements are guaranteed in the DOM (lazy import resolved).
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('[data-reveal-stagger], [data-reveal]').forEach(el => el.setAttribute('data-revealed', ''))
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-revealed', '')
            obs.unobserve(e.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('[data-reveal-stagger]:not([data-revealed]), [data-reveal]:not([data-revealed])').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [productId])

  useEffect(() => {
    if (!product) return
    const entryVariant = product.variants[0]
    track('ViewContent', {
      content_ids: [entryVariant?.id || product.id],
      content_type: 'product',
      value: entryVariant?.price,
      currency: 'INR',
    })
  }, [productId])

  if (!product) {
    return (
      <section className="pt-40 pb-32 container-x text-center">
        <div className="eyebrow mb-3">404</div>
        <h1 className="font-display text-4xl font-bold mb-4">Product not found</h1>
        <button onClick={() => navigate('shop')} className="btn-primary">Back to shop</button>
      </section>
    )
  }

  const pdp = product.pdp
  const variant = product.variants.find((v) => v.id === variantId)
  const stackProducts = (pdp?.stackWith || [])
    .map((id) => productById(id))
    .filter(Boolean)

  // Bundle upsell — the best stack this product belongs to (highest discount,
  // then fewest extra products). The discount is real: the same stack matcher
  // runs in the cart and on the server, so the saving survives to Razorpay.
  const upsellStack =
    (pdp?.upsellStackId && stacks.find((s) => s.id === pdp.upsellStackId)) ||
    stacks
      .filter((s) => s.items.some((it) => it.productId === product.id))
      .sort((a, b) => b.discount - a.discount || a.items.length - b.items.length)[0]
  const upsellPartners = (upsellStack?.items || [])
    .filter((it) => it.productId !== product.id)
    .map((it) => productById(it.productId))
    .filter(Boolean)

  const handleAdd = () => {
    setAdding(true)
    addToCart(product.id, variantId, 1, true)   // open the cart so checkout is one tap away
    setTimeout(() => setAdding(false), 900)
  }

  const handleAddStack = () => {
    upsellStack.items.forEach((it) => addToCart(it.productId, it.variantId, 1, false))
    setTimeout(openCart, 250)
  }

  // Reviews render in one of two slots: early (right after "What's inside")
  // when pdp.reviewsEarly is set, otherwise in their usual place lower down.
  const allReviews = pdp?.reviews || []
  const shownReviews = showAllReviews ? allReviews : allReviews.slice(0, 6)
  const reviewsSection = allReviews.length > 0 ? (
      <section id="pdp-reviews" className="py-24 bg-gradient-to-b from-ink-800/30 to-ink scroll-mt-20">
        <div className="container-x">
          <div className="max-w-2xl mb-8">
            <div className="eyebrow mb-5">Customer reviews</div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
              Real men. Real results.
            </h2>
          </div>
          {pdp.reviewPhotos?.length > 0 && (
            <div className="mb-10">
              <div className="text-[10px] uppercase tracking-[0.25em] text-bone/45 font-brand font-semibold mb-3">From our customers</div>
              <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {pdp.reviewPhotos.map((src) => (
                  <div key={src} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-bone/15">
                    <Picture src={src} alt="Customer photo of T-REX" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div data-reveal-stagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {shownReviews.map((r) => (
              <article key={r.name} className="card-lift p-6 rounded-2xl border border-bone/10 bg-ink-800/40 flex flex-col">
                {r.rating > 0 && (
                  <div className="flex items-center gap-1 text-amber mb-3">
                    {Array.from({ length: r.rating }).map((_, i) => <span key={i}>★</span>)}
                    {Array.from({ length: 5 - r.rating }).map((_, i) => <span key={i} className="text-bone/15">★</span>)}
                  </div>
                )}
                {r.title && <h3 className="font-display font-semibold text-lg leading-snug mb-3">"{r.title}"</h3>}
                <p className="text-bone/65 text-[14px] leading-relaxed flex-1 mb-5">{r.title ? r.body : `“${r.body}”`}</p>
                <div className="flex items-center gap-3 pt-4 border-t border-bone/5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber/40 to-rust/30 flex items-center justify-center font-display font-bold text-bone text-sm">
                    {r.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-[11px] text-bone/40">{r.source || [r.city, r.age].filter(Boolean).join(' · ')}</div>
                  </div>
                  {r.rating > 0 && (
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-forest/80">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                      Verified
                    </div>
                  )}
                </div>
                {r.time && <div className="text-[10px] uppercase tracking-widest text-bone/30 mt-2">{r.time}</div>}
              </article>
            ))}
          </div>
          {allReviews.length > 6 && (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => setShowAllReviews((v) => !v)} className="btn-ghost text-sm">
                {showAllReviews ? 'Show fewer reviews' : `Show all ${allReviews.length} reviews`}
              </button>
            </div>
          )}
        </div>
      </section>
  ) : null

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative pt-28 pb-20 lg:pb-24 overflow-hidden gradient-amber grain">
        <div className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-amber/10 blur-[140px] pointer-events-none" />

        <div className="container-x relative">
          {/* Breadcrumb */}
          <nav className="mb-10 text-xs uppercase tracking-widest text-bone/45 flex items-center gap-2">
            <button onClick={() => navigate('home')} className="hover:text-amber transition">Home</button>
            <span>/</span>
            <button onClick={() => navigate('shop')} className="hover:text-amber transition">Shop</button>
            <span>/</span>
            <span className="text-bone/80">{product.name}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Visual */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="max-w-md mx-auto">
                <ProductGallery product={product} />
              </div>
              {pdp?.metrics && (
                <div className={`grid ${pdp.metrics.length === 5 ? 'grid-cols-6' : 'grid-cols-2'} gap-3 mt-6 max-w-md mx-auto`}>
                  {pdp.metrics.map((m, i) => (
                    <div
                      key={m.label}
                      className={`p-4 rounded-xl border border-bone/10 bg-ink-800/40 ${
                        pdp.metrics.length === 5 ? (i < 3 ? 'col-span-2' : 'col-span-3') : ''
                      }`}
                    >
                      <div className="font-display font-bold text-amber text-xl leading-none">{m.value}</div>
                      <div className="text-[10px] uppercase tracking-widest text-bone/45 mt-1.5">{m.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="lg:col-span-6">
              {product.tier && false && (
                <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold mb-5 px-3 py-1 rounded-full bg-amber/15 text-amber border border-amber/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber" />
                  {tiers[product.tier]?.label || product.tier} · {tiers[product.tier]?.role}
                </div>
              )}

              <h1 className="font-display font-black text-5xl lg:text-6xl leading-[0.95] tracking-tightest mb-3">
                {product.name}
              </h1>
              <p className="font-display italic text-2xl text-amber-light mb-4">{product.subtitle}</p>

              {pdp?.reviews?.length > 0 && (
                <button
                  onClick={() => document.getElementById('pdp-reviews')?.scrollIntoView({ behavior: 'smooth' })}
                  className="flex items-center gap-2 mb-5 group"
                >
                  <span className="text-amber text-sm tracking-tight">
                    {'★'.repeat(5)}
                  </span>
                  <span className="text-sm font-semibold text-bone">
                    {(() => { const rated = pdp.reviews.filter((r) => r.rating > 0); return rated.length ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1) : '' })()}
                  </span>
                  <span className="text-[11px] uppercase tracking-widest text-bone/50 group-hover:text-amber transition underline underline-offset-4 decoration-bone/25">
                    {pdp.reviews.length} customer review{pdp.reviews.length > 1 ? 's' : ''}
                  </span>
                </button>
              )}

              <p className="text-lg text-bone/75 leading-relaxed mb-8">{pdp?.heroClaim || product.description}</p>

              {/* Variant selector */}
              {product.variants.length > 1 ? (
                <div className="space-y-2 mb-6">
                  <div className="eyebrow text-[10px]">Choose size</div>
                  {product.variants.map((v) => {
                    const active = v.id === variantId
                    return (
                      <button
                        key={v.id}
                        onClick={() => setVariantId(v.id)}
                        className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl border text-sm transition ${
                          active
                            ? 'border-amber bg-amber/10'
                            : 'border-bone/10 hover:border-bone/30'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-bone flex items-center gap-2">
                            {v.label}
                            {v.popular && (
                              <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full bg-amber text-ink">Most popular</span>
                            )}
                          </div>
                          <div className="text-[11px] uppercase tracking-widest text-bone/45">{v.sub}</div>
                          {v.prepaidOnly && (
                            <div className="text-[10px] text-amber-light/80 mt-0.5">Online payment only</div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-display font-bold text-bone">₹{v.price.toLocaleString('en-IN')}</div>
                          {v.compareAt && (
                            <div className="text-[10px] text-bone/40 line-through">₹{v.compareAt.toLocaleString('en-IN')}</div>
                          )}
                          {perDay(v) && (
                            <div className="text-[10px] text-amber-light/80">{perDay(v)}</div>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="mb-6">
                  <div className="text-[10px] uppercase tracking-widest text-bone/45 mb-1">{variant.label} · {variant.sub}</div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-bold text-4xl text-bone">₹{variant.price.toLocaleString('en-IN')}</span>
                    {variant.compareAt && (
                      <span className="text-bone/40 line-through text-lg">₹{variant.compareAt.toLocaleString('en-IN')}</span>
                    )}
                    {perDay(variant) && (
                      <span className="text-sm text-amber-light/90 font-semibold">{perDay(variant)}</span>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={handleAdd}
                disabled={adding}
                className={`w-full py-4 rounded-full font-semibold transition-all duration-300 text-base ${
                  adding ? 'bg-forest text-bone' : 'btn-primary'
                }`}
              >
                {adding ? '✓ Added to cart' : `Add to Cart — ₹${variant.price.toLocaleString('en-IN')}`}
              </button>

              {/* The ₹200 prepaid saving, shown at the price instead of only in the footer */}
              {!variant.prepaidOnly && (
                <p className="mt-2 text-center text-[13px] text-bone/70">
                  Pay online: <span className="text-amber font-semibold">₹{(variant.price - 200).toLocaleString('en-IN')}</span>
                  <span className="text-bone/45"> · save ₹200</span>
                </p>
              )}

              {/* Said here rather than sprung at checkout — finding COD gone after
                  typing an address is how carts get abandoned. */}
              {variant.prepaidOnly && (
                <p className="mt-2 text-center text-[11px] text-bone/50">
                  {variant.label} is online payment only — Cash on Delivery isn’t available for this pack.
                </p>
              )}

              {/* Dispatch urgency — a concrete reason to act now */}
              <div className="mt-3 flex items-center justify-center gap-2 text-[11px] uppercase tracking-widest text-bone/55 font-brand">
                <svg className="w-3.5 h-3.5 text-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
                Ships within 24 hours · Delivery in 2–5 days
              </div>

              {/* Bundle upsell — surface the best stack this product belongs to */}
              {upsellStack && upsellPartners.length > 0 && (() => {
                const price = pricingFor(upsellStack)
                return (
                  <div className="mt-4 p-4 rounded-xl border border-amber/25 bg-amber/5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[9px] uppercase tracking-[0.22em] text-amber font-brand font-bold mb-1">
                          {upsellStack.name} · Save {Math.round(upsellStack.discount * 100)}%
                        </div>
                        <div className="text-sm font-semibold text-bone leading-snug">
                          Pairs with {upsellPartners.map((p) => p.name).join(' + ')}
                        </div>
                        <div className="text-[12px] text-bone/55 mt-1">
                          <span className="text-bone font-semibold">₹{price.price.toLocaleString('en-IN')}</span>
                          {' '}<span className="line-through text-bone/35">₹{price.mrp.toLocaleString('en-IN')}</span>
                          {' '}· save ₹{price.save.toLocaleString('en-IN')} — applied at checkout
                        </div>
                      </div>
                      <button
                        onClick={handleAddStack}
                        className="btn-primary flex-shrink-0 !py-2.5 !px-4 text-xs whitespace-nowrap"
                      >
                        Add stack
                      </button>
                    </div>
                  </div>
                )
              })()}

              <div className="grid grid-cols-3 gap-2 mt-6 text-[10px] uppercase tracking-widest text-bone/50 text-center font-brand">
                <div className="p-3 border border-bone/10 rounded-xl">
                  <div className="text-amber font-bold mb-1">Free</div>
                  Pan-India shipping
                </div>
                <div className="p-3 border border-bone/10 rounded-xl">
                  <div className="text-amber font-bold mb-1">COD</div>
                  No extra charge
                </div>
                <button
                  onClick={() => navigate('label', { id: product.id })}
                  className="p-3 border border-amber/30 rounded-xl hover:bg-amber/10 transition cursor-pointer"
                >
                  <div className="text-amber font-bold mb-1">{pdp?.labBadge?.top || '3rd Party'}</div>
                  {pdp?.labBadge?.sub || 'Lab tested ↗'}
                </button>
              </div>

              <button
                onClick={() => navigate('label', { id: product.id })}
                className="w-full mt-3 py-3 rounded-xl border border-bone/15 text-[11px] uppercase tracking-widest text-bone/70 hover:border-amber hover:text-amber transition font-brand"
              >
                {pdp?.labelLinkText || <>View full label, ingredients &amp; lab report →</>}
              </button>
              <p className="mt-3 text-center text-[10px] uppercase tracking-widest text-bone/40 font-brand">
                {pdp?.trustLine || 'FSSAI Licensed · AYUSH Certified · Mfg. Lic. AL946M · Ayurvedic Proprietary Medicine'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Problem story first (hook → day on low → signs), then benefits read as the answer ── */}
      {pdp?.problem?.signs && (
        <ProblemStory
          problem={pdp.problem}
          onCta={() => document.getElementById('benefits')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        />
      )}

      {/* ── Benefits: ad traffic needs to know what it does early ── */}
      {pdp?.benefits && <BenefitsSection benefits={pdp.benefits} timeline={pdp.timeline} heading={pdp.benefitsHeading} image={pdp.benefitsImage} imageAlt={pdp.benefitsImageAlt} />}

      {/* ── Mid-page buy: no scrolling back up after reading the benefits ── */}
      {pdp?.midCta && variant && (
        <section className="pb-20">
          <div className="container-x">
            <div className="rounded-3xl border border-amber/30 bg-gradient-to-r from-amber/[0.12] via-ink-800/60 to-ink p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 md:gap-8">
              {pdp.midCta.image && (
                <div className="rounded-2xl overflow-hidden border border-bone/10 w-full max-w-sm mx-auto md:mx-0 md:w-56 shrink-0">
                  <Picture
                    src={pdp.midCta.image}
                    alt={pdp.midCta.imageAlt || ''}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[4/5] object-cover"
                  />
                </div>
              )}
              <div className="md:flex-1">
                <div className="font-display text-2xl lg:text-3xl font-bold tracking-tightest leading-tight">{pdp.midCta.title}</div>
                {pdp.midCta.sub && <p className="text-bone/60 text-sm mt-2 leading-relaxed">{pdp.midCta.sub}</p>}
              </div>
              <button type="button" onClick={handleAdd} className="btn-primary whitespace-nowrap">
                {pdp.midCta.button || 'Add to cart'} · ₹{variant.price.toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Forged band (volcano video / tinted ingredient photo) ── */}
      <ForgeBand product={product} />

      {/* ── Problem (with image + everyday situations) ───── */}
      {pdp?.problem?.image && !pdp.problem.signs && (
        <section className="py-24 bg-gradient-to-b from-ink to-ink-800/30">
          <div className="container-x grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden border border-bone/10">
              <Picture
                src={pdp.problem.image}
                alt={pdp.problem.imageAlt || ''}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/5] object-cover"
              />
            </div>
            <div>
              <div className="eyebrow mb-5">The Problem</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05] mb-6">
                {pdp.problem.title}
              </h2>
              <p className="text-lg text-bone/70 leading-relaxed mb-8">{pdp.problem.body}</p>
              {pdp.problem.situations?.length > 0 && (
                <ul className="divide-y divide-bone/10 border-y border-bone/10">
                  {pdp.problem.situations.map((s, i) => (
                    <li key={s.h} className="flex gap-5 py-4">
                      <span className="font-display font-bold text-amber text-sm pt-0.5 tabular-nums">0{i + 1}</span>
                      <div>
                        <div className="font-semibold text-bone">{s.h}</div>
                        <div className="text-bone/60 text-[15px] leading-relaxed">{s.b}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {pdp.problem.closing && (
                <p className="mt-7 pl-5 border-l-2 border-amber/60 text-bone/70 leading-relaxed">{pdp.problem.closing}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Problem (text only) ───────────────────────────── */}
      {pdp?.problem && !pdp.problem.image && !pdp.problem.signs && (
        <section className="py-24 bg-gradient-to-b from-ink to-ink-800/30">
          <div className="container-x max-w-4xl">
            <div className="eyebrow mb-5">The Problem</div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05] mb-8">
              {pdp.problem.title}
            </h2>
            <p className="text-xl text-bone/70 leading-relaxed">{pdp.problem.body}</p>
          </div>
        </section>
      )}

      {/* ── Mechanism ─────────────────────────────────────── */}
      {pdp?.mechanism && (
        <section className="py-24">
          <div className="container-x">
            <div className="max-w-2xl mb-12">
              <div className="eyebrow mb-5">{pdp.mechanism.eyebrow || 'The Mechanism'}</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                {pdp.mechanism.title}
              </h2>
            </div>
            <div data-reveal-stagger className="grid md:grid-cols-3 gap-5">
              {pdp.mechanism.steps.map((s, i) => {
                /* Per-step icon SVGs — amber/gold toned */
                const icons = [
                  /* 01 — Liquid drop */
                  <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9" aria-hidden>
                    <path d="M20 5C20 5 9 17 9 24.5C9 30.85 13.93 36 20 36C26.07 36 31 30.85 31 24.5C31 17 20 5 20 5Z"
                          fill="rgba(245,176,55,0.18)" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M14 26C14 26 14 30 20 30" stroke="rgb(245,176,55)" strokeWidth="1.4"
                          strokeLinecap="round" strokeOpacity="0.5"/>
                  </svg>,
                  /* 02 — Mortar & pestle */
                  <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9" aria-hidden>
                    <ellipse cx="20" cy="28" rx="11" ry="4.5" fill="rgba(245,176,55,0.12)" stroke="rgb(245,176,55)" strokeWidth="1.5"/>
                    <path d="M9 28V22C9 16.48 14.37 12 20 12C25.63 12 31 16.48 31 22V28"
                          fill="rgba(245,176,55,0.08)" stroke="rgb(245,176,55)" strokeWidth="1.5"/>
                    <path d="M25 12L30 6" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                    <circle cx="31.5" cy="5" r="2" fill="rgb(245,176,55)" fillOpacity="0.7"/>
                  </svg>,
                  /* 03 — Herb cluster */
                  <svg viewBox="0 0 40 40" fill="none" className="w-9 h-9" aria-hidden>
                    <path d="M20 36V22" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M20 26C20 26 14 21 7 22C7 22 7 29 13 31.5L20 34"
                          fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                    <path d="M20 24C20 24 26 19 33 20C33 20 33 27 27 29.5L20 32"
                          fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                    <path d="M20 22C20 22 18 14 13 10C13 10 17 18 20 22Z"
                          fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                    <path d="M20 20C20 20 23 12 28 9C28 9 24 17 20 20Z"
                          fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                  </svg>,
                ]

                return (
                  <div key={s.h} className="relative card-lift rounded-2xl border border-amber/20 bg-ink-800/50 overflow-hidden flex flex-col">
                    {/* Amber top stripe */}
                    <div className="h-[2px] bg-gradient-to-r from-amber via-amber/40 to-transparent flex-shrink-0" />

                    <div className="p-7 flex flex-col gap-6 flex-1">

                      {/* ── Icon circle ── */}
                      <div className="relative w-[68px] h-[68px] flex-shrink-0">
                        {/* Dashed amber ring */}
                        <svg viewBox="0 0 68 68" className="absolute inset-0 w-full h-full" aria-hidden>
                          <circle cx="34" cy="34" r="32"
                            stroke="rgb(245,176,55)" strokeOpacity="0.35"
                            strokeWidth="1.5" strokeDasharray="4 5"
                            fill="none"/>
                        </svg>
                        {/* Solid inner circle */}
                        <div className="absolute inset-[10px] rounded-full bg-amber/5 border border-amber/25 flex items-center justify-center">
                          {icons[i]}
                        </div>
                      </div>

                      {/* ── Number · divider · heading ── */}
                      <div className="flex items-center gap-3">
                        <span className="font-display font-black text-[2rem] leading-none text-amber tracking-tighter flex-shrink-0">
                          0{i + 1}<span className="text-amber/50">.</span>
                        </span>
                        {/* Vertical divider */}
                        <div className="w-px h-8 bg-amber/40 flex-shrink-0" />
                        <h3 className="font-display font-bold text-[0.95rem] uppercase tracking-widest text-bone leading-snug">
                          {s.h}
                        </h3>
                      </div>

                      {/* ── Body ── */}
                      <p className="text-bone/60 leading-relaxed text-[14px]">{s.b}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            {product.id === 'trex-liquid' && (
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button onClick={() => navigate('shilajit-guide')} className="btn-ghost text-sm">
                  Read the Shilajit purity guide →
                </button>
                <span className="text-[13px] text-bone/50">How our Shilajit is collected, purified over 15 days, and how to spot fake.</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Protocol, early placement (right after the mechanism) ── */}
      {pdp?.protocol?.early && (
        <section className="pb-24">
          <div className={pdp.protocol.image ? 'container-x grid lg:grid-cols-2 gap-12 lg:gap-16 items-center' : 'container-x max-w-3xl'}>
            {pdp.protocol.image && (
              <div className="rounded-3xl overflow-hidden border border-bone/10 lg:order-2">
                <Picture
                  src={pdp.protocol.image}
                  alt={pdp.protocol.imageAlt || ''}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/5] object-cover"
                />
              </div>
            )}
            <ProtocolSteps protocol={pdp.protocol} />
          </div>
        </section>
      )}

      {/* ── What's inside (ingredients showcase) ──────────── */}
      <IngredientShowcase product={product} />

      {/* ── Reviews, early slot: proof right after the ingredients ── */}
      {pdp?.reviewsEarly && reviewsSection}

      {/* ── T-REX videos ── */}
      {product.id === 'trex-liquid' && (
        <HomeReels ids={['hand', 'customer-ad', 'gym-ritual', 'match-day', 'brand-film', 'stack-creator', 'interview', 'dad-secret', 'stack-36']} eyebrow="Watch" title={['T-REX', 'in action.']} currentId="trex-liquid" />
      )}

      {/* ── Lifestyle image grid ──────────────────────────── */}
      {pdp?.lifestyle?.items?.length > 0 && (
        <section className="py-24">
          <div className="container-x">
            <div className="max-w-2xl mb-12">
              <div className="eyebrow mb-5">{pdp.lifestyle.eyebrow}</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                {pdp.lifestyle.title?.[0]}{' '}
                <span className="italic font-medium text-amber-light">{pdp.lifestyle.title?.[1]}</span>
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {pdp.lifestyle.items.map((it) => (
                <figure key={it.src} className="group relative rounded-2xl overflow-hidden border border-bone/10">
                  <Picture
                    src={it.src}
                    alt={it.alt || ''}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-10 bg-gradient-to-t from-black/75 to-transparent text-[11px] uppercase tracking-[0.2em] text-bone/90">
                    {it.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Evidence ──────────────────────────────────────── */}
      {pdp?.evidence?.length > 0 && (
        <section className="py-24 bg-gradient-to-b from-ink-800/30 to-ink">
          <div className="container-x">
            <div className="max-w-2xl mb-12">
              <div className="eyebrow mb-5">The Evidence</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                We don't make claims.<br/>
                <span className="italic font-medium text-amber-light">We cite studies.</span>
              </h2>
            </div>
            <div className="space-y-4 max-w-4xl">
              {pdp.evidence.map((e, i) => (
                <article key={i} className="card-lift p-6 rounded-2xl border border-bone/10 bg-ink-800/40 grid md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-5">
                    <div className="text-[11px] uppercase tracking-widest text-amber mb-1">Study {i + 1}</div>
                    <div className="font-display font-semibold text-bone leading-tight">{e.study}</div>
                  </div>
                  <div className="md:col-span-6 text-bone/70 text-[15px] leading-relaxed">{e.finding}</div>
                  <div className="md:col-span-1 text-[10px] uppercase tracking-widest text-bone/40 md:text-right break-all">
                    {e.source}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Protocol + Who-for/Not-for ─────────────────────── */}
      <section className="py-24">
        <div className="container-x grid lg:grid-cols-2 gap-12">
          {pdp?.protocol && !pdp.protocol.early && <ProtocolSteps protocol={pdp.protocol} />}

          {(pdp?.whoFor || pdp?.whoNotFor) && (
            <div className={`grid gap-6 ${pdp?.protocol?.early ? 'lg:col-span-2 lg:grid-cols-2' : ''}`}>
              {pdp?.whoFor && (
                <div className="p-6 rounded-2xl border border-amber/20 bg-amber/5">
                  <div className="eyebrow mb-3 text-amber">Built for</div>
                  <ul className="space-y-2">
                    {pdp.whoFor.map((w) => (
                      <li key={w} className="flex items-start gap-2 text-bone/85 text-[15px]">
                        <span className="text-amber mt-0.5">✓</span>{w}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {pdp?.whoNotFor && (
                <div className="p-6 rounded-2xl border border-rust/30 bg-rust/5">
                  <div className="eyebrow mb-3 text-rust">Not for</div>
                  <ul className="space-y-2">
                    {pdp.whoNotFor.map((w) => (
                      <li key={w} className="flex items-start gap-2 text-bone/85 text-[15px]">
                        <span className="text-rust mt-0.5">✕</span>{w}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Timeline (for T-Rex Liquid) ─────────────────────── */}
      {pdp?.timeline && !pdp?.benefits && (
        <section className="py-24 bg-gradient-to-b from-ink to-ink-800/30">
          <div className="container-x">
            <div className="max-w-2xl mb-12">
              <div className="eyebrow mb-5">The 90-Day Curve</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                What changes when.
              </h2>
            </div>
            <div className="space-y-4 max-w-3xl">
              {pdp.timeline.map((t, i) => {
                const num = t.week.split(' ')[1].padStart(2, '0')
                const icons = [
                  /* Week 1 — Crescent moon (sleep) */
                  <svg key="moon" viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden>
                    <path d="M21 7C15 7 10 12 10 18C10 24 15 29 21 29C24.5 29 27.7 27.3 29.6 24.6C27.5 25.1 25.1 25 23 23.8C18.3 21.2 16.2 15.5 18 10.2C18.9 7.9 19.8 7.2 21 7Z"
                          fill="rgba(245,176,55,0.18)" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinejoin="round"/>
                    <circle cx="27.5" cy="9.5" r="1.5" fill="rgb(245,176,55)" fillOpacity="0.65"/>
                    <circle cx="30.5" cy="13.5" r="1" fill="rgb(245,176,55)" fillOpacity="0.45"/>
                    <circle cx="28.5" cy="6.5" r="0.8" fill="rgb(245,176,55)" fillOpacity="0.35"/>
                  </svg>,
                  /* Week 4 — Flexed arm (strength) */
                  <svg key="arm" viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden>
                    <path d="M8 26C8 26 7 20 10 17C12 15 14 15 15 13C16.2 10.8 16 8.5 18.5 7.5C21.5 6.5 24.5 9 25 12C25.4 14.2 24.5 16 23 17.5L26 20.5C28 22.5 28 26 26 27C24.2 27.8 22 27 21 25L19 22C18 23 16.5 24 14.5 24C11.5 24 9.5 25.5 8.5 27L8 26Z"
                          fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                  </svg>,
                  /* Week 8 — Male symbol (testosterone) */
                  <svg key="male" viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden>
                    <circle cx="15.5" cy="22" r="8.5" fill="rgba(245,176,55,0.12)" stroke="rgb(245,176,55)" strokeWidth="1.5"/>
                    <path d="M22 16L29.5 8.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M24.5 8.5H29.5V13.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>,
                  /* Week 12 — Mountain with flag (new baseline) */
                  <svg key="mountain" viewBox="0 0 36 36" fill="none" className="w-8 h-8" aria-hidden>
                    <path d="M3 30L13 13L18.5 21.5L23 15L33 30H3Z"
                          fill="rgba(245,176,55,0.12)" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M23 15V8" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M23 8L28.5 10.8L23 13.5" fill="rgba(245,176,55,0.3)" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinejoin="round"/>
                  </svg>,
                ]

                return (
                  <div key={t.week} className="flex items-center gap-4 md:gap-5 rounded-2xl border border-amber/20 bg-ink-800/50 px-4 md:px-6 py-4 card-lift">
                    {/* Dashed-ring icon */}
                    <div className="relative flex-shrink-0 w-[64px] h-[64px]">
                      <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full" aria-hidden>
                        <circle cx="32" cy="32" r="30" stroke="rgb(245,176,55)" strokeOpacity="0.35"
                                strokeWidth="1.5" strokeDasharray="4 5" fill="none"/>
                      </svg>
                      <div className="absolute inset-[9px] rounded-full bg-amber/5 border border-amber/25 flex items-center justify-center">
                        {icons[i]}
                      </div>
                    </div>

                    {/* Vertical bar */}
                    <div className="w-px h-12 bg-amber/35 flex-shrink-0" />

                    {/* WEEK + large number */}
                    <div className="flex-shrink-0 w-[4.5rem]">
                      <div className="font-display text-[0.6rem] uppercase tracking-[0.22em] text-bone/45 mb-0.5">Week</div>
                      <div className="font-display font-black text-[2.6rem] leading-none text-amber tracking-tighter">{num}</div>
                    </div>

                    {/* Vertical bar */}
                    <div className="w-px h-12 bg-amber/35 flex-shrink-0" />

                    {/* Description */}
                    <p className="text-bone/65 text-[14px] leading-relaxed">{t.what}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Stack with ───────────────────────────────────── */}
      {stackProducts.length > 0 && (
        <section className="py-24">
          <div className="container-x">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-xl">
                <div className="eyebrow mb-5">Stack with</div>
                <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                  Designed to layer.
                </h2>
                <p className="mt-4 text-bone/65">Recommended companions for the {product.name} protocol.</p>
              </div>
              <button onClick={() => navigate('shop')} className="btn-ghost text-sm">View full catalog →</button>
            </div>

            <div data-reveal-stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {stackProducts.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => navigate('product', { id: sp.id })}
                  className="card-lift group text-left flex flex-col p-3 rounded-3xl border border-bone/10 bg-ink-800/40 hover:border-amber/30 transition"
                >
                  <ProductVisual product={sp} />
                  <div className="p-3 pt-5">
                    <div className="font-display font-bold text-xl mb-1">{sp.name}</div>
                    <div className="text-[11px] uppercase tracking-widest text-bone/45 mb-3">{sp.tagline}</div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display font-bold text-bone">From ₹{sp.variants[0].price.toLocaleString('en-IN')}</span>
                      <span className="text-amber text-sm group-hover:translate-x-1 transition">View →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Reviews (late slot; T-REX shows them earlier) ── */}
      {!pdp?.reviewsEarly && reviewsSection}

      {/* ── FAQ ──────────────────────────────────────────── */}
      {pdp?.faq?.length > 0 && (
        <section className="py-24">
          <div className="container-x grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <div className="eyebrow mb-5">Questions</div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05]">
                Asked & answered.
              </h2>
            </div>
            <div className="lg:col-span-8 border-t border-bone/10">
              {pdp.faq.map((f) => (
                <details key={f.q} className="group border-b border-bone/10">
                  <summary className="cursor-pointer flex items-center justify-between py-5 list-none">
                    <span className="font-display text-lg lg:text-xl pr-6 text-bone group-hover:text-amber transition">{f.q}</span>
                    <span className="flex-shrink-0 w-8 h-8 rounded-full border border-bone/20 flex items-center justify-center text-bone/60 group-open:bg-amber group-open:text-ink group-open:border-amber group-open:rotate-45 transition">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
                    </span>
                  </summary>
                  <p className="pb-6 text-bone/70 leading-relaxed text-[15px] max-w-2xl">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Proof: full COA breakdown (T-Rex has its own report component).
          Sits below the selling content so ad traffic reads benefits first. ── */}
      {product.id === 'trex-liquid' && <LabTested />}

      {/* ── Final CTA ────────────────────────────────────── */}
      <section className="py-24">
        <div className="container-x">
          <div className="relative max-w-4xl mx-auto p-10 lg:p-14 rounded-3xl border border-amber/30 bg-gradient-to-br from-amber/10 via-ink-800/40 to-rust/5 text-center overflow-hidden">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full bg-amber/20 blur-[100px]" />
            <div className="relative">
              <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05] mb-5">
                Start the {product.name} protocol.
              </h2>
              <p className="text-bone/70 text-lg mb-8 max-w-xl mx-auto">
                {pdp?.ctaLine || pdp?.protocol?.cycle || 'Cycle this with discipline. We refund if the bottle does not deliver.'}
              </p>
              <button onClick={handleAdd} className="btn-primary text-base">
                {adding ? '✓ Added' : `Add ${product.name} — ₹${variant.price.toLocaleString('en-IN')}`}
              </button>
              <div className="mt-5 flex items-center justify-center gap-4 text-[11px] uppercase tracking-widest text-bone/40 font-brand">
                <span>Free shipping</span>
                <span>·</span>
                <span>Pay online and save ₹200</span>
                <span>·</span>
                <span>{pdp?.ctaBadge || '3rd Party tested'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <StickyProductCTA product={product} variant={variant} />
    </>
  )
}

/* Full-bleed cinematic band per product — the volcano video on the flagship,
   a brand-tinted ingredient photo on the rest. Same gradient stack across all
   so the treatment reads as one system (ink edges + brand-red/rust heat + grain). */
const FORGE_BANDS = {
  'trex-liquid': {
    video: '/brand/volcano-forge.mp4',
    poster: '/brand/volcano-forge-poster.webp',
    eyebrow: "The modern man's problem",
    title: (<>Ignite your inner<br /><span className="text-shimmer">strength & vitality.</span></>),
    body: 'Rare herbs, sourced at origin. Extracted the slow, traditional way. Lab-tested every batch. Nothing synthetic. Nothing hidden.',
  },
  'trex-maca': {
    image: '/products/forge/trex-maca.jpg',
    eyebrow: 'The Andes, Peru',
    title: (<>Grown at<br /><span className="text-shimmer">4,100 metres.</span></>),
    body: 'Black maca grows on the Junín plateau where the air is thin and the cold bites. That harsh start is what makes the root so potent.',
  },
  'trex-cordyceps': {
    image: '/products/forge/trex-cordyceps.jpg',
    origin: { base: '/products/origin/cordyceps', caption: 'Himalayan & Tibetan plateau' },
    eyebrow: 'Keedajadi',
    title: (<>Born at altitude.<br /><span className="text-shimmer">Built for stamina.</span></>),
    body: 'Cordyceps sinensis is a rare medicinal fungus traditionally found on the high Himalayan and Tibetan plateau, prized for centuries for stamina.',
  },
  'hydra-muscle': {
    image: '/products/forge/hydra-muscle.jpg',
    eyebrow: 'Pure and simple',
    title: (<>Strength with<br /><span className="text-shimmer">the salts to match.</span></>),
    body: 'Creatine builds strength. Pink salt, coconut water and magnesium keep you hydrated through the session.',
  },
  'mammoth-cream-of-rice': {
    image: '/products/mammoth/16-floating.jpg',
    eyebrow: 'Smart carbs. Real fuel.',
    title: (<>Refuel. Recharge.<br /><span className="text-shimmer">Repeat.</span></>),
    body: 'Pre-cooked, finely milled rice. 22 g carbs per serve, zero added sugar, ready in a minute.',
  },
  'trex-ginseng': {
    image: '/products/forge/trex-ginseng.jpg',
    eyebrow: 'Mountains of Korea',
    title: (<>Slow-grown.<br /><span className="text-shimmer">Deeply rooted.</span></>),
    body: 'Korean Panax takes years in mountain soil to mature. That patience is what gives clean, lasting energy.',
  },
  'trex-liver': {
    image: '/products/forge/trex-liver.jpg',
    eyebrow: 'Classical Ayurveda',
    title: (<>The scrubber<br /><span className="text-shimmer">for your liver.</span></>),
    body: 'Thirteen classical Ayurvedic herbs, Kalmegh, Giloy, Bhuiamla and Katki among them, blended with milk thistle.',
  },
  'trex-royal-jelly': {
    image: '/products/forge/trex-royal-jelly.jpg',
    origin: { base: '/products/origin/royaljelly', caption: 'Forest hives, India' },
    eyebrow: 'Made by bees',
    title: (<>Food fit<br /><span className="text-shimmer">for a queen.</span></>),
    body: 'Royal jelly is what worker bees feed their queen. Rich in protein, amino acids and B vitamins.',
  },
  'trex-tongkat': {
    image: '/products/forge/trex-tongkat.jpg',
    eyebrow: "Ali's walking stick",
    title: (<>From the heart of the<br /><span className="text-shimmer">Malaysian rainforest.</span></>),
    body: 'Tongkat Ali (Eurycoma longifolia) is a rare rainforest root, harvested only after 5–7 years of growth. For centuries, Malay healers have trusted it as their herb for male strength and vitality.',
  },
}

function ForgeBand({ product }) {
  const band = FORGE_BANDS[product.id]
  const ref = useRef(null)
  // The volcano video is ~4 MB — only start loading it once the band is near
  // the viewport; until then the poster image is shown.
  const [nearView, setNearView] = useState(false)
  useEffect(() => {
    if (!band?.video || nearView) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setNearView(true); return }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNearView(true); io.disconnect() }
    }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [band, nearView])
  if (!band) return null
  return (
    <section ref={ref} className="relative h-[60vh] min-h-[420px] max-h-[680px] overflow-hidden">
      {/* Background media */}
      {band.video ? (
        <video
          src={nearView ? band.video : undefined}
          poster={band.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : band.origin ? (
        <picture>
          <source media="(max-width: 767px)" type="image/avif" srcSet={`${band.origin.base}-mob.avif`} />
          <source media="(max-width: 767px)" type="image/webp" srcSet={`${band.origin.base}-mob.webp`} />
          <source media="(max-width: 767px)" srcSet={`${band.origin.base}-mob.jpg`} />
          <source type="image/avif" srcSet={`${band.origin.base}-dsk.avif`} />
          <source type="image/webp" srcSet={`${band.origin.base}-dsk.webp`} />
          <img src={`${band.origin.base}-dsk.jpg`} alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-bottom md:object-center" />
        </picture>
      ) : (
        <Picture
          src={band.image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Primal gradient stack — ink edges, brand-red/rust heat, grain */}
      {band.origin ? (
        <>
          {/* Real origin photo: keep it vivid, darken only the text side */}
          <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/60 to-ink/45 md:bg-gradient-to-r md:from-ink/85 md:via-ink/35 md:to-transparent" />
          <div className="absolute bottom-4 right-4 md:right-6 px-3 py-1.5 rounded-full bg-ink/60 backdrop-blur text-[10px] uppercase tracking-[0.22em] text-bone/85 font-brand">{band.origin.caption}</div>
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-transparent to-transparent" />
          <div className="absolute inset-0 mix-blend-overlay bg-gradient-to-br from-amber/30 via-transparent to-rust/25" />
          <div className="absolute inset-0 grain pointer-events-none opacity-60" />
        </>
      )}

      {/* Copy */}
      <div className="container-x relative h-full flex items-center">
        <div className="max-w-xl">
          <div className={`eyebrow mb-5 ${band.origin ? 'text-white' : 'text-amber'}`}>
            <span className="inline-block w-2 h-2 rounded-full bg-gradient-primal mr-3 align-middle animate-shimmer" />
            {band.eyebrow}
          </div>
          <h2 className="font-display font-black text-4xl lg:text-6xl tracking-tightest leading-[0.95] mb-5 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            {band.title}
          </h2>
          <p className="text-lg text-bone/80 leading-relaxed max-w-md drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {band.body}
          </p>
        </div>
      </div>
    </section>
  )
}

function ProtocolSteps({ protocol }) {
  return (
    <div>
      <div className="eyebrow mb-5">{protocol.eyebrow || 'The Protocol'}</div>
      <h3 className="font-display text-3xl font-bold mb-8 tracking-tightest leading-tight">
        {protocol.title || 'When, how, with what.'}
      </h3>
      <div className="space-y-4">
        {[
          {
            label: protocol.labels?.[0] || 'When', value: protocol.when,
            icon: (
              <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7" aria-hidden>
                {/* Sunrise */}
                <path d="M9 27C9 21.48 13.03 17 18 17C22.97 17 27 21.48 27 27" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M5 27H31" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M18 13V10" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M9.5 16.5L7.5 14.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M26.5 16.5L28.5 14.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M5.5 20.5H8" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M28 20.5H30.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ),
          },
          {
            label: protocol.labels?.[1] || 'How', value: protocol.how,
            icon: (
              <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7" aria-hidden>
                {/* Dropper / sublingual */}
                <path d="M22 4L26 8L14 20L10 16L22 4Z" fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                <path d="M10 16L8 24L16 22L10 16Z" fill="rgba(245,176,55,0.1)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                <circle cx="21" cy="29" r="2.5" fill="rgba(245,176,55,0.25)" stroke="rgb(245,176,55)" strokeWidth="1.3"/>
                <path d="M21 25V26.5" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            ),
          },
          {
            label: protocol.labels?.[2] || 'With', value: protocol.withWhat,
            icon: (
              <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7" aria-hidden>
                {/* Shaker bottle with motion lines */}
                <path d="M14 7H22V11H14V7Z" fill="rgba(245,176,55,0.15)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                <path d="M12 11H24L26 29C26 29.55 25.55 30 25 30H11C10.45 30 10 29.55 10 29L12 11Z" fill="rgba(245,176,55,0.08)" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinejoin="round"/>
                <path d="M5 18H8.5" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.55"/>
                <path d="M4 22H7" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.35"/>
                <path d="M27.5 18H31" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.55"/>
                <path d="M29 22H32" stroke="rgb(245,176,55)" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.35"/>
              </svg>
            ),
          },
          {
            label: protocol.labels?.[3] || 'Cycle', value: protocol.cycle,
            icon: (
              <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7" aria-hidden>
                {/* Circular refresh arrows */}
                <path d="M28 18C28 23.52 23.52 28 18 28C12.48 28 8 23.52 8 18C8 12.48 12.48 8 18 8C21.5 8 24.6 9.74 26.5 12.5" stroke="rgb(245,176,55)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M24 8L27 12.5L22 13" stroke="rgb(245,176,55)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ),
          },
        ].map(({ label, value, icon }, i) => (
          <div key={label} className="flex items-center gap-3 md:gap-4 rounded-2xl border border-amber/20 bg-ink-800/50 px-4 py-4 md:px-5">
            {/* Dashed-ring icon */}
            <div className="relative flex-shrink-0 w-[58px] h-[58px]">
              <svg viewBox="0 0 58 58" className="absolute inset-0 w-full h-full" aria-hidden>
                <circle cx="29" cy="29" r="27" stroke="rgb(245,176,55)" strokeOpacity="0.35"
                        strokeWidth="1.5" strokeDasharray="4 5" fill="none"/>
              </svg>
              <div className="absolute inset-[8px] rounded-full bg-amber/5 border border-amber/25 flex items-center justify-center">
                {icon}
              </div>
            </div>

            {/* Divider */}
            <div className="w-px h-9 bg-amber/35 flex-shrink-0" />

            {/* Step number */}
            <span className="font-display font-black text-[1.85rem] leading-none text-amber flex-shrink-0 tracking-tighter">
              0{i + 1}<span className="text-amber/45">.</span>
            </span>

            {/* Divider */}
            <div className="w-px h-9 bg-amber/35 flex-shrink-0" />

            {/* Label + value */}
            <div className="min-w-0">
              <div className="font-display font-bold text-[0.8rem] uppercase tracking-widest text-bone mb-1">{label}</div>
              <div className="text-bone/60 text-[13px] leading-relaxed">{value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-3 gap-4 py-3 border-b border-bone/10">
      <dt className="text-[11px] uppercase tracking-widest text-bone/45 self-center">{label}</dt>
      <dd className="col-span-2 text-bone/85 text-[15px]">{value}</dd>
    </div>
  )
}


function BenefitIcon({ name, className }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`text-amber ${className}`} aria-hidden>
      {BENEFIT_ICONS[name]}
    </svg>
  )
}

function BenefitsSection({ benefits, timeline, heading = 'What T-REX does for you.', image, imageAlt }) {
  const cards = (
    <div data-reveal-stagger className={`grid grid-cols-2 ${image ? '' : 'lg:grid-cols-3'} gap-4 lg:gap-5`}>
      {benefits.map((b) => (
        <div
          key={b.title}
          className="group relative p-5 lg:p-7 rounded-2xl border border-amber/20 bg-gradient-to-br from-amber/[0.08] via-ink-800/60 to-ink hover:border-amber/50 transition"
        >
          <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-amber/15 border border-amber/30 flex items-center justify-center mb-4 lg:mb-5">
            <BenefitIcon name={b.icon} className="w-7 h-7 lg:w-8 lg:h-8" />
          </div>
          <h3 className="font-display font-bold text-lg lg:text-2xl leading-tight text-bone mb-2">{b.title}</h3>
          <p className="text-[13px] lg:text-[15px] text-bone/65 leading-relaxed">{b.line}</p>
        </div>
      ))}
    </div>
  )
  return (
    <section id="benefits" className="relative py-24 overflow-hidden scroll-mt-20">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(225,29,46,0.16),transparent_65%)] pointer-events-none" />
      <div className="container-x relative">
        <div className="max-w-2xl mb-12">
          <div className="eyebrow mb-5">The benefits</div>
          <h2 className="font-display text-4xl lg:text-6xl font-bold tracking-tightest leading-[1.02]">
            {heading}
          </h2>
        </div>
        {image ? (
          /* Optional poster beside the cards on desktop, below them on mobile. */
          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-2">{cards}</div>
            <div className="rounded-3xl overflow-hidden border border-bone/10 max-w-md mx-auto w-full lg:max-w-none lg:sticky lg:top-24">
              <Picture src={image} alt={imageAlt || ''} loading="lazy" decoding="async" className="w-full aspect-[4/5] object-cover" />
            </div>
          </div>
        ) : cards}
        {timeline?.length > 0 && (
          <div className="mt-10 rounded-2xl border border-bone/10 bg-ink-800/40 p-5 lg:p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-amber font-brand font-bold mb-4">What to expect</div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {timeline.map((t) => (
                <div key={t.week} className="flex items-start gap-3">
                  {t.icon && (
                    <div className="w-10 h-10 flex-shrink-0 rounded-lg bg-amber/15 border border-amber/30 flex items-center justify-center">
                      <BenefitIcon name={t.icon} className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <div className="font-display font-bold text-bone text-sm uppercase tracking-wide">{t.week}</div>
                    <div className="text-[13px] text-bone/65 leading-snug mt-1">{t.what}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
