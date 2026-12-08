import { useState, useEffect, useRef, useCallback } from 'react'
import { usePage } from '../context/RouterContext.jsx'

/* Product-led hero: one nature banner per product, real HTML text in the
   image's open area (the images carry no text). Each slide ships a desktop
   crop (1920×820, product on the right, open sky left) and a mobile crop
   (~1030×1526, product low, open sky on top), each as avif/webp/jpg. */
const SLIDES = [
  {
    base: '/home/hero-trex-testo',
    tone: 'light',
    poster: true,               // upright heavy grotesk headline, geometric body
    eyebrow: 'Studies say',
    title: ["Men's testosterone", 'has been falling.'],
    sub: 'What are you doing to keep yours high?',
    cta: 'Shop T-REX',
    source: 'Source: The Guardian, July 2026',
    to: { page: 'product', id: 'trex-liquid' },
  },
  // PROTON and MAMMOTH banners carry their own text and button in the artwork, so they
  // render image-only and the whole slide is the link.
  {
    base: '/home/hero-proton-scoop',
    baked: true,
    alt: 'PROTON: protein and creatine, one scoop. 25 g fermented yeast protein isolate and 3 g creatine in every scoop, in Chocolate Hazelnut Crunch. Sweetened with monk fruit and stevia. 0 g sugar.',
    to: { page: 'product', id: 'proton-fermented-yeast-protein' },
  },
  {
    base: '/home/hero-mammoth-athlete',
    baked: true,
    alt: 'Fast carb fuel: MAMMOTH Cream of Rice gives you 22 g of fast-digesting carbohydrates per serve, with zero added sugar.',
    to: { page: 'product', id: 'mammoth-cream-of-rice' },
  },
  {
    base: '/home/hero-mammoth-flavours',
    baked: true,
    alt: 'MAMMOTH Cream of Rice: rich texture, dessert taste. Ready in 60 seconds, smooth texture, zero added sugar, gluten free.',
    to: { page: 'product', id: 'mammoth-cream-of-rice' },
  },
  {
    base: '/home/hero-mammoth-gym',
    baked: true,
    alt: 'MAMMOTH Cream of Rice: fast carbs, zero added sugar, no more bland meals. 22 g of fast-digesting carbohydrates per serve.',
    to: { page: 'product', id: 'mammoth-cream-of-rice' },
  },
  {
    base: '/home/hero-speed',
    tone: 'dark',                 // white text over a dark wash
    eyebrow: 'Primal Nutrition',
    title: ['Move like', 'you mean it.'],
    sub: 'Ayurvedic strength and stamina for men who refuse to slow down.',
    cta: 'Shop the range',
    to: { scroll: 'range' },
  },
  {
    base: '/home/hero-range',
    tone: 'dark',
    align: 'center',
    eyebrow: 'The Rare Herb Series',
    title: ['Rare herbs.', 'Raw power.'],
    sub: 'Six rare roots and resins, sourced from where they grow wild.',
    cta: 'Explore the range',
    to: { page: 'shop' },
  },
  {
    base: '/home/hero-sprint',
    tone: 'light',
    eyebrow: 'Strength · Stamina · Drive',
    title: ['Start strong.', 'Finish stronger.'],
    sub: 'Daily strength, stamina and recovery, the Ayurvedic way.',
    cta: 'Shop T-REX',
    to: { page: 'product', id: 'trex-liquid' },
    callouts: [
      { label: 'Strength', style: { left: '62%', top: '18%' } },
      { label: 'Drive', style: { left: '86%', top: '30%' } },
      { label: 'Stamina', style: { left: '52%', top: '56%' } },
      { label: 'Recovery', style: { left: '70%', top: '72%' } },
    ],
  },
]

const MOB = '(max-width: 767px)'
const AUTO_MS = 6000

function SlideImage({ base, eager }) {
  return (
    <picture>
      <source media={MOB} type="image/avif" srcSet={`${base}-mob.avif`} />
      <source media={MOB} type="image/webp" srcSet={`${base}-mob.webp`} />
      <source media={MOB} srcSet={`${base}-mob.jpg`} />
      <source type="image/avif" srcSet={`${base}-dsk.avif`} />
      <source type="image/webp" srcSet={`${base}-dsk.webp`} />
      <img
        src={`${base}-dsk.jpg`}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-bottom md:object-center"
        loading={eager ? 'eager' : 'lazy'}
        fetchpriority={eager ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  )
}

export default function HomeHero() {
  const { navigate } = usePage()
  const [active, setActive] = useState(0)
  const timer = useRef(null)
  const touchX = useRef(null)

  const restart = useCallback(() => {
    clearInterval(timer.current)
    timer.current = setInterval(() => setActive((p) => (p + 1) % SLIDES.length), AUTO_MS)
  }, [])
  useEffect(() => { restart(); return () => clearInterval(timer.current) }, [restart])

  const go = (i) => { setActive((i + SLIDES.length) % SLIDES.length); restart() }
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1))
    touchX.current = null
  }

  const onCta = (to) => {
    if (to.scroll) document.getElementById(to.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else navigate(to.page, to.id ? { id: to.id } : undefined)
  }

  return (
    <section
      className="relative w-full overflow-hidden mt-16 lg:mt-20 select-none bg-white"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="Primal Nutrition"
    >
      {/* Height follows the artwork: 2:3 on phones, 1920:820 on desktop */}
      <div aria-hidden="true" className="aspect-[1030/1526] md:hidden" />
      <div aria-hidden="true" className="hidden md:block aspect-[1920/820] max-h-[86vh]" />

      {SLIDES.map((s, i) => (
        <div
          key={s.base}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${i === active ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          aria-hidden={i !== active}
        >
          <SlideImage base={s.base} eager={i === 0} />
          {s.baked ? (
            <button onClick={() => onCta(s.to)} aria-label={s.alt} className="absolute inset-0 w-full h-full cursor-pointer" />
          ) : (<>
          {/* Wash on the text side only, so the photo stays vivid */}
          <div className={`absolute inset-0 ${
            s.align === 'center'
              ? 'bg-ink/35'
              : s.tone === 'dark'
                ? 'bg-gradient-to-b from-ink/55 via-ink/10 to-transparent md:bg-gradient-to-r md:from-ink/65 md:via-ink/15'
                : 'bg-gradient-to-b from-white/60 via-white/10 to-transparent md:bg-gradient-to-r md:from-white/55 md:via-white/10'
          }`} />
          <div className={`container-x relative h-full flex flex-col ${
            s.align === 'center' ? 'justify-center items-center text-center' : 'justify-start pt-10 md:justify-center md:pt-0'
          }`}>
            <div className={s.align === 'center' ? 'max-w-xl' : 'max-w-md lg:max-w-xl'}>
              <div className={`eyebrow font-sport font-semibold mb-5 text-[15px] lg:text-base tracking-[0.28em] ${s.tone === 'dark' ? 'text-white/85' : 'text-amber'}`}>{s.eyebrow}</div>
              <h1 className={`${s.poster ? 'font-poster tracking-[-0.005em] leading-[0.92]' : 'font-sport tracking-[0.01em] leading-[0.95]'} font-extrabold uppercase ${Math.max(...s.title.map((t) => t.length)) > 14 ? 'text-[2.6rem] sm:text-7xl lg:text-[5.75rem]' : 'text-[3.6rem] sm:text-8xl lg:text-[7rem]'} mb-5 ${s.tone === 'dark' ? 'text-white' : 'text-ink'}`}>
                {s.title[0]}<br /><span className={s.poster ? 'text-amber' : s.tone === 'dark' ? 'text-white/90 italic font-bold' : 'text-amber italic font-bold'}>{s.title[1]}</span>
              </h1>
              <p className={`${s.poster ? 'font-posterBody' : 'font-sport'} font-medium text-xl lg:text-2xl ${s.poster ? '' : 'tracking-wide'} leading-snug mb-7 lg:mb-9 ${s.align === 'center' ? 'mx-auto max-w-md' : 'max-w-sm lg:max-w-md'} ${s.tone === 'dark' ? 'text-white/85' : 'text-ink/75'}`}>{s.sub}</p>
              {s.source && <p className={`md:hidden -mt-4 mb-5 ${s.poster ? 'font-posterBody' : 'font-sport'} text-xs ${s.poster ? '' : 'tracking-wide'} ${s.tone === 'dark' ? 'text-white/60' : 'text-ink/55'}`}>{s.source}</p>}
              <button onClick={() => onCta(s.to)} className="btn-primary font-sport font-bold uppercase tracking-[0.12em] text-lg">{s.cta}</button>
              {s.source && <p className={`hidden md:block mt-5 ${s.poster ? 'font-posterBody' : 'font-sport'} text-xs ${s.poster ? '' : 'tracking-wide'} ${s.tone === 'dark' ? 'text-white/60' : 'text-ink/55'}`}>{s.source}</p>}
            </div>
          </div>
          {/* Benefit callouts (desktop) — plain labels, no invented numbers */}
          {s.callouts && i === active && (
            <div aria-hidden="true" className="hidden lg:block absolute inset-0 pointer-events-none">
              {s.callouts.map((c) => (
                <div key={c.label} style={c.style} className="absolute flex items-center gap-2">
                  <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full rounded-full bg-amber/60 animate-ping" /><span className="relative inline-flex h-3 w-3 rounded-full bg-amber" /></span>
                  <span className="font-brand text-[11px] uppercase tracking-[0.22em] text-ink/80 bg-white/70 backdrop-blur px-2 py-1 rounded">{c.label}</span>
                </div>
              ))}
            </div>
          )}
          </>)}
        </div>
      ))}

      <div className="absolute bottom-4 left-0 right-0 z-10 flex justify-center gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.base}
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 h-1.5 ${i === active ? 'w-7 bg-amber' : 'w-1.5 bg-ink/30'}`}
          />
        ))}
      </div>
    </section>
  )
}
