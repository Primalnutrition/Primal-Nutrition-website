import { useEffect } from 'react'
import Footer from './Footer.jsx'

/* Store policies.
   The footer previously linked Privacy / Terms / Shipping / Refunds to
   href="#", which navigated the visitor to the homepage instead of a policy.
   Razorpay and Meta ad review both expect reachable policy pages, and the
   missing shipping/returns terms were flagged as a conversion blocker.

   Everything below is transcribed from what the site and code already do.
   ─────────────────────────────────────────────────────────────────────────
   ACTION REQUIRED BEFORE PRODUCTION: RETURN_WINDOW_DAYS is a placeholder.
   Set it to the window you actually honour, then have a lawyer read this
   page. Nothing here was drafted by a legal professional.
   ───────────────────────────────────────────────────────────────────────── */
const RETURN_WINDOW_DAYS = 7

const WHATSAPP = 'https://wa.me/917838026415'
const EMAIL = 'salesmanager@primalnutrition.in'

const sections = [
  {
    id: 'shipping',
    title: 'Shipping',
    items: [
      ['Coverage', 'We ship across India. Shipping is free on every order, with no minimum value.'],
      ['Dispatch', 'Orders are dispatched from our warehouse on working days. You receive a tracking link by email once the courier collects the parcel.'],
      ['Handling', 'All orders ship no-contact as standard.'],
      ['Cash on delivery', 'Cash on delivery is available nationwide. A small handling fee applies to cash-on-delivery orders and is shown in the cart before you confirm.'],
    ],
  },
  {
    id: 'payment',
    title: 'Payment',
    items: [
      ['Methods', 'Cards, UPI, net banking and wallets are accepted through Razorpay, our payment gateway. We never see or store your card details.'],
      ['Prepaid discount', `Paying online takes ₹${100} off your order total. The discount is applied in the cart and again on our server, so it always reaches your final payable amount.`],
      ['Currency', 'All prices are in Indian Rupees and include applicable taxes.'],
    ],
  },
  {
    id: 'refunds',
    title: 'Returns and refunds',
    items: [
      ['Damaged, incorrect or broken-seal items', 'If your order arrives damaged, incorrect, or with the seal broken, contact us with photographs and we will replace it or refund you in full. Do not consume a product whose seal is broken.'],
      ['Unopened items', `Unopened, unused items in their original packaging can be returned within ${RETURN_WINDOW_DAYS} days of delivery.`],
      ['Opened items', 'For health and safety reasons we cannot accept the return of an opened bottle or capsule pack unless the product itself is faulty.'],
      ['How refunds are paid', 'Approved refunds are returned to the original payment method. Cash-on-delivery orders are refunded by bank transfer to an account you nominate.'],
      ['Starting a return', `Message us on WhatsApp or email ${EMAIL} with your order number. A person answers, usually within four hours.`],
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    items: [
      ['What we collect', 'To fulfil an order we collect your name, delivery address, phone number and email. To understand which adverts work, we record the campaign, referrer and click identifier that brought you to the site.'],
      ['Where it is stored', 'Order and customer records are held in our own database. Payments are processed by Razorpay and deliveries by Shiprocket, each of which receives only the details needed to do its job.'],
      ['Advertising and measurement', 'We use the Meta pixel to measure advert performance. It records page views, product views, scroll depth, add-to-cart, checkout and purchase events. Where you have given us your details at checkout, they are hashed in your browser before being sent, so Meta never receives them in readable form.'],
      ['Cookies', 'We set first-party cookies to remember your cart and the campaign that referred you. We do not set third-party advertising cookies of our own.'],
      ['Your choices', `Write to ${EMAIL} to ask for a copy of the data we hold about you, or to have it deleted.`],
    ],
  },
  {
    id: 'terms',
    title: 'Terms of use',
    items: [
      ['The product', 'T-Rex is an Ayurvedic Proprietary Medicine, manufactured under licence AL946M. It is not a medicine for the treatment of disease, and it contains no steroids, synthetic hormones or stimulants.'],
      ['Health guidance', 'Use as directed on the label or by a physician. Not for use by persons under 18. Consult a physician before starting any supplement, particularly if you are pregnant, on medication, or have a pre-existing condition.'],
      ['Results', 'Any timelines or outcomes described on this site reflect customer feedback and published literature. They are not a promise, and individual results vary.'],
      ['Storage', 'Best before two years from manufacture. Keep in a cool, dry place. Shake well before use.'],
      ['Contact', 'Primal Nutrition, a unit of Jiyo Ayurveda Pvt. Ltd., No. 5, FF, Sector-8 Market, Rama Krishna Puram, New Delhi 110022.'],
    ],
  },
]

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function PoliciesPage() {
  // Honour #/policies/<section> deep links from the footer.
  useEffect(() => {
    const sub = window.location.hash.replace(/^#\/?/, '').split('/')[1]
    if (!sub) return
    const t = setTimeout(() => scrollToSection(sub), 120)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <main className="pt-28 lg:pt-36 pb-20">
        <div className="container-x">
          <div className="max-w-3xl mb-12">
            <div className="eyebrow mb-5 font-brand tracking-[0.28em]">Store policies</div>
            <h1 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.95] uppercase mb-5">
              Shipping, refunds<br />
              <span className="text-shimmer">and the small print.</span>
            </h1>
            <p className="text-lg text-bone/65 leading-relaxed">
              Written plainly, because you should be able to read it before you spend ₹1,999. Questions we have not answered here get a human reply on WhatsApp.
            </p>
          </div>

          {/* Jump links — buttons, not anchors: see scrollToSection above. */}
          <nav className="flex flex-wrap gap-2 mb-14" aria-label="Policy sections">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                className="px-4 py-2 rounded-full border border-bone/15 text-[11px] uppercase tracking-[0.18em] font-brand font-semibold text-bone/70 hover:border-amber hover:text-amber transition"
              >
                {s.title}
              </button>
            ))}
          </nav>

          <div className="space-y-16 max-w-3xl">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="font-display text-3xl lg:text-4xl uppercase tracking-tight mb-6 text-bone">{s.title}</h2>
                <dl className="border-t border-bone/10">
                  {s.items.map(([term, body]) => (
                    <div key={term} className="py-5 border-b border-bone/10">
                      <dt className="text-[11px] uppercase tracking-[0.2em] text-amber font-brand font-semibold mb-2">{term}</dt>
                      <dd className="text-bone/70 leading-relaxed text-[15px]">{body}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          <div className="mt-16 max-w-3xl p-6 rounded-2xl border border-amber/25 bg-amber/5">
            <div className="font-display text-2xl uppercase tracking-tight mb-2">Still unsure?</div>
            <p className="text-bone/70 text-[15px] leading-relaxed mb-5">
              Ask before you buy. A person reads every message, usually replying within four hours.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn-primary text-sm">WhatsApp +91 78380 26415</a>
              <a href={`mailto:${EMAIL}`} className="btn-ghost text-sm">{EMAIL}</a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
