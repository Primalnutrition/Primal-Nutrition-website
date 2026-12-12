import { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { usePage } from '../context/RouterContext.jsx'
import { api, API_BASE_URL } from '../lib/api.js'
import { clientLog } from '../lib/clientLog.js'
import { openRazorpayCheckout } from '../lib/razorpayCheckout.js'
import { track, identify, getCookie } from '../lib/metaPixel.js'
import { getAttributionForOrder } from '../lib/attribution.js'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur',
  'Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh',
  'Puducherry','Chandigarh','Andaman and Nicobar Islands','Dadra and Nagar Haveli and Daman and Diu','Lakshadweep'
]

// India Post names a few states differently from the list above.
const STATE_ALIASES = {
  'jammu & kashmir': 'Jammu and Kashmir',
  'andaman & nicobar islands': 'Andaman and Nicobar Islands',
  'andaman & nicobar': 'Andaman and Nicobar Islands',
  'dadra & nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'the dadra and nagar haveli and daman and diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'pondicherry': 'Puducherry',
  'orissa': 'Odisha',
  'chattisgarh': 'Chhattisgarh',
  'uttaranchal': 'Uttarakhand',
  'nct of delhi': 'Delhi',
}
const matchState = (raw) => {
  const k = String(raw || '').trim().toLowerCase()
  if (!k) return ''
  return STATE_ALIASES[k] || INDIAN_STATES.find((s) => s.toLowerCase() === k) || ''
}

// Email is optional at checkout. The server keys customers on email, so an
// order placed without one gets a per-phone placeholder on our own domain.
const placeholderEmail = (phone) => `${phone}@noemail.primalnutrition.in`

const initialForm = {
  name: '', email: '', phone: '',
  line1: '', line2: '', city: '', state: '', pincode: '',
}

export default function CartDrawer() {
  const { isOpen, closeCart, lineItems, subtotal, compareSubtotal, stackDiscount, stacksApplied, payable, count, updateQty, removeItem, clearCart } = useCart()
  const { navigate } = usePage()
  const [step, setStep] = useState('cart')     // cart | form | success
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [notice, setNotice] = useState(null)   // calm, non-error message (e.g. payment window closed)
  const [procStep, setProcStep] = useState(0)  // advances the "Processing…" label so it never looks frozen
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  // COD is what most customers choose, so it is the default; online stays one tap away with its saving shown.
  const [paymentMethod, setPaymentMethod] = useState('cod')  // 'online' | 'cod'
  const [pinLookup, setPinLookup] = useState('idle')  // idle | loading | done | failed

  // Some variants (the Hydra Double Pack) can't ship COD — a two-unit BOGO that
  // comes back as an RTO costs both units plus round-trip freight. A single such
  // line makes the whole order prepaid, because an order can't be part-collected.
  const prepaidOnlyLine = lineItems.find((l) => l.variant.prepaidOnly)
  const codBlocked = Boolean(prepaidOnlyLine)

  useEffect(() => {
    if (codBlocked && paymentMethod === 'cod') setPaymentMethod('online')
  }, [codBlocked, paymentMethod])
  const firedPurchases = useRef(new Set())
  const saved = compareSubtotal - subtotal

  // Lock body scroll when open
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Reset state when drawer is closed
  useEffect(() => {
    if (!isOpen) {
      setStep('cart')
      setSubmitError(null)
      setNotice(null)
      setErrors({})
    }
  }, [isOpen])

  // Pre-warm the API the moment the cart opens. Render's free tier spins the
  // server down after ~15 min idle (30–60s cold start) — by the time the
  // customer has filled the address form, this ping has already woken it, so
  // create-order doesn't eat the cold start.
  useEffect(() => {
    if (!isOpen) return
    fetch(`${API_BASE_URL}/health`).catch(() => {})
  }, [isOpen])

  // While submitting, advance a status step every 2.2s so the button shows live
  // progress ("Placing your order…" → "Booking courier…") instead of a static,
  // frozen-looking "Processing…" — important on slow mobile + COD's courier call.
  useEffect(() => {
    if (!submitting) { setProcStep(0); return }
    const id = setInterval(() => setProcStep((s) => s + 1), 2200)
    return () => clearInterval(id)
  }, [submitting])

  // Close on escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && isOpen) closeCart() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeCart])

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }))
  }

  // Calculate payment method adjustments
  const PREPAID_DISCOUNT = 200  // ₹200 discount for online payment
  const COD_FEE = 0              // COD is free — must mirror COD_FEE in api/src/services/orderService.js
  // A prepaid-only cart gets no prepaid discount: the discount exists to move
  // people off COD, and here there is no COD to move them off. Only when EVERY
  // line is prepaid-only — a mixed cart did give up a real COD option, and
  // charging it more than two separate orders would be perverse.
  const allPrepaidOnly = lineItems.length > 0 && lineItems.every((l) => l.variant.prepaidOnly)
  const prepaidDiscount = allPrepaidOnly ? 0 : PREPAID_DISCOUNT
  const adjustedPayable = paymentMethod === 'online' ? payable - prepaidDiscount : payable + COD_FEE

  // Abandoned-checkout capture: once there is a valid phone + name, tell the
  // server (debounced, fire-and-forget) so a reminder can follow if they don't pay.
  useEffect(() => {
    if (step !== 'form' || !/^[6-9]\d{9}$/.test(form.phone) || form.name.trim().length < 2) return
    const t = setTimeout(() => {
      api.post('/api/checkout/lead', {
        fullName: form.name.trim(),
        phone: form.phone,
        email: /^\S+@\S+\.\S+$/.test(form.email) ? form.email : undefined,
        pincode: /^\d{6}$/.test(form.pincode) ? form.pincode : undefined,
        items: lineItems.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })),
      }).catch(() => {})
    }, 1500)
    return () => clearTimeout(t)
  }, [step, form.name, form.phone, form.email, form.pincode, lineItems])

  // Pincode → city + state (India Post public lookup). Fills only empty fields'
  // worth of typing: the customer can still edit either one, and a failed or
  // slow lookup just leaves them to type as before.
  useEffect(() => {
    if (step !== 'form' || !/^\d{6}$/.test(form.pincode)) { setPinLookup('idle'); return }
    const pin = form.pincode
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 5000)
    setPinLookup('loading')
    fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((data) => {
        const po = data?.[0]?.PostOffice?.[0]
        if (!po) { setPinLookup('failed'); return }
        const state = matchState(po.State)
        const city = String(po.District || po.Block || '').trim()
        setForm((f) => (f.pincode !== pin ? f : { ...f, city: city || f.city, state: state || f.state }))
        setErrors((e) => ({ ...e, city: null, state: null }))
        setPinLookup('done')
      })
      .catch(() => setPinLookup('failed'))
      .finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); ctrl.abort() }
  }, [step, form.pincode])

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Full name required'
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Check the email, or leave it blank'
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = '10-digit Indian mobile starting with 6-9'
    if (form.line1.trim().length < 5) e.line1 = 'Address line 1 required'
    if (form.city.trim().length < 2) e.city = 'City required'
    if (!form.state) e.state = 'State required'
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = '6-digit pincode'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePay = async () => {
    setSubmitError(null)
    setNotice(null)
    if (!validate()) return
    setSubmitting(true)

    const realEmail = form.email.trim()
    const customer = { name: form.name, email: realEmail || placeholderEmail(form.phone), phone: form.phone }
    const address = {
      fullName: form.name, phone: form.phone,
      line1: form.line1, line2: form.line2 || undefined,
      city: form.city, state: form.state, pincode: form.pincode, country: 'India',
    }
    const items = lineItems.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty }))
    const contentIds = items.map((i) => i.variantId || i.productId)
    const numItems = items.reduce((n, i) => n + i.qty, 0)
    // Marketing attribution — how this visitor found us (first + last touch).
    const attribution = getAttributionForOrder()
    // Meta click cookies — forwarded to the server so the Conversions API
    // Purchase matches the same browser as the pixel.
    const fbp = getCookie('_fbp')
    const fbc = getCookie('_fbc')

    // Advanced Matching — attach the customer's details (hashed client-side by
    // the Pixel SDK) so Purchase/InitiateCheckout match to real Meta accounts.
    const [firstName, ...lastParts] = form.name.trim().split(/\s+/)
    identify({
      email: realEmail || undefined, phone: form.phone,
      firstName, lastName: lastParts.join(' '),
      city: form.city, state: form.state, zip: form.pincode,
    })

    const tStart = Date.now()
    try {
      if (paymentMethod === 'cod') {
        // COD — server creates order + Shiprocket shipment (several courier API
        // calls) in one request, and a Render cold start can add 30–60s on top,
        // so allow generous time before aborting.
        const cod = await api.post('/api/checkout/create-cod-order', { customer, address, items, attribution, fbp, fbc, paymentMethod, adjustedPayable }, { timeout: 75000 })
        clientLog('cod_order_ok', { ms: Date.now() - tStart, orderNumber: cod.orderNumber })
        setConfirmedOrder({ orderNumber: cod.orderNumber, total: cod.total, method: 'cod', hasEmail: Boolean(realEmail) })
        setStep('success')
        clearCart()
        // Meta Pixel — Purchase event. eventID is shared with the server-side
        // Conversions API event so Meta dedupes the two. The ref guard prevents
        // a double-fire if React re-renders or the handler is invoked twice.
        if (!firedPurchases.current.has(cod.internalOrderId)) {
          firedPurchases.current.add(cod.internalOrderId)
          track(
            'Purchase',
            { value: cod.total, currency: 'INR', content_type: 'product', content_ids: contentIds, num_items: numItems },
            { eventID: `purchase_${cod.internalOrderId}` }
          )
        }
        return
      }

      // Online — Razorpay flow. 60s timeout: a Render free-tier cold start
      // alone can take 30–60s, and the old 20s default aborted right in the
      // middle of it ("Please try again" with no server error to correlate).
      const draft = await api.post('/api/checkout/create-order', { customer, address, items, attribution, paymentMethod, adjustedPayable }, { timeout: 60000 })
      clientLog('create_order_ok', { ms: Date.now() - tStart, orderNumber: draft.orderNumber })

      let rzp
      try {
        rzp = await openRazorpayCheckout({
          keyId: draft.keyId,
          orderId: draft.razorpayOrderId,
          amount: draft.amount,
          currency: draft.currency,
          description: `Order ${draft.orderNumber}`,
          prefill: { name: form.name, email: customer.email, contact: form.phone },
          onEvent: (event, detail) => clientLog(`rzp_${event}`, { ...detail, orderNumber: draft.orderNumber }),
        })
      } catch (err) {
        // User dismissed the payment window — not an error. Keep their details
        // and invite them back instead of flashing a scary red banner.
        if (err.cancelled) {
          setNotice('Payment window closed — your details are saved. Tap “Pay” whenever you’re ready.')
          return
        }
        throw err
      }

      // ── Payment is now CAPTURED by Razorpay. Past this point we must never
      //    tell the customer to "try again" — that risks a double charge. ──
      try {
        await api.post('/api/checkout/verify-payment', {
          razorpayOrderId: rzp.orderId,
          razorpayPaymentId: rzp.paymentId,
          razorpaySignature: rzp.signature,
          internalOrderId: draft.internalOrderId,
          fbp,
          fbc,
        })
        setConfirmedOrder({ orderNumber: draft.orderNumber, paymentId: rzp.paymentId, total: draft.amount / 100, method: 'online' })
      } catch (verifyErr) {
        // Money was taken but confirmation didn't come back. Show success with a
        // "we're finalizing" note — do NOT send them back to pay again.
        clientLog('verify_failed', { orderNumber: draft.orderNumber, paymentId: rzp.paymentId, error: verifyErr?.message })
        setConfirmedOrder({
          orderNumber: draft.orderNumber,
          paymentId: rzp.paymentId,
          total: draft.amount / 100,
          method: 'online',
          pendingVerification: true,
        })
      }

      setStep('success')
      clearCart()
      // Meta Pixel — Purchase event (payment was captured either way). eventID is
      // shared with the server-side Conversions API event so Meta dedupes them.
      if (!firedPurchases.current.has(draft.internalOrderId)) {
        firedPurchases.current.add(draft.internalOrderId)
        track(
          'Purchase',
          { value: draft.amount / 100, currency: 'INR', content_type: 'product', content_ids: contentIds, num_items: numItems },
          { eventID: `purchase_${draft.internalOrderId}` }
        )
      }
    } catch (err) {
      clientLog('checkout_failed', {
        method: paymentMethod,
        ms: Date.now() - tStart,
        code: err?.code || err?.payload?.error,
        status: err?.status,
        error: err?.message,
      })
      setSubmitError(friendlyError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const processingSteps = paymentMethod === 'cod'
    ? ['Placing your order…', 'Booking your courier…', 'Almost there — hang tight…', 'Still working — please don’t close this…']
    : ['Securing your order…', 'Opening secure payment…', 'Still connecting — our server may be waking up…', 'Almost there — please don’t close this…']
  const processingLabel = processingSteps[Math.min(procStep, processingSteps.length - 1)]

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-ink/70 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 bottom-0 z-[61] w-full sm:w-[440px] bg-ink-800 border-l border-bone/10 shadow-2xl flex flex-col transition-transform duration-400 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.16,1,0.3,1)' }}
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-5 border-b border-bone/10">
          <div>
            <div className="eyebrow mb-1">
              {step === 'cart' && 'Your Cart'}
              {step === 'form' && 'Shipping & Payment'}
              {step === 'success' && 'Order Confirmed'}
            </div>
            <div className="font-display font-bold text-xl">
              {step === 'cart' && `${count} item${count !== 1 ? 's' : ''}`}
              {step === 'form' && `₹${adjustedPayable.toLocaleString('en-IN')} due`}
              {step === 'success' && `#${confirmedOrder?.orderNumber || ''}`}
            </div>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="w-9 h-9 flex items-center justify-center rounded-full border border-bone/15 hover:border-amber hover:text-amber transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </header>

        {/* Body */}
        {step === 'success' ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-amber/20 border border-amber flex items-center justify-center mb-5">
              <svg className="w-8 h-8 text-amber" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
            </div>
            <div className="font-display font-bold text-2xl mb-1">
              {confirmedOrder?.method === 'cod' ? 'Order placed' : 'Payment received'}
            </div>
            <div className="font-stencil text-amber mb-3">₹{confirmedOrder?.total.toLocaleString('en-IN')}</div>
            <p className="text-bone/60 text-sm max-w-xs mb-6">
              Order <span className="font-mono text-bone/80">{confirmedOrder?.orderNumber}</span> is confirmed.
              {confirmedOrder?.pendingVerification
                ? ' Your payment went through — we\'re finalizing the order now and will email confirmation shortly. Please do not pay again.'
                : confirmedOrder?.method === 'cod'
                  ? (confirmedOrder?.hasEmail ? ' Pay on delivery in cash. You\'ll get an email and tracking link shortly.' : ' Pay on delivery in cash. We\'ll send your tracking link shortly.')
                  : ' You\'ll get an email shortly. Shipping update follows when it\'s dispatched.'}
            </p>
            <button onClick={closeCart} className="btn-primary text-sm">Done</button>
          </div>
        ) : step === 'form' ? (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Full name" autoComplete="name" value={form.name} onChange={(v) => setField('name', v)} error={errors.name} />
              <Field label="Phone" type="tel" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={(v) => {
                let d = v.replace(/\D/g, '')
                if (d.length > 10 && d.startsWith('91')) d = d.slice(2)   // drop pasted +91 prefix
                setField('phone', d.slice(0, 10))
              }} error={errors.phone} />
            </div>
            <div>
              <Field label="Pincode" type="tel" inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={(v) => setField('pincode', v.replace(/\D/g,'').slice(0,6))} error={errors.pincode} />
              {pinLookup === 'loading' && <div className="text-[11px] text-bone/50 mt-1">Finding your city…</div>}
              {pinLookup === 'done' && form.city && form.state && (
                <div className="text-[11px] text-amber mt-1">{form.city}, {form.state}</div>
              )}
            </div>
            <Field label="Address (house no., street, area)" autoComplete="address-line1" value={form.line1} onChange={(v) => setField('line1', v)} error={errors.line1} />
            <Field label="Landmark (optional)" autoComplete="address-line2" value={form.line2} onChange={(v) => setField('line2', v)} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="City" autoComplete="address-level2" value={form.city} onChange={(v) => setField('city', v)} error={errors.city} />
              <div>
                <label className="text-[11px] uppercase tracking-widest text-bone/55 block mb-1">State</label>
                <select
                  value={form.state}
                  onChange={(e) => setField('state', e.target.value)}
                  autoComplete="address-level1"
                  className="w-full bg-ink border border-bone/15 rounded-lg px-3 py-2.5 text-sm focus:border-amber focus:outline-none"
                >
                  <option value="">Select state…</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.state && <div className="text-[11px] text-rust mt-1">{errors.state}</div>}
              </div>
            </div>
            <Field label="Email (optional, for your receipt)" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(v) => setField('email', v)} error={errors.email} />
            {submitError && (
              <div className="text-sm text-rust bg-rust/10 border border-rust/30 rounded-lg p-3">
                {submitError}
              </div>
            )}
            {notice && (
              <div className="text-sm text-amber bg-amber/10 border border-amber/30 rounded-lg p-3">
                {notice}
              </div>
            )}
            <footer className="border-t border-bone/10 pt-5 mt-2 space-y-3">
              <div>
                <label className="text-[11px] uppercase tracking-widest text-bone/55 block mb-2">Payment method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    disabled={submitting || codBlocked}
                    className={`text-left px-3 py-2.5 rounded-lg border text-sm transition ${
                      codBlocked
                        ? 'border-bone/10 text-bone/30 cursor-not-allowed'
                        : paymentMethod === 'cod'
                          ? 'border-amber bg-amber/10 text-bone'
                          : 'border-bone/15 text-bone/70 hover:border-bone/30'
                    }`}
                  >
                    <div className="font-semibold">Cash on Delivery</div>
                    <div className="text-[11px] text-bone/50">{codBlocked ? 'Unavailable' : 'Pay when it arrives'}</div>
                    {!codBlocked && (
                      <div className="text-[10px] text-bone/60 font-medium mt-1">
                        {COD_FEE > 0 ? `+₹${COD_FEE} charge` : 'No extra charge'}
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online')}
                    disabled={submitting}
                    className={`text-left px-3 py-2.5 rounded-lg border text-sm transition ${
                      paymentMethod === 'online'
                        ? 'border-amber bg-amber/10 text-bone'
                        : 'border-bone/15 text-bone/70 hover:border-bone/30'
                    }`}
                  >
                    <div className="font-semibold">Pay online</div>
                    <div className="text-[11px] text-bone/50">UPI · Card · Netbanking</div>
                    {prepaidDiscount > 0 && (
                      <div className="text-[10px] text-amber font-medium mt-1">Save ₹{prepaidDiscount}</div>
                    )}
                  </button>
                </div>

                {/* Name the cause and the way out. A disabled control with no
                    explanation just reads as a broken site. */}
                {codBlocked && (
                  <p className="mt-2 text-[11px] text-bone/50 leading-relaxed">
                    {prepaidOnlyLine.variant.label} is online payment only. Remove it from your cart to pay on delivery.
                  </p>
                )}
              </div>
              {stackDiscount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-bone/55">Stack discount</span>
                  <span className="font-semibold text-amber">−₹{stackDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              {paymentMethod === 'online' ? (
                prepaidDiscount > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-bone/55">Prepaid discount</span>
                    <span className="font-semibold text-amber">−₹{prepaidDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )
              ) : (
                COD_FEE > 0 ? (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-bone/55">COD convenience charge</span>
                    <span className="font-semibold text-rust">+₹{COD_FEE.toLocaleString('en-IN')}</span>
                  </div>
                ) : prepaidDiscount > 0 && (
                  <button type="button" onClick={() => setPaymentMethod('online')} disabled={submitting} className="w-full text-left text-[12px] text-amber hover:underline">
                    Pay online instead and save ₹{prepaidDiscount.toLocaleString('en-IN')} →
                  </button>
                )
              )}
              <div className="flex items-center justify-between">
                <span className="text-bone/55 text-sm">Total</span>
                <span className="font-display font-bold text-2xl">₹{adjustedPayable.toLocaleString('en-IN')}</span>
              </div>
              <button
                onClick={handlePay}
                disabled={submitting}
                className="btn-primary w-full text-base disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                    </svg>
                    {processingLabel}
                  </>
                ) : (
                  <>
                    {paymentMethod === 'cod'
                      ? `Place COD order · ₹${adjustedPayable.toLocaleString('en-IN')}`
                      : `Pay ₹${adjustedPayable.toLocaleString('en-IN')}`}
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/></svg>
                  </>
                )}
              </button>
              <button
                onClick={() => setStep('cart')}
                disabled={submitting}
                className="w-full text-xs uppercase tracking-widest text-bone/40 hover:text-amber transition disabled:opacity-30"
              >
                ← Back to cart
              </button>
            </footer>
          </div>
        ) : lineItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 rounded-full border-2 border-bone/10 flex items-center justify-center mb-5 text-bone/30">
              <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            </div>
            <div className="font-display font-bold text-xl mb-1">Your cart is empty</div>
            <p className="text-bone/50 text-sm mb-6">Start with the T-Rex 500ml bottle — ₹1,999.</p>
            <button onClick={() => { closeCart(); navigate('shop') }} className="btn-primary text-sm">Shop the stack</button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {lineItems.map((l, i) => (
                <div key={`${l.productId}-${l.variantId}-${i}`} className="flex gap-3 p-3 rounded-xl border border-bone/10 bg-ink/40">
                  {l.product.image ? (
                    <img src={l.product.image} alt={l.product.name} className="flex-shrink-0 w-16 h-16 rounded-lg object-cover bg-ink-800" loading="lazy" />
                  ) : (
                    <div className={`flex-shrink-0 w-16 h-16 rounded-lg bg-gradient-to-br ${l.product.accent} flex items-center justify-center font-display font-black text-ink/70 text-2xl`}>{l.product.name[0]}</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold leading-tight">{l.product.name}</div>
                      <button onClick={() => removeItem(i)} aria-label="Remove" className="text-bone/40 hover:text-rust transition shrink-0 p-2 -m-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M9 3h6"/></svg>
                      </button>
                    </div>
                    <div className="text-[11px] uppercase tracking-widest text-bone/40 mb-2">
                      {l.variant.label}{l.variant.sub ? ` · ${l.variant.sub}` : ''}
                    </div>
                    <div className="flex items-center justify-between">
                      <QtyStepper qty={l.qty} onChange={(q) => updateQty(i, q)} />
                      <div className="text-right">
                        <div className="font-display font-bold">₹{(l.variant.price * l.qty).toLocaleString('en-IN')}</div>
                        {l.variant.compareAt && (
                          <div className="text-[10px] text-bone/40 line-through">₹{(l.variant.compareAt * l.qty).toLocaleString('en-IN')}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <footer className="border-t border-bone/10 p-6 space-y-4">
              {saved > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-bone/55">You save</span>
                  <span className="font-semibold text-amber">₹{saved.toLocaleString('en-IN')}</span>
                </div>
              )}
              {stackDiscount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-bone/55">
                    Stack discount{stacksApplied.length === 1 ? ` · ${stacksApplied[0].name}` : ''}
                  </span>
                  <span className="font-semibold text-amber">−₹{stackDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-bone/55">Subtotal</span>
                <span className="font-display font-bold text-2xl">₹{payable.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-[11px] uppercase tracking-widest text-bone/40 flex items-center gap-2">
                <svg className="w-3 h-3 text-forest" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                Free delivery · Third-party tested
              </div>
              <button
                onClick={() => {
                  setStep('form')
                  track('InitiateCheckout', { value: payable, currency: 'INR', num_items: count })
                }}
                className="btn-primary w-full text-base"
              >
                Checkout — ₹{payable.toLocaleString('en-IN')}
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/></svg>
              </button>
              <button onClick={clearCart} className="w-full text-xs uppercase tracking-widest text-bone/40 hover:text-rust transition">
                Clear cart
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}

// Turn technical/server errors into copy a customer can act on.
function friendlyError(err) {
  const code = err?.payload?.error
  if (code === 'SHIPMENT_FAILED' || err?.status === 502) {
    return 'We couldn’t reach our courier just now. Please try again in a moment, or switch to “Pay online”.'
  }
  if (err?.status === 503 || code === 'SUPABASE_NOT_CONFIGURED') {
    return 'Our checkout is briefly unavailable. Please try again in a minute.'
  }
  if (err?.code === 'TIMEOUT' || err?.code === 'NETWORK') {
    return err.message
  }
  return err?.message || 'Something went wrong. Please try again.'
}

function Field({ label, type = 'text', inputMode, autoComplete, value, onChange, error }) {
  return (
    <div>
      <label className="text-[11px] uppercase tracking-widest text-bone/55 block mb-1">{label}</label>
      <input
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-ink border border-bone/15 rounded-lg px-3 py-2.5 text-sm focus:border-amber focus:outline-none"
      />
      {error && <div className="text-[11px] text-rust mt-1">{error}</div>}
    </div>
  )
}

function QtyStepper({ qty, onChange }) {
  return (
    <div className="inline-flex items-center border border-bone/15 rounded-full overflow-hidden text-sm">
      <button
        onClick={() => onChange(qty - 1)}
        disabled={qty <= 1}
        aria-label="Decrease quantity"
        className="w-9 h-9 flex items-center justify-center text-bone/60 hover:text-amber disabled:opacity-30 transition"
      >−</button>
      <span className="px-2 min-w-[1.5rem] text-center font-medium tabular-nums">{qty}</span>
      <button
        onClick={() => onChange(qty + 1)}
        aria-label="Increase quantity"
        className="w-7 h-7 flex items-center justify-center text-bone/60 hover:text-amber transition"
      >+</button>
    </div>
  )
}
