import { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { usePage } from '../context/RouterContext.jsx'
import { productById } from '../data/products.js'
import { BENEFIT_ICONS } from '../lib/benefitIcons.jsx'
import { track } from '../lib/metaPixel.js'
import Picture from './Picture.jsx'
import Footer from './Footer.jsx'

/*
 * Light (cream / white) product page, used for products with `theme: 'light'`
 * (currently MAMMOTH Cream of Rice). The rest of the site stays dark; this page
 * opens with a black band so the transparent site header stays readable, then
 * switches to a warm cream canvas with black type and the pouch's coral accent.
 *
 * Every number on this page comes from product.pdp, which is copied from the
 * printed pouch. Do not add claims here that are not on the label.
 */

const C = {
  page: '#FAF6F1',      // warm off-white canvas
  card: '#F1E7DC',      // cream image card
  line: '#E6DCD0',
  ink: '#141414',
  muted: '#6B6259',
  coral: '#EC7747',     // pouch bottom colour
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

  const comingSoon = !!product?.comingSoon
  const variant = product?.variants.find((v) => v.id === variantId) || product?.variants[0]
  const pdp = product?.pdp || {}
  const gallery = product?.gallery?.length ? product.gallery : [product?.image]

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
    <div style={{ background: C.page, color: C.ink }} className="font-sans">
      {/* Black band behind the fixed site header + announcement strip */}
      <div className="bg-[#0A0A0A] text-white">
        <div className="h-16 lg:h-20" />
        <div className="border-t border-white/10">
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
      <section className="container-x pt-8 lg:pt-12 pb-16">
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
                  className={`shrink-0 w-[68px] h-[68px] lg:w-[84px] lg:h-[84px] rounded-2xl overflow-hidden border-2 transition ${i === idx ? 'border-[#141414]' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  style={{ background: C.card }}
                >
                  <Picture src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <div className="relative w-full min-w-0 rounded-[28px] overflow-hidden aspect-square" style={{ background: C.card }}>
              <Picture
                src={gallery[idx]}
                alt={`${product.name} ${product.subtitle}`}
                className="w-full h-full object-cover"
                loading="eager"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 text-[11px] font-brand font-bold uppercase tracking-widest text-white rounded-full px-3 py-1" style={{ background: C.coral }}>
                  {product.badge}
                </span>
              )}
              <button onClick={() => go(-1)} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center hover:bg-white">‹</button>
              <button onClick={() => go(1)} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center hover:bg-white">›</button>
              <span className="absolute bottom-4 right-4 text-[13px] font-brand font-semibold bg-white/95 rounded-full px-3.5 py-1.5 shadow-sm">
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
            <h1 className="font-display text-[64px] sm:text-[84px] leading-[0.9] tracking-tight mt-3">{product.name}</h1>
            <div className="font-display text-[26px] sm:text-[30px] leading-none mt-1" style={{ color: C.coral }}>{product.subtitle}</div>

            {comingSoon ? (
              <div className="mt-6 inline-flex items-center gap-3 rounded-full px-5 py-3 text-white font-brand font-bold uppercase tracking-[0.18em] text-[14px]" style={{ background: C.coral }}>
                Coming soon
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline gap-3 mt-6">
                  <span className="text-[38px] font-brand font-extrabold leading-none">{price(variant.price)}</span>
                  {variant.compareAt && (
                    <span className="text-lg line-through" style={{ color: C.muted }}>{price(variant.compareAt)}</span>
                  )}
                  {variant.save && (
                    <span className="text-[12px] font-brand font-bold text-white rounded-full px-2.5 py-1" style={{ background: C.coral }}>{variant.save}</span>
                  )}
                </div>
                <div className="text-[12px] mt-1" style={{ color: C.muted }}>MRP inclusive of all taxes · {variant.sub}</div>
              </>
            )}

            <p className="text-[18px] leading-relaxed mt-5" style={{ color: '#3B3631' }}>{pdp.heroClaim}</p>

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
                        onClick={() => !active && navigate('product', { id: f.id })}
                        aria-label={`${f.label}${f.comingSoon ? ' (coming soon)' : ''}`}
                        aria-pressed={active}
                        className="inline-flex flex-col items-center"
                      >
                        <div className={`relative w-[92px] h-[92px] rounded-2xl overflow-hidden border-2 transition ${active ? 'border-[#141414]' : 'border-transparent opacity-80 hover:opacity-100 hover:border-[#141414]/40'}`} style={{ background: C.card }}>
                          <Picture src={f.image} alt={f.label} className="w-full h-full object-cover" />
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
              <div className="mt-7 rounded-[22px] border overflow-hidden" style={{ borderColor: C.line, background: '#fff' }}>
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
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              {(pdp.pills || []).map((p) => (
                <span key={p} className="text-[14px] font-semibold rounded-full px-4 py-2 bg-[#E8F3EC] text-[#1F6B3A]">✓ {p}</span>
              ))}
              {pdp.servingNote && <span className="text-[14px] ml-1" style={{ color: C.muted }}>{pdp.servingNote}</span>}
            </div>

            {/* Purchase */}
            {comingSoon ? (
              <div className="mt-7 rounded-[24px] p-5 bg-white border text-center" style={{ borderColor: C.line }}>
                <button disabled className="w-full rounded-full bg-[#141414]/15 text-[#141414]/55 font-brand font-bold uppercase tracking-[0.15em] text-[15px] py-4 cursor-not-allowed">
                  Coming soon
                </button>
                <p className="text-[13px] mt-3" style={{ color: C.muted }}>
                  {pdp.flavour} is not available to order yet.{' '}
                  <button onClick={() => navigate('product', { id: 'mammoth-cream-of-rice' })} className="underline font-semibold" style={{ color: C.ink }}>
                    Shop Hazelnut Praline Tart
                  </button>
                </p>
              </div>
            ) : (
              <div className="mt-7 rounded-[24px] p-4 sm:p-5 bg-white border" style={{ borderColor: C.line }}>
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
                            className={`relative text-left rounded-2xl border-2 px-4 py-3.5 flex items-center gap-3 transition ${active ? 'border-[#141414] bg-[#FFF8F3]' : 'border-[#E6DCD0] hover:border-[#141414]/40'}`}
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
                  <div className="rounded-xl bg-white shadow-sm px-4 py-3">
                    <div className="font-brand font-bold text-[15px]">Cash on delivery</div>
                    <div className="text-[15px] mt-0.5">{price(variant.price)}</div>
                  </div>
                  <div className="rounded-xl px-4 py-3">
                    <div className="font-brand font-bold text-[15px]">Pay online</div>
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
                    className="flex-1 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.15em] text-[15px] py-4 hover:bg-black transition"
                  >
                    {adding ? '✓ Added' : `Add to cart · ${price(variant.price * qty)}`}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-[11px] font-brand font-semibold uppercase tracking-wider" style={{ color: C.muted }}>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>Free shipping</div>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>Ships in 24 h</div>
                  <div className="rounded-xl py-2.5" style={{ background: C.page }}>COD available</div>
                </div>
              </div>
            )}

            {pdp.trustLine && <p className="text-[12px] mt-4" style={{ color: C.muted }}>{pdp.trustLine}</p>}
          </div>
        </div>
      </section>

      {/* ── Why it works ─────────────────────────────────── */}
      {pdp.benefits && (
        <section className="py-20 bg-white border-y" style={{ borderColor: C.line }}>
          <div className="container-x">
            <SectionHead eyebrow={pdp.mechanism?.eyebrow} title={pdp.benefitsHeading} bigEyebrow />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
              {pdp.benefits.map((b) => (
                <div
                  key={b.title}
                  className="group rounded-[22px] p-6 bg-[#FAF6F1] cursor-default transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(236,119,71,0.55)] hover:bg-gradient-to-br hover:from-[#EC7747] hover:via-[#E2683A] hover:to-[#C4501E]"
                >
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white transition-transform duration-300 group-hover:scale-110">
                    <svg viewBox="0 0 32 32" className="w-6 h-6 text-[#EC7747]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {BENEFIT_ICONS[b.icon]}
                    </svg>
                  </div>
                  <div className="font-display text-[28px] leading-none mt-4 transition-colors duration-300 group-hover:text-white">{b.title}</div>
                  <p className="text-[15px] mt-2 text-[#6B6259] transition-colors duration-300 group-hover:text-white/90">{b.line}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Recipes: scrolling image + recipe rows ───────── */}
      {pdp.recipes?.items?.length > 0 && <Recipes recipes={pdp.recipes} />}

      {/* ── How to prepare ───────────────────────────────── */}
      {pdp.protocol && (
        <section className="py-20 bg-white border-y" style={{ borderColor: C.line }}>
          <div className="container-x grid lg:grid-cols-2 gap-12 items-center">
            {pdp.protocol.image && (
              <div className="rounded-[28px] overflow-hidden" style={{ background: C.card }}>
                <Picture src={pdp.protocol.image} alt={pdp.protocol.imageAlt || ''} loading="lazy" className="w-full aspect-square object-cover" />
              </div>
            )}
            <div>
              <SectionHead eyebrow={pdp.protocol.eyebrow} title={pdp.protocol.title} left />
              <ol className="mt-8 space-y-3">
                {[pdp.protocol.when, pdp.protocol.how, pdp.protocol.withWhat].filter(Boolean).map((s, i) => (
                  <li key={i} className="flex items-center gap-4 rounded-2xl p-4" style={{ background: C.page }}>
                    <span className="shrink-0 w-12 h-12 rounded-xl bg-[#141414] text-white font-display text-[24px] flex items-center justify-center">0{i + 1}</span>
                    <span className="text-[16px]">{s}</span>
                  </li>
                ))}
              </ol>
              {pdp.protocol.cycle && (
                <p className="mt-4 text-[14px] rounded-2xl border px-4 py-3" style={{ borderColor: C.line, color: C.muted }}>
                  <span className="font-bold" style={{ color: C.ink }}>Microwave: </span>
                  {pdp.protocol.cycle.replace(/^Or /, '')}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Who it's for + full label ────────────────────── */}
      <section className="py-20">
        <div className="container-x grid lg:grid-cols-2 gap-6">
          <div className="rounded-[24px] bg-white border p-7" style={{ borderColor: C.line }}>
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
          </div>
          <div className="rounded-[24px] bg-white border overflow-hidden" style={{ borderColor: C.line }}>
            <div className="px-7 pt-7 font-display text-[34px] leading-none">Nutritional information</div>
            <NutritionTable pdp={pdp} />
            {pdp.ingredients && (
              <div className="px-7 pb-7 text-[13px] leading-relaxed" style={{ color: C.muted }}>
                <span className="font-bold" style={{ color: C.ink }}>Ingredients: </span>{pdp.ingredients}
                {pdp.allergens && <div className="mt-2">{pdp.allergens}</div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      {pdp.faq?.length > 0 && (
        <section className="py-20 bg-white border-t" style={{ borderColor: C.line }}>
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

      {/* ── Closing CTA ──────────────────────────────────── */}
      <section className="py-20">
        <div className="container-x">
          <div className="rounded-[32px] px-8 py-14 text-center text-white" style={{ background: `linear-gradient(135deg, ${C.coral}, #D9592A)` }}>
            <div className="font-display text-[48px] sm:text-[64px] leading-[0.95]">{comingSoon ? 'Coming soon.' : 'Refuel. Recharge. Repeat.'}</div>
            {pdp.ctaLine && <p className="mt-3 text-[17px] text-white/90">{pdp.ctaLine}</p>}
            {comingSoon ? (
              <button onClick={() => navigate('product', { id: 'mammoth-cream-of-rice' })} className="mt-7 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.15em] text-[15px] px-10 py-4 hover:bg-black transition">
                Shop Hazelnut Praline Tart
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

      {/* ── Sticky add-to-cart bar ───────────────────────── */}
      {!comingSoon && <div className={`fixed bottom-0 inset-x-0 z-40 transition-all duration-500 ${showBar ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}>
        <div className="container-x pb-4">
          <div className="mx-auto max-w-4xl bg-white rounded-[22px] border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] p-3 flex items-center gap-3" style={{ borderColor: C.line, color: C.ink }}>
            <div className="hidden sm:block w-14 h-14 rounded-xl overflow-hidden shrink-0" style={{ background: C.card }}>
              <Picture src={product.image} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-[24px] leading-none truncate">{product.name}</div>
              <div className="text-[13px] mt-0.5 truncate" style={{ color: C.muted }}>{price(variant.price)}<span className="hidden sm:inline"> · {variant.label} · {pdp.flavour}</span></div>
            </div>
            <button onClick={add} className="shrink-0 rounded-full bg-[#141414] text-white font-brand font-bold uppercase tracking-[0.12em] text-[13px] sm:text-[14px] px-5 sm:px-10 py-3.5 hover:bg-black transition">
              {adding ? '✓ Added' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>}
    </div>
  )
}

function SectionHead({ eyebrow, title, sub, left, bigEyebrow }) {
  return (
    <div className={left ? '' : 'text-center max-w-2xl mx-auto'}>
      {eyebrow && <div className={`${bigEyebrow ? 'text-[15px] sm:text-[17px]' : 'text-[12px]'} font-brand font-bold uppercase tracking-[0.25em]`} style={{ color: C.coral }}>{eyebrow}</div>}
      {title && <h2 className="font-display text-[44px] sm:text-[56px] leading-[0.95] mt-2">{title}</h2>}
      {sub && <p className="text-[17px] mt-3" style={{ color: C.muted }}>{sub}</p>}
    </div>
  )
}

function NutritionTable({ pdp }) {
  const n = pdp.nutrition
  if (!n) return null
  return (
    <div className="px-5 sm:px-7 py-5 border-t" style={{ borderColor: C.line }}>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-left" style={{ color: C.muted }}>
            <th className="font-semibold pb-2">Nutrients</th>
            {n.cols.map((c) => <th key={c} className="font-semibold pb-2 text-right">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {n.rows.map(([name, ...vals]) => {
            const sub = name.startsWith('  ')
            return (
              <tr key={name} className="border-t" style={{ borderColor: C.line }}>
                <td className={`py-1.5 ${sub ? 'pl-4' : 'font-semibold'}`} style={sub ? { color: C.muted } : undefined}>{name.trim()}</td>
                {vals.map((v, i) => <td key={i} className="py-1.5 text-right tabular-nums">{v}</td>)}
              </tr>
            )
          })}
        </tbody>
      </table>
      {n.note && <p className="text-[11px] mt-3 leading-relaxed" style={{ color: C.muted }}>{n.note}</p>}
    </div>
  )
}

/* ── Recipes ──────────────────────────────────────────────
   Scrolling rows: a big image beside the recipe, alternating sides, each row
   fades up as it enters the viewport. If a recipe photo is missing it falls
   back to a branded tile, so the page never shows a broken image. */
function useReveal() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.18 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function RecipeImage({ item }) {
  const [failed, setFailed] = useState(false)
  if (failed || !item.image) {
    return (
      <div
        className="w-full aspect-[4/5] sm:aspect-square rounded-[28px] flex flex-col items-center justify-center text-center p-8"
        style={{ background: 'linear-gradient(160deg, #FFFFFF 0%, #FCE0D4 40%, #F6AE8F 75%, #EC7747 100%)' }}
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
      className="w-full aspect-[4/5] sm:aspect-square object-cover rounded-[28px] shadow-[0_30px_70px_-30px_rgba(120,40,10,0.5)]"
    />
  )
}

function RecipeRow({ item, flip }) {
  const [ref, seen] = useReveal()
  return (
    <div
      ref={ref}
      className={`grid lg:grid-cols-2 gap-8 lg:gap-16 items-center transition-all duration-700 ease-out ${seen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      <div className={flip ? 'lg:order-2' : ''}>
        <RecipeImage item={item} />
      </div>
      <div className={flip ? 'lg:order-1' : ''}>
        <div className="flex items-center gap-3">
          <span className="font-display text-[56px] leading-none" style={{ color: C.coral }}>{item.n}</span>
          <span className="text-[12px] font-brand font-bold uppercase tracking-[0.25em]" style={{ color: C.muted }}>{item.tag}</span>
          <span className="ml-auto text-[12px] font-brand font-bold rounded-full px-3 py-1 bg-white border" style={{ borderColor: C.line }}>⏱ {item.time}</span>
        </div>
        <h3 className="font-display text-[40px] sm:text-[52px] leading-[0.95] mt-3">{item.name}</h3>
        <p className="text-[17px] mt-3" style={{ color: '#3B3631' }}>{item.blurb}</p>

        <div className="mt-6 rounded-2xl bg-white/80 border p-5" style={{ borderColor: C.line }}>
          <div className="text-[12px] font-brand font-bold uppercase tracking-[0.2em]" style={{ color: C.muted }}>You need</div>
          <ul className="mt-3 space-y-1.5">
            {item.ingredients.map((x) => (
              <li key={x} className="flex gap-2.5 text-[15px]"><span style={{ color: C.coral }}>●</span>{x}</li>
            ))}
          </ul>
        </div>

        <ol className="mt-5 space-y-2.5">
          {item.steps.map((st, i) => (
            <li key={st} className="flex items-start gap-3 text-[15px]">
              <span className="shrink-0 w-7 h-7 rounded-lg bg-[#141414] text-white font-display text-[16px] flex items-center justify-center">{i + 1}</span>
              <span className="pt-0.5">{st}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function Recipes({ recipes }) {
  return (
    <section
      className="py-20 lg:py-28"
      style={{ background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF3EC 18%, #FCE0D4 100%)' }}
    >
      <div className="container-x">
        <SectionHead eyebrow={recipes.eyebrow} title={recipes.title?.join(' ')} sub={recipes.sub} />
        <div className="mt-14 lg:mt-20 space-y-20 lg:space-y-32">
          {recipes.items.map((item, i) => (
            <RecipeRow key={item.name} item={item} flip={i % 2 === 1} />
          ))}
        </div>
        {recipes.note && <p className="text-center text-[12px] mt-16" style={{ color: C.muted }}>{recipes.note}</p>}
      </div>
    </section>
  )
}
