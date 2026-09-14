import React, { useEffect, lazy, Suspense } from 'react'
import { CartProvider } from './context/CartContext.jsx'
import { RouterProvider, usePage } from './context/RouterContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import TrustStrip from './components/TrustStrip.jsx'
import Formula from './components/Formula.jsx'
import WhyLiquid from './components/WhyLiquid.jsx'
import LabTested from './components/LabTested.jsx'
import Certifications from './components/Certifications.jsx'
import Expect from './components/Expect.jsx'
import Reviews from './components/Reviews.jsx'
import Bundle from './components/Bundle.jsx'
import FounderBand from './components/FounderBand.jsx'
import RangeShowcase from './components/RangeShowcase.jsx'
import FAQ from './components/FAQ.jsx'
import StickyCTA from './components/StickyCTA.jsx'
import Footer from './components/Footer.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import useScrollDepth from './hooks/useScrollDepth.js'
import CursorOrb from './components/CursorOrb.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Toast from './components/Toast.jsx'

const ShopPage = lazy(() => import('./components/ShopPage.jsx'))
const ProductDetail = lazy(() => import('./components/ProductDetail.jsx'))
const StacksPage = lazy(() => import('./components/StacksPage.jsx'))
const DealerPage = lazy(() => import('./components/DealerPage.jsx'))
const ShilajitGuide = lazy(() => import('./components/ShilajitGuide.jsx'))
const LabelPage = lazy(() => import('./components/LabelPage.jsx'))
const ProductInfoPage = lazy(() => import('./components/ProductInfoPage.jsx'))
const PoliciesPage = lazy(() => import('./components/PoliciesPage.jsx'))

function HomePage() {
  /* Homepage narrative, top to bottom:
       1. Hero        — what it is, price, proof, CTA (manifesto headline kept)
       2. TrustStrip  — certifications marquee
       3. Formula     — every ingredient in mg, as on the label
       4. WhyLiquid   — three verifiable reasons vs. capsules
       5. LabTested   — the COA + real government/trade certifications
       6. Expect      — first 30 days
       7. Reviews     — social proof
       8. Bundle      — the offer (1 / 2 / 3 bottles)
       9. FounderBand — who makes it
      10. RangeShowcase — Rare Herb banners → shop
      11. FAQ
     Promo banners, comparison table and the second manifesto hero are gone:
     they repeated the hero three times and pushed the offer 15,000px down. */
  useScrollDepth('home', { content_name: 'homepage' })

  return (
    <>
      <main>
        <Hero />
        <TrustStrip />
        <Formula />
        <WhyLiquid />
        <LabTested showCertLink />
        <Certifications />
        <Expect />
        <Reviews />
        <Bundle />
        <FounderBand />
        <RangeShowcase />
        <FAQ limit={8} />
      </main>
      <Footer />
    </>
  )
}

function PageBody() {
  const { page, productId } = usePage()

  useEffect(() => {
    if (typeof window === 'undefined') return

    const sections = document.querySelectorAll('main > section, body > section')
    sections.forEach((s, i) => {
      if (page === 'home' && i === 0) return
      if (!s.hasAttribute('data-reveal')) s.setAttribute('data-reveal', '')
    })

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-revealed', '')
            obs.unobserve(e.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -80px 0px' }
    )

    const observeAll = () =>
      document
        .querySelectorAll('[data-reveal], [data-reveal-stagger]')
        .forEach((el) => obs.observe(el))

    // Immediate pass — catches synchronously-rendered content
    observeAll()

    // Delayed pass — catches content rendered after lazy-import resolves
    const t1 = setTimeout(observeAll, 150)
    const t2 = setTimeout(observeAll, 600)

    return () => { obs.disconnect(); clearTimeout(t1); clearTimeout(t2) }
  }, [page, productId])

  // Visible fallback — bare divs hide both normal lazy-load delays AND the
  // failure case where a stale index.html references a chunk hash that no
  // longer exists on the CDN (post-deploy). Without something on screen,
  // users see a fully blank page with no console error.
  const fallback = (
    <div className="min-h-screen flex items-center justify-center text-bone/60 text-sm">
      <span className="inline-block w-3 h-3 mr-3 rounded-full bg-amber animate-pulse" />
      Loading…
    </div>
  )
  const guarded = (node) => (
    <ChunkLoadBoundary>
      <Suspense fallback={fallback}>{node}</Suspense>
    </ChunkLoadBoundary>
  )
  if (page === 'product') return guarded(<ProductDetail productId={productId} />)
  if (page === 'shop') return guarded(<ShopPage />)
  if (page === 'stacks') return guarded(<StacksPage />)
  if (page === 'dealer') return guarded(<DealerPage />)
  if (page === 'shilajit-guide') return guarded(<ShilajitGuide />)
  if (page === 'policies') return guarded(<PoliciesPage />)
  if (page === 'label') return guarded(<LabelPage productId={productId} />)
  if (page === 'product-info') return guarded(<ProductInfoPage productId={productId} />)
  return <HomePage />
}

// Catches chunk-load failures (typical after a deploy: cached index.html
// references chunk hashes the CDN no longer serves, fetch 404s, React
// throws an unhandled rejection that the bare Suspense fallback hides).
// Surfaces a refresh prompt instead of a blank page.
class ChunkLoadBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { err: null }
  }
  static getDerivedStateFromError(err) {
    return { err }
  }
  componentDidCatch(err) {
    // eslint-disable-next-line no-console
    console.error('[ChunkLoadBoundary] caught:', err)
  }
  render() {
    if (!this.state.err) return this.props.children
    const msg = String(this.state.err?.message || this.state.err || '')
    const isChunk = /Loading chunk|Failed to fetch dynamically imported module|ChunkLoadError/i.test(msg)
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="font-display text-2xl text-bone mb-3">
            {isChunk ? 'This page just updated.' : 'Something broke.'}
          </div>
          <p className="text-bone/65 text-sm mb-6">
            {isChunk
              ? 'Refresh to load the latest version.'
              : msg || 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary text-sm"
          >
            Refresh
          </button>
        </div>
      </div>
    )
  }
}

function AppShell() {
  const { page } = usePage()
  const isLabel = page === 'label' || page === 'product-info'

  if (isLabel) {
    return (
      <div className="min-h-screen bg-ink text-bone">
        <PageBody />
        <Toast />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ink text-bone overflow-hidden relative">
      <ScrollProgress />
      <CursorOrb />
      <Header />
      <PageBody />
      <StickyCTA />
      <CartDrawer />
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </RouterProvider>
    </ThemeProvider>
  )
}
