export const reviews = [
  { name: 'Ishaan Kohli', city: 'Mohali', rating: 5, title: 'Finished the bowl before my coffee was ready', body: "I thought this would taste like regular rice porridge, but it's more like a warm hazelnut pudding. Made it with milk and a tiny pinch of salt. Finished the bowl before my coffee was ready.", verified: true },
  { name: 'Riya Malhotra', city: 'New Delhi', rating: 5, title: 'Quick enough that I actually make it', body: "I'm usually terrible at eating breakfast before leaving for work. This is quick enough that I actually make it. I add blueberries or whatever fruit is in the fridge and I'm good till lunch.", verified: true },
  { name: 'Jaskaran Brar', city: 'Ludhiana', rating: 5, title: 'Sessions have felt nicely fuelled', body: 'Been having a bowl around an hour before the gym. Sits much better for me than a heavy breakfast, especially on leg day. Good carb meal and my sessions have felt nicely fuelled.', verified: true },
  { name: 'Komal Sood', city: 'Gurugram', rating: 5, title: "Didn't expect to enjoy cream of rice as a dessert", body: "Okay so I made it thick, let it cool and kept it in the freezer for a little while. The texture turned out almost like frozen hazelnut custard. Didn't expect to enjoy cream of rice as a dessert this much.", verified: true },
  { name: 'Pranav Khanna', city: 'Noida', rating: 5, title: 'Praline flavour comes through nicely', body: 'My first bowl was too runny because I added too much water. Second time I used less and kept stirring. Much better. Creamy texture and the praline flavour comes through nicely.', verified: true },
  { name: 'Amandeep Sidhu', city: 'Amritsar', rating: 5, title: 'My after-dinner sweet fix now', body: 'This is my after-dinner sweet fix now. I have it warm with some crushed nuts on top. It gives proper dessert vibes without needing to bake or order something.', verified: true },
  { name: 'Rachit Kapoor', city: 'Mumbai', rating: 5, title: 'Simple and convenient before the gym', body: "I go straight to the gym after office, so getting some carbs in beforehand helps. This takes hardly any time to make and I don't start my workout feeling hungry. Simple and convenient.", verified: true },
  { name: 'Tamanna Bains', city: 'Patiala', rating: 5, title: 'Works perfectly made with water and my own toppings', body: "Love the flavour with banana and a few almonds. With milk it's a little sweet for my taste, so I usually make it with water and add toppings myself. That works perfectly for me.", verified: true },
  { name: 'Devinder Pal Singh', city: 'Jalandhar', rating: 5, title: 'Far better than reaching for biscuits', body: "I keep a pack at work for days when meetings run late. Add hot water, stir, and you've got something warm to eat. Far better than skipping a meal and reaching for biscuits.", verified: true },
  { name: 'Aditi Nanda', city: 'Pune', rating: 5, title: 'Turned into a mini dessert bowl', body: 'My weekend breakfast has turned into a mini dessert bowl. A scoop of this, strawberries, a couple of dark chocolate chips and done. The hazelnut praline flavour goes so well with fruit.', verified: true },
]

export default function Reviews({ limit, compact = false }) {
  const shown = limit ? reviews.slice(0, limit) : reviews
  return (
    <section id="reviews" className={`${compact ? 'py-16 lg:py-20' : 'py-28'} bg-gradient-to-b from-ink-800/40 to-ink relative`}>
      <div className="container-x">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <div className="eyebrow mb-5">Early Buyers</div>
            <h2 className="font-display text-4xl lg:text-5xl font-bold tracking-tightest leading-[1.05] mb-5">
              What the first 100 orders said.<br/>
              <span className="italic font-medium text-amber-light">No scripts. Just real routines.</span>
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="font-display font-bold text-3xl">100</div>
              <div className="text-xs uppercase tracking-widest text-bone/50">First orders shipped</div>
            </div>
            <div className="h-12 w-px bg-bone/10" />
            <div className="text-center">
              <div className="font-display font-bold text-3xl">{reviews.length}</div>
              <div className="text-xs uppercase tracking-widest text-bone/50">Verified testimonials</div>
            </div>
          </div>
        </div>

        <div data-reveal-stagger className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {shown.map((r) => (
            <article key={r.name} className="card-lift p-6 rounded-2xl border border-bone/10 bg-ink-800/40 hover:border-amber/30 transition group flex flex-col">
              <div className="flex items-center gap-1 text-amber text-sm mb-3">
                {Array.from({ length: r.rating }).map((_, i) => <span key={i}>★</span>)}
                {Array.from({ length: 5 - r.rating }).map((_, i) => <span key={i} className="text-bone/15">★</span>)}
              </div>
              <h3 className="font-display font-semibold text-lg leading-snug mb-3">"{r.title}"</h3>
              <p className="text-bone/65 text-[14px] leading-relaxed mb-5 flex-1">{r.body}</p>
              <div className="flex items-center justify-between pt-4 border-t border-bone/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber/40 to-rust/30 flex items-center justify-center font-display font-bold text-bone text-sm">
                    {r.name[0]}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-[11px] text-bone/40">{r.city}</div>
                  </div>
                </div>
                {r.verified && (
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-forest/80">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                    Verified
                  </div>
                )}
              </div>
              <div className="text-[10px] uppercase tracking-widest text-bone/30 mt-2">Among the first 100 orders</div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}
