import { usePage } from '../context/RouterContext.jsx'
import Picture from './Picture.jsx'

/* Four brand tiles above the range: each opens that brand's shop filter.
   Logos are the real artwork (T-REX deboss file, PROTON pouch wordmark,
   MAMMOTH pouch wordmark, Rare Herb Series banner title). */
const BRANDS = [
  {
    id: 'trex',
    logo: '/brand/logos/trex.svg',
    alt: 'T-REX',
    sub: 'Shilajit liquid',
    bg: 'radial-gradient(120% 90% at 50% 110%, rgba(227,38,46,0.45), transparent 60%), #0E0E0F',
    text: '#F5F1EA',
    chip: { bg: '#E3262E', fg: '#fff' },
    logoClass: 'w-[78%] max-w-[230px]',
  },
  {
    id: 'protein',
    logo: '/brand/logos/proton.png',
    alt: 'PROTON',
    sub: 'Yeast protein',
    bg: 'linear-gradient(180deg, #155FCA 0%, #0C47A3 100%)',
    stripes: true,
    text: '#EDE89C',
    chip: { bg: '#EDE89C', fg: '#0A2C6E' },
    logoClass: 'w-[80%] max-w-[240px]',
    badge: 'New',
  },
  {
    id: 'cream-of-rice',
    logo: '/brand/logos/mammoth.png',
    alt: 'MAMMOTH Cream of Rice',
    sub: 'Fast carbs',
    bg: 'linear-gradient(180deg, #FFFFFF 0%, #FCE0D4 55%, #F6AE8F 100%)',
    text: '#141414',
    chip: { bg: '#141414', fg: '#fff' },
    logoClass: 'w-[70%] max-w-[200px]',
  },
  {
    id: 'rare-herbs',
    // Same wide lettering as the series banner, set as text so it stays
    // readable at tile size (the banner title is one long line).
    wordmark: ['The Rare Herb', 'Series'],
    alt: 'The Rare Herb Series',
    sub: 'From the wild',
    bg: 'linear-gradient(180deg, #F6E7D2 0%, #E6C49C 100%)',
    text: '#221C18',
    chip: { bg: '#221C18', fg: '#F6E7D2' },
    logoClass: 'w-[86%] max-w-[250px]',
  },
]

export default function HomeBrands() {
  const { navigate } = usePage()
  return (
    <div className="container-x mb-14 lg:mb-20">
      <div className="eyebrow mb-5">Shop by brand</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {BRANDS.map((b) => (
          <button
            key={b.id}
            onClick={() => navigate('shop', { cat: b.id })}
            aria-label={`Shop ${b.alt}`}
            className="group relative overflow-hidden rounded-[22px] text-left min-h-[160px] sm:min-h-[180px] lg:min-h-[200px] flex flex-col items-center justify-center px-4 pt-7 pb-16 sm:pb-14 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.8)]"
            style={{ background: b.bg, color: b.text }}
          >
            {b.stripes && (
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-3" style={{ backgroundImage: 'repeating-linear-gradient(-55deg, #EDE89C 0 10px, #0C3582 10px 20px)' }} />
            )}
            {b.badge && (
              <span className="absolute top-5 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-brand font-bold uppercase tracking-widest" style={{ background: b.chip.bg, color: b.chip.fg }}>{b.badge}</span>
            )}
            {b.wordmark ? (
              <span className="text-center uppercase leading-[1.25] transition-transform duration-300 group-hover:scale-[1.04]" style={{ fontFamily: "'Michroma', 'Sora', sans-serif", letterSpacing: '0.16em' }}>
                <span className="block text-[13px] sm:text-[16px] lg:text-[17px]">{b.wordmark[0]}</span>
                <span className="block text-[20px] sm:text-[26px] lg:text-[28px] mt-1" style={{ letterSpacing: '0.3em' }}>{b.wordmark[1]}</span>
              </span>
            ) : (
              <Picture src={b.logo} alt={b.alt} loading="lazy" className={`${b.logoClass} h-auto transition-transform duration-300 group-hover:scale-[1.04]`} />
            )}
            <span className="absolute bottom-3.5 sm:bottom-4 inset-x-0 flex items-center justify-between gap-2 px-3.5 sm:px-4">
              <span className="text-[10px] sm:text-[12px] leading-tight font-brand font-semibold uppercase tracking-[0.1em] sm:tracking-[0.14em] opacity-80 line-clamp-2 sm:truncate">{b.sub}</span>
              <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-[15px] transition-transform duration-300 group-hover:translate-x-0.5" style={{ background: b.chip.bg, color: b.chip.fg }}>→</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
