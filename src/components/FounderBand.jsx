import Picture from './Picture.jsx'
import { PROOF } from '../data/proof.js'

/* Compact founder band — the credibility beat, after the offer.
   Portrait + the one fact that matters (powerlifter from a third-generation
   Ayurvedic manufacturing family) + three verifiable stats. */
export default function FounderBand() {
  return (
    <section id="founder" className="py-20 lg:py-28 relative">
      <div className="container-x">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/5] max-w-sm lg:max-w-none mx-auto rounded-2xl overflow-hidden border border-bone/10 bg-ink-800">
              <Picture src="/brand/founder.jpg" alt="Founder of Primal Nutrition" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5">
                <div className="font-brand text-[10px] uppercase tracking-[0.32em] text-amber mb-1.5">Founder</div>
                <div className="font-display text-xl uppercase tracking-tight leading-tight">Pro powerlifter · 3rd-gen Ayurveda</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em]">Who makes it</div>
            <h2 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.95] uppercase mb-6">
              A powerlifter from a<br className="hidden sm:block" />
              <span className="text-shimmer">third-generation Ayurvedic family.</span>
            </h2>
            <div className="space-y-4 text-lg text-bone/70 leading-relaxed max-w-2xl mb-8">
              <p>
                Our founder competes as a powerlifter and grew up in a family that has manufactured Ayurvedic medicine for {PROOF.facilityYears} years. He watched athletes wreck their hormones on synthetic stacks, and watched real Ayurveda lose relevance because it looked dated.
              </p>
              <p className="text-bone">
                T-Rex is what he built when he refused to accept either. No chemical shortcuts, no proprietary blends, no mass-produced Ayurveda. We walk the rough road — that is where strength is built.
              </p>
            </div>
            <dl className="grid sm:grid-cols-3 gap-6 border-t border-bone/10 pt-6 max-w-2xl">
              <Stat label="Manufactured at" value={`${PROOF.facilityYears}-year GMP facility, Siliguri`} />
              <Stat label="Batches lab-tested" value="100%" />
              <Stat label="In market since" value={PROOF.inMarketSince} />
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.22em] text-bone/40 font-brand mb-1">{label}</dt>
      <dd className="font-sans font-semibold text-bone text-[15px] leading-tight">{value}</dd>
    </div>
  )
}
