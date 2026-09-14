/* What to expect, week by week — compact four-step strip.
   Replaces the alternating 1,600px timeline. Same content, a fifth of the
   scroll, and an honest disclaimer instead of "the 5,000-year-old protocol". */
const stages = [
  { week: 'Week 1', title: 'Ignition',     body: 'Morning energy sharpens. Sleep deepens. Most men notice this first.', focus: 'Energy · Sleep' },
  { week: 'Week 2', title: 'Activation',   body: 'Recovery between sessions speeds up. Stress tolerance widens.', focus: 'Recovery' },
  { week: 'Week 3', title: 'Drive',        body: 'Strength and libido lift noticeably. Motivation holds through the day.', focus: 'Strength · Drive' },
  { week: 'Week 4', title: 'New baseline', body: 'The gains compound. This becomes your floor, not your ceiling.', focus: 'Vitality' },
]

export default function Expect() {
  return (
    <section className="py-20 lg:py-28 relative bg-gradient-to-b from-ink-800/40 to-ink">
      <div className="container-x">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em]">The first 30 days</div>
            <h2 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.95] uppercase">
              What changes.<br />
              <span className="text-shimmer">And when.</span>
            </h2>
          </div>
          <p className="text-bone/55 text-sm max-w-sm leading-relaxed">
            Adaptogens work on the endocrine system in waves, not overnight. Based on customer feedback and clinical literature. Individual results vary.
          </p>
        </div>

        <ol data-reveal-stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          {stages.map((s, i) => (
            <li key={s.week} className="relative p-6 rounded-2xl border border-bone/10 bg-ink-800/40">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-full bg-amber text-ink font-display text-lg flex items-center justify-center">{i + 1}</span>
                <span className="text-[11px] uppercase tracking-[0.22em] text-amber font-brand">{s.week}</span>
              </div>
              <h3 className="font-display text-3xl uppercase tracking-tight leading-none mb-3 text-bone">{s.title}</h3>
              <p className="text-bone/60 text-[15px] leading-relaxed mb-5">{s.body}</p>
              <div className="text-[10px] uppercase tracking-[0.2em] text-bone/40 font-brand">Focus · <span className="text-bone/70">{s.focus}</span></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
