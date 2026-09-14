import Picture from './Picture.jsx'
import { OFFER } from '../data/proof.js'

/* "What's inside" — the transparency section.
   Replaces the old ProductDeepDive + seven-card Ingredients block with one
   label-style table: every ingredient, its Sanskrit name and its mg per 5ml,
   exactly as printed on the bottle. This is the single strongest argument
   T-Rex has against proprietary-blend competitors, so it gets the second
   screen instead of the eighth. */
const herbs = [
  { name: 'Himalayan Shilajit', sanskrit: 'शिलाजीत', mg: 50,  role: 'Fulvic-rich resin · the base of the formula' },
  { name: 'Ashwagandha',        sanskrit: 'अश्वगंधा', mg: 100, role: 'Cortisol balance · stress resilience' },
  { name: 'Arjun Chal',         sanskrit: 'अर्जुन छाल', mg: 100, role: 'Heart support · endurance' },
  { name: 'Safed Musli',        sanskrit: 'सफेद मूसली', mg: 100, role: 'Testosterone · stamina' },
  { name: 'Draksha',            sanskrit: 'द्राक्षा',   mg: 100, role: 'Recovery · antioxidant' },
  { name: 'Gokhru',             sanskrit: 'गोखरू',     mg: 50,  role: 'Libido · vitality' },
  { name: 'Kath Badam',         sanskrit: 'कथ बादाम',  mg: 50,  role: 'Healthy fats · memory' },
]

const facts = [
  { value: OFFER.size, label: 'Per bottle' },
  { value: OFFER.dailyDose, label: 'Daily dose' },
  { value: `${OFFER.servings}`, label: 'Servings' },
  { value: `₹${OFFER.perDay}`, label: 'Per day' },
]

const claims = ['100% Ayurvedic', 'No stimulants', 'No hidden blends', 'No artificial sweetener', 'Non-GMO']

export default function Formula() {
  const total = herbs.reduce((a, h) => a + h.mg, 0)
  return (
    <section id="formula" className="py-20 lg:py-28 relative bg-gradient-to-b from-ink to-ink-800/50">
      <div className="container-x">
        <div className="max-w-3xl mb-12 lg:mb-16">
          <div className="eyebrow mb-5 font-brand tracking-[0.28em]">What's inside</div>
          <h2 className="font-display text-5xl lg:text-7xl tracking-tight leading-[0.95] uppercase mb-5">
            Every milligram.<br />
            <span className="text-shimmer">On the label.</span>
          </h2>
          <p className="text-lg text-bone/65 leading-relaxed">
            Seven ingredients, disclosed per 5ml serving exactly as printed on the bottle. No "performance matrix". No proprietary blend. If it is in T-Rex, you can read how much.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Label table */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-bone/10 bg-ink-800/50 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[10px] uppercase tracking-[0.22em] text-bone/40 font-brand border-b border-bone/10">
                    <th className="text-left px-5 py-3.5 font-medium">Ingredient</th>
                    <th className="text-left px-3 py-3.5 font-medium hidden sm:table-cell">What it does</th>
                    <th className="text-right px-5 py-3.5 font-medium">Per 5ml</th>
                  </tr>
                </thead>
                <tbody data-reveal-stagger>
                  {herbs.map((h) => (
                    <tr key={h.name} className="border-b border-bone/5 last:border-0">
                      <td className="px-5 py-3.5">
                        <div className="font-display text-xl uppercase tracking-tight leading-none text-bone">{h.name}</div>
                        <div className="text-amber/70 text-xs mt-1">{h.sanskrit}</div>
                        <div className="text-bone/50 text-xs mt-1 sm:hidden">{h.role}</div>
                      </td>
                      <td className="px-3 py-3.5 text-bone/60 hidden sm:table-cell">{h.role}</td>
                      <td className="px-5 py-3.5 text-right font-stencil text-2xl text-gradient-primal whitespace-nowrap">{h.mg} mg</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-bone/10 bg-ink/40">
                    <td className="px-5 py-3.5 text-[11px] uppercase tracking-[0.2em] text-bone/45 font-brand" colSpan={2}>Total actives per 5ml</td>
                    <td className="px-5 py-3.5 text-right font-display text-xl text-bone">{total} mg</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="mt-3 text-[12px] text-bone/40">
              Ayurvedic Proprietary Medicine · Mfg. Lic. AL946M · Also contains sodium benzoate (preservative, 20mg per 5ml) and natural-identical hazelnut flavour. Contains almond.
            </p>
          </div>

          {/* Product + facts */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-bone/10 bg-ink-800/60 mb-5">
              <Picture
                src="/products/trex-liquid-01.png"
                alt="T-Rex bottle and box"
                loading="lazy"
                decoding="async"
                className="w-full h-auto block aspect-[4/3] lg:aspect-[4/5] object-cover"
              />
            </div>

            <dl className="grid grid-cols-4 gap-2 mb-5">
              {facts.map((f) => (
                <div key={f.label} className="rounded-xl border border-bone/10 bg-ink-800/50 px-2 py-3 text-center">
                  <dd className="font-display text-2xl leading-none text-bone">{f.value}</dd>
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-bone/45 font-brand mt-1.5">{f.label}</dt>
                </div>
              ))}
            </dl>

            <ul className="flex flex-wrap gap-2">
              {claims.map((c) => (
                <li key={c} className="px-3 py-1.5 rounded-full border border-amber/30 bg-amber/5 text-[11px] uppercase tracking-[0.16em] text-bone/85 font-brand font-semibold">
                  <span className="text-amber mr-1.5">✓</span>{c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
