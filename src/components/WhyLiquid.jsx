import { PROOF } from '../data/proof.js'

/* The three reasons T-Rex is different from a ₹700 capsule — stated as
   facts the buyer can verify, not as adjectives. Replaces the old "Problem"
   section (a 22% statistic with no source and three cards about competitors). */
const reasons = [
  {
    n: '01',
    title: 'A liquid, not a capsule.',
    body: 'Shilajit has always been taken dissolved — in milk, in warm water — not pressed into a gelatin shell. T-Rex keeps it that way: liquid-extracted through a slow ancestral process most manufacturers skip because it costs more.',
  },
  {
    n: '02',
    title: 'Doses you can actually read.',
    body: 'Every herb is printed in milligrams per serving. Most "T-boosters" hide behind a proprietary blend so you cannot tell if you are getting 5mg or 500mg. We would rather you compare.',
  },
  {
    n: '03',
    title: 'A licensed Ayurvedic medicine.',
    body: `T-Rex is manufactured under an Ayush medicine licence (${PROOF.licence}) in a ${PROOF.facilityYears}-year-old GMP facility — not registered as a nutraceutical. No hormones, no steroids, no stimulants. Lab-tested every batch.`,
  },
]

export default function WhyLiquid() {
  return (
    <section className="py-20 lg:py-28 relative">
      <div className="container-x">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em]">Why T-Rex</div>
            <h2 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.95] uppercase mb-5">
              Why a liquid,<br />
              <span className="text-shimmer">not another capsule.</span>
            </h2>
            <p className="text-bone/65 text-lg leading-relaxed">
              Three things you can check on the label, the licence and the lab report before you spend a rupee.
            </p>
          </div>

          <div data-reveal-stagger className="lg:col-span-8 grid md:grid-cols-3 gap-4">
            {reasons.map((r) => (
              <article key={r.n} className="card-lift p-6 lg:p-7 rounded-2xl border border-bone/10 bg-ink-800/40 hover:border-amber/30 transition">
                <div className="font-display text-3xl text-amber/50 mb-4">{r.n}</div>
                <h3 className="font-display text-2xl uppercase tracking-tight leading-tight mb-3 text-bone">{r.title}</h3>
                <p className="text-bone/60 text-[15px] leading-relaxed">{r.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
