import BannerCarousel from './BannerCarousel.jsx'

/* The campaign banners, in the one place they make sense: after the T-Rex
   story is told, as the door to the rest of the range. Shows only the
   Rare Herb / sourcing slides — the two T-Rex slides would repeat the hero. */
export default function RangeShowcase() {
  return (
    <section className="py-20 lg:py-28 relative bg-gradient-to-b from-ink to-ink-800/40">
      <div className="container-x">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em]">Beyond T-Rex</div>
            <h2 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.95] uppercase">
              The Rare Herb<br />
              <span className="text-shimmer">Series.</span>
            </h2>
          </div>
          <p className="text-bone/60 text-base max-w-md leading-relaxed">
            Cordyceps, Tongkat Ali, Black Maca, Royal Jelly and Liver Detox — single-herb capsules built to stack with T-Rex.
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-bone/10">
          <BannerCarousel slides={[2, 3, 4]} autoMs={6000} />
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <a href="#/shop" className="btn-primary text-base">Shop the series</a>
          <a href="#/stacks" className="btn-ghost text-base">See recommended stacks</a>
        </div>
      </div>
    </section>
  )
}
