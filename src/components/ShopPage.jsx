import { useEffect, useMemo, useRef, useState } from 'react'
import { shopCategories, products, productsInShopCategory } from '../data/products.js'
import { usePage } from '../context/RouterContext.jsx'
import ProductCard from './ProductCard.jsx'
import Picture from './Picture.jsx'
import Footer from './Footer.jsx'

export default function ShopPage() {
  const { category, navigate } = usePage()
  const active = shopCategories.some((c) => c.id === category) ? category : 'all'
  const activeCat = shopCategories.find((c) => c.id === active)
  const setActive = (id) => navigate('shop', { cat: id }, { scroll: false })
  const gridRef = useRef(null)

  const filtered = useMemo(() => productsInShopCategory(active), [active])

  // The page-level IntersectionObserver in App.jsx runs before this lazy
  // component mounts, so it never observes our grid. Without `data-revealed`,
  // the [data-reveal-stagger] > * rule in index.css keeps every card at
  // opacity:0 and the grid looks blank. Mark revealed on mount + on filter
  // changes so newly-rendered cards inherit the stagger animation cleanly.
  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    // Tiny delay so the stagger transition actually plays instead of
    // applying instantly with no perceived animation.
    const t = setTimeout(() => el.setAttribute('data-revealed', ''), 20)
    return () => clearTimeout(t)
  }, [filtered])

  return (
    <>
      {/* Page hero */}
      <section className="relative pt-28 pb-14 gradient-amber grain border-b border-bone/10 overflow-hidden">
        {/* Surfer hero backdrop + primal gradient (keeps copy legible) */}
        <Picture src="/brand/shop-hero.jpg" alt="" aria-hidden loading="eager" className="absolute inset-0 w-full h-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-transparent to-transparent" />
        <div className="absolute inset-0 mix-blend-overlay bg-gradient-to-br from-amber/25 to-rust/20" />
        <div className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full bg-amber/10 blur-[140px] pointer-events-none" />
        <div className="container-x relative">
          <div className="eyebrow mb-5">
            <span className="inline-block w-2 h-2 rounded-full bg-amber mr-3 align-middle animate-shimmer" />
            The Range · {products.length} Products
          </div>
          <h1 className="font-display text-5xl lg:text-7xl font-black tracking-tightest leading-[0.95] mb-5">
            Shop the<br />
            <span className="italic font-medium text-shimmer">complete stack.</span>
          </h1>
          <p className="text-lg text-bone/70 max-w-2xl leading-relaxed">
            T-REX liquid, MAMMOTH Cream of Rice, rare-herb capsules and a creatine hydration mix. Shop by goal.
          </p>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-wrap gap-x-10 gap-y-4 text-sm text-bone/65">
            <Stat label="Products" value={products.length} />
            <Stat label="Categories" value={shopCategories.length - 1} />
            <Stat label="Lab tested" value="Every batch" />
            <Stat label="Shipping" value="Free pan-India" />
          </div>
        </div>
      </section>

      {/* Filter + grid */}
      <section id="shop" className="py-16 lg:py-24">
        <div className="container-x">
          {/* Filter chips */}
          <div className="flex flex-nowrap lg:flex-wrap gap-2 mb-8 lg:mb-10 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x lg:sticky lg:top-20 bg-ink/85 backdrop-blur-xl py-3 -mx-4 px-4 z-20 border-b border-bone/5">
            {shopCategories.map((c) => {
              const isActive = c.id === active
              const count = productsInShopCategory(c.id).length
              return (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className={`shrink-0 snap-start whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                    isActive
                      ? 'border-amber bg-amber text-ink shadow-[0_8px_24px_-10px_rgba(200,146,61,0.5)]'
                      : 'border-bone/15 text-bone/70 hover:border-amber/40 hover:text-bone'
                  }`}
                >
                  {c.label}
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-ink/15 text-ink' : 'bg-bone/10 text-bone/55'
                    }`}
                  >
                    {c.soon ? 'Soon' : count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Grid */}
          <div ref={gridRef} data-reveal-stagger className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20 rounded-3xl border border-bone/10 bg-ink-800/40">
              <div className="eyebrow mb-3">Coming soon</div>
              <div className="font-display text-3xl lg:text-4xl font-bold">{activeCat?.label}</div>
              <p className="text-bone/60 mt-3 max-w-md mx-auto">We're working on it. Follow us on Instagram to hear first when it launches.</p>
              <button onClick={() => setActive('all')} className="btn-primary mt-7 !py-3 !px-6 text-sm">Shop all products</button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="font-display font-bold text-amber text-2xl leading-none">{value}</div>
      <div className="text-[11px] uppercase tracking-widest text-bone/50 mt-1">{label}</div>
    </div>
  )
}
