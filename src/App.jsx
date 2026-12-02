import React, { useEffect, lazy, Suspense } from 'react'
import { CartProvider } from './context/CartContext.jsx'
import { RouterProvider, usePage } from './context/RouterContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Header from './components/Header.jsx'
import TrustStrip from './components/TrustStrip.jsx'
import HomeHero from './components/HomeHero.jsx'
import HomeProblems from './components/HomeProblems.jsx'
import HomeApproach from './components/HomeApproach.jsx'
import HomeRange from './components/HomeRange.jsx'
import HomeReels from './components/HomeReels.jsx'
import HomeStory from './components/HomeStory.jsx'
import HomeReviews from './components/HomeReviews.jsx'
import HomeManufacturing from './components/HomeManufacturing.jsx'
import Founder from './components/Founder.jsx'
import FAQ, { homeFaqs } from './components/FAQ.jsx'
import StickyCTA from './components/StickyCTA.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import CartNudge from './components/CartNudge.jsx'
import Toast from './components/Toast.jsx'
import { productById } from './data/products.js'

const ShopPage = lazy(() => import('./components/ShopPage.jsx'))
const ProductDetail = lazy(() => import('./components/ProductDetail.jsx'))
const LightProductDetail = lazy(() => import('./components/LightProductDetail.jsx'))
const StacksPage = lazy(() => import('./components/StacksPage.jsx'))
const DealerPage = lazy(() => import('./components/DealerPage.jsx'))
const ShilajitGuide = lazy(() => import('./components/ShilajitGuide.jsx'))
const LabelPage = lazy(() => import('./components/LabelPage.jsx'))
const ProductInfoPage = lazy(() => import('./components/ProductInfoPage.jsx'))
const PolicyPage = lazy(() => import('./components/PolicyPage.jsx'))
const ManufacturingPage = lazy(() => import('./components/ManufacturingPage.jsx'))
const AthletesPage = lazy(() => import('./components/AthletesPage.jsx'))

function HomePage() {
  const { navigate } = usePage()
  return (
    <>
      <main>
        <HomeHero />
        <TrustStrip />
        <HomeRange />
        <HomeReels />
        <HomeProblems />
        <HomeApproach />
        <HomeStory
          img="/home/story-source.jpg"
          side="left"
          eyebrow="From the source"
          title={['Every herb, from', 'where it grows best.']}
          body="Shilajit from the high Himalayas. Tongkat Ali from Malaysian rainforests. Black Maca from the Peruvian Andes. We go to the origin, because that is where each herb is at its most potent."
          cta={{ label: 'Read the Shilajit guide', onClick: () => navigate('shilajit-guide') }}
        />
        <HomeManufacturing />
        <HomeReviews />
        <Founder compact />
        <FAQ items={homeFaqs} limit={6} compact />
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
  if (page === 'product') {
    // Products flagged theme: 'light' (e.g. MAMMOTH) get the cream/white page.
    if (productById(productId)?.theme === 'light') return guarded(<LightProductDetail key={productId} productId={productId} />)
    return guarded(<ProductDetail key={productId} productId={productId} />)
  }
  if (page === 'shop') return guarded(<ShopPage />)
  if (page === 'stacks') return guarded(<StacksPage />)
  if (page === 'dealer') return guarded(<DealerPage />)
  if (page === 'shilajit-guide') return guarded(<ShilajitGuide />)
  if (page === 'label') return guarded(<LabelPage productId={productId} />)
  if (page === 'product-info') return guarded(<ProductInfoPage productId={productId} />)
  if (page === 'manufacturing') return guarded(<ManufacturingPage />)
  if (page === 'athletes') return guarded(<AthletesPage />)
  if (['shipping', 'privacy', 'terms', 'contact', 'about'].includes(page)) return guarded(<PolicyPage which={page} />)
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
    <div className="min-h-screen bg-ink text-bone overflow-x-clip relative">
      {/* overflow-x-clip, not overflow-hidden: hidden still lets the browser
          scroll this box sideways (the gallery dots did, shifting the page). */}
      <Header />
      <PageBody />
      <StickyCTA />
      <CartDrawer />
      <CartNudge />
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
