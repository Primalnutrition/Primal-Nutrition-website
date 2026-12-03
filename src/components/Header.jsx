import { useEffect, useState } from 'react'
import CartButton from './CartButton.jsx'
import PrimalLogo from './PrimalLogo.jsx'
import { usePage } from '../context/RouterContext.jsx'
import { shopCategories } from '../data/products.js'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const { page, navigate } = usePage()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (p) => { navigate(p); setMenuOpen(false); setShopOpen(false) }
  const goCat = (cat) => { navigate('shop', { cat }); setMenuOpen(false); setShopOpen(false) }

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-ink/85 backdrop-blur-xl border-b border-bone/5' : 'bg-transparent'
      }`}
    >
      <div className="container-x flex items-center justify-between h-16 lg:h-20">
        <button onClick={() => go('home')} className="flex items-center group" aria-label="Primal Nutrition home">
          <PrimalLogo className="h-12 w-auto" />
        </button>

        <nav className="hidden lg:flex items-center gap-1 text-sm bg-ink-800/60 border border-bone/10 rounded-full p-1 backdrop-blur-sm">
          <Tab active={page === 'home'} onClick={() => go('home')}>Home</Tab>
          <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
            <Tab active={page === 'shop'} onClick={() => setShopOpen((v) => !v)} aria-expanded={shopOpen} aria-haspopup="menu">
              Shop <span className={`inline-block ml-1 text-[10px] transition-transform ${shopOpen ? 'rotate-180' : ''}`}>▾</span>
            </Tab>
            {shopOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                <div role="menu" className="w-[300px] rounded-2xl border border-bone/10 bg-ink/95 backdrop-blur-xl p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
                  {shopCategories.map((c) => (
                    <button
                      key={c.id}
                      role="menuitem"
                      onClick={() => goCat(c.id)}
                      className="w-full flex items-center justify-between gap-3 text-left px-3 py-2.5 rounded-xl hover:bg-bone/5 transition group"
                    >
                      <span>
                        <span className="block text-sm font-semibold text-bone group-hover:text-amber">{c.label}</span>
                        {c.sub && <span className="block text-[11px] text-bone/45">{c.sub}</span>}
                      </span>
                      {c.soon ? (
                        <span className="text-[9px] uppercase tracking-widest font-bold text-amber/80 border border-amber/30 rounded-full px-2 py-0.5">Soon</span>
                      ) : (
                        <span className="text-bone/30 group-hover:text-amber">→</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Tab active={page === 'stacks'} onClick={() => go('stacks')}>Stacks</Tab>
          <Tab active={page === 'shilajit-guide'} onClick={() => go('shilajit-guide')}>Shilajit</Tab>
          <Tab active={page === 'manufacturing'} onClick={() => go('manufacturing')}>Manufacturing</Tab>
          <Tab active={page === 'dealer'} onClick={() => go('dealer')}>Dealer</Tab>
        </nav>

        <div className="flex items-center gap-3">
          <CartButton />
          <button
            onClick={() => go('shop')}
            className="btn-primary !py-2.5 !px-5 text-sm hidden sm:inline-flex"
          >
            Shop
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full border border-bone/15 hover:border-amber hover:text-amber transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} /></svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-ink/95 backdrop-blur-xl border-t border-bone/10 px-6 py-4 flex flex-col gap-1">
          {[
            ['home', 'Home'],
            ['shop', 'Shop'],
            ['stacks', 'Stacks'],
            ['shilajit-guide', 'Shilajit Purity Guide'],
            ['manufacturing', 'Our Manufacturing'],
            ['dealer', 'Become a Dealer'],
          ].map(([id, label]) => (
            <div key={id}>
              <button
                onClick={() => go(id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition ${
                  page === id ? 'bg-amber/15 text-amber' : 'text-bone/70 hover:text-bone hover:bg-bone/5'
                }`}
              >
                {label}
              </button>
              {id === 'shop' && (
                <div className="ml-3 pl-3 border-l border-bone/10 flex flex-col">
                  {shopCategories.filter((c) => c.id !== 'all').map((c) => (
                    <button key={c.id} onClick={() => goCat(c.id)} className="flex items-center justify-between text-left px-3 py-2 rounded-lg text-[13px] text-bone/60 hover:text-bone hover:bg-bone/5">
                      {c.label}
                      {c.soon && <span className="text-[9px] uppercase tracking-widest font-bold text-amber/80">Soon</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </header>
  )
}

function Tab({ active, onClick, children, ...rest }) {
  return (
    <button
      {...rest}
      onClick={onClick}
      className={`relative px-4 py-1.5 rounded-full font-medium text-sm transition-colors ${
        active ? 'bg-gradient-primal text-bone shadow-[0_4px_18px_-4px_rgb(var(--c-grad-3)/0.55)]' : 'text-bone/65 hover:text-bone'
      }`}
    >
      {children}
    </button>
  )
}
