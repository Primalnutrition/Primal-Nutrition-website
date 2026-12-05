/**
 * checkout.js — Phase C live routes for storefront checkout flow.
 *
 * Pipeline:
 *   1. POST /serviceability       → ask Shiprocket if pincode is deliverable
 *   2. POST /create-order         → DB draft order + Razorpay order → frontend opens Razorpay Checkout
 *   3. POST /verify-payment       → verify signature → mark paid → create Shiprocket shipment
 */
import { Router } from 'express'
import { z } from 'zod'
import { config } from '../config.js'
import { logger } from '../utils/logger.js'
import { getAdminClient } from '../lib/supabase.js'
import {
  createRazorpayOrder,
  verifyPaymentSignature,
} from '../lib/razorpay.js'
import {
  checkServiceability,
  createShipment,
  assignAwb,
} from '../lib/shiprocket.js'
import { syncOrders, ithinkDate, isIthinkConfigured } from '../lib/ithink.js'
import {
  createDraftOrder,
  attachRazorpayOrder,
  markOrderPaid,
  applyShipmentDetails,
  getOrderForShipment,
  listOrdersAwaitingFulfillment,
  markIthinkSync,
} from '../services/orderService.js'
import { fireWelcomeEmail, fireOrderConfirmationEmail } from '../services/emailHooks.js'
import { sendPurchaseEvent } from '../lib/metaCapi.js'

// Pull the Meta browser-pixel cookies + request context for Conversions API
// match quality. fbp/fbc come from the client (forwarded in the request body);
// IP + user-agent come from the request itself (trust proxy is set, so req.ip
// is the real client IP behind Render's proxy).
function capiRequestContext(req, body) {
  return {
    eventSourceUrl: req.get('referer') || undefined,
    clientIpAddress: req.ip,
    clientUserAgent: req.get('user-agent') || undefined,
    fbp: body?.fbp || undefined,
    fbc: body?.fbc || undefined,
  }
}

function mapItemsForEmail(items) {
  return (items ?? []).map((it) => ({
    product_name: it.product_name_snapshot ?? it.product_name ?? '',
    variant_label: it.variant_label_snapshot ?? it.variant_label ?? '',
    qty: it.qty,
    unit_price: it.unit_price,
    line_total: it.line_total,
  }))
}

const router = Router()

// ─── Validation schemas ────────────────────────────────────────────────────

const CartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  qty: z.number().int().positive().max(99),
})

const AddressSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number'),
  line1: z.string().min(5).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  pincode: z.string().regex(/^\d{6}$/, 'Must be a 6-digit pincode'),
  country: z.string().default('India'),
})

const ServiceabilitySchema = z.object({
  pincode: z.string().regex(/^\d{6}$/, 'Must be a 6-digit pincode'),
  items: z.array(CartItemSchema).min(1),
})

// Marketing attribution — client-supplied, so we keep it permissive (any
// missing piece is fine) but bound string lengths to avoid abuse.
const TouchSchema = z
  .object({
    source: z.string().max(200).nullish(),
    medium: z.string().max(200).nullish(),
    campaign: z.string().max(200).nullish(),
    content: z.string().max(200).nullish(),
    term: z.string().max(200).nullish(),
    channel: z.string().max(50).nullish(),
    referrer: z.string().max(600).nullish(),
    landingPage: z.string().max(600).nullish(),
    gclid: z.string().max(255).nullish(),
    fbclid: z.string().max(255).nullish(),
    at: z.string().max(40).nullish(),
  })
  .partial()
  .passthrough()

const AttributionSchema = z
  .object({
    firstTouch: TouchSchema.nullish(),
    lastTouch: TouchSchema.nullish(),
    device: z.string().max(20).nullish(),
    daysToPurchase: z.number().int().nonnegative().max(100000).nullish(),
  })
  .partial()
  .passthrough()

const CreateOrderSchema = z.object({
  customer: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number'),
  }),
  address: AddressSchema,
  items: z.array(CartItemSchema).min(1).max(50),
  couponCode: z.string().max(30).optional(),
  attribution: AttributionSchema.optional(),
  // Meta browser cookies for Conversions API matching (optional).
  fbp: z.string().max(255).optional(),
  fbc: z.string().max(255).optional(),
})

const CreateCodOrderSchema = CreateOrderSchema

const VerifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  internalOrderId: z.string().uuid(),
  // Meta browser cookies for Conversions API matching (optional).
  fbp: z.string().max(255).optional(),
  fbc: z.string().max(255).optional(),
})

// ─── Routes ───────────────────────────────────────────────────────────────

/**
 * POST /api/checkout/serviceability
 */
router.post('/serviceability', async (req, res, next) => {
  const result = ServiceabilitySchema.safeParse(req.body)
  if (!result.success) {
    return res.status(422).json({ error: 'VALIDATION_ERROR', issues: result.error.issues })
  }

  if (!config.shiprocket.pickupPincode) {
    return res.status(503).json({
      error: 'SHIPROCKET_NOT_CONFIGURED',
      message: 'SHIPROCKET_PICKUP_PINCODE is not set. Configure your registered pickup location.',
    })
  }

  // 500g per unit assumption — refine later by joining real product weight
  const totalWeightKg = result.data.items.reduce((sum, i) => sum + i.qty * 0.5, 0)

  try {
    const raw = await checkServiceability({
      pickupPincode: config.shiprocket.pickupPincode,
      deliveryPincode: result.data.pincode,
      weight: totalWeightKg,
    })

    const couriers = raw?.data?.available_courier_companies ?? []
    if (couriers.length === 0) {
      return res.status(200).json({
        serviceable: false,
        message: 'No couriers available for this pincode',
      })
    }

    // Pick the cheapest
    const cheapest = couriers.reduce((min, c) => (c.rate < min.rate ? c : min), couriers[0])
    return res.json({
      serviceable: true,
      estimatedDeliveryDays: cheapest.estimated_delivery_days,
      shippingRate: cheapest.rate,
      courier: cheapest.courier_name,
      codAvailable: cheapest.cod === 1,
    })
  } catch (err) {
    logger.error({ err: err.message }, 'Shiprocket serviceability failed')
    return next(err)
  }
})

/**
 * POST /api/checkout/create-order
 *
 * Returns the data the frontend needs to open Razorpay Checkout:
 *   { internalOrderId, razorpayOrderId, amount, currency, keyId, customer }
 */
router.post('/create-order', async (req, res, next) => {
  const result = CreateOrderSchema.safeParse(req.body)
  if (!result.success) {
    return res.status(422).json({ error: 'VALIDATION_ERROR', issues: result.error.issues })
  }

  // Per-step timings — lets us tell a Render cold start / slow DB apart from a
  // slow Razorpay call when a customer reports checkout hanging.
  const t0 = Date.now()
  try {
    // 1. Build the draft order in our DB
    const draft = await createDraftOrder(result.data)
    const dbMs = Date.now() - t0

    // 2. Ask Razorpay for an order id
    const rzpOrder = await createRazorpayOrder({
      amount: draft.totalPaise,
      currency: 'INR',
      receipt: draft.orderNumber,
    })
    const rzpMs = Date.now() - t0 - dbMs

    // 3. Save the Razorpay order id on our row
    await attachRazorpayOrder(draft.internalOrderId, rzpOrder.id)

    logger.info(
      {
        internalOrderId: draft.internalOrderId,
        razorpayOrderId: rzpOrder.id,
        total: draft.totalRupees,
        discount: draft.discount,
        stacksApplied: draft.stacksApplied,
        timings: { dbMs, rzpMs, totalMs: Date.now() - t0 },
      },
      'Draft order + Razorpay order created'
    )

    res.status(201).json({
      internalOrderId: draft.internalOrderId,
      orderNumber: draft.orderNumber,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: config.razorpay.keyId,
      customer: {
        name: draft.customer.name,
        email: draft.customer.email,
        phone: draft.customer.phone,
      },
    })

    void fireWelcomeEmail({
      customerId: draft.customer.id,
      name: draft.customer.name,
      email: draft.customer.email,
    }).catch((err) => logger.warn({ err }, 'welcome email hook failed'))
    return
  } catch (err) {
    logger.error({ err: err.message, elapsedMs: Date.now() - t0 }, 'create-order failed')
    return next(err)
  }
})

/**
 * POST /api/checkout/client-log
 *
 * Fire-and-forget beacon from the storefront: Razorpay Checkout callbacks
 * (payment.failed, modal dismiss), create-order round-trip times, and frontend
 * timeouts. Without this, a customer-side "Please try again" leaves no server
 * trace to correlate against.
 */
const ClientLogSchema = z.object({
  event: z.string().min(1).max(64),
  data: z.record(z.any()).optional(),
})

// Abandoned-checkout capture — saved once the shipping form passes validation,
// so a reminder can be sent to people who start but don't finish. Never blocks
// the checkout: always answers 204.
const LeadSchema = z.object({
  fullName: z.string().max(100).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email().max(200).optional(),
  pincode: z.string().regex(/^\d{6}$/).optional(),
  items: z.array(CartItemSchema).min(1).max(20),
})

router.post('/lead', async (req, res) => {
  try {
    const result = LeadSchema.safeParse(req.body)
    if (!result.success) return res.status(204).end()
    const { fullName, phone, email, pincode, items } = result.data
    const supabase = getAdminClient()
    if (!supabase) return res.status(204).end()
    const { error } = await supabase.from('checkout_leads').upsert(
      {
        phone,
        email: email ?? null,
        full_name: fullName ?? null,
        pincode: pincode ?? null,
        items,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'phone' }
    )
    if (error) logger.warn({ err: error.message }, 'checkout lead save failed')
  } catch (err) {
    logger.warn({ err: err.message }, 'checkout lead save failed')
  }
  return res.status(204).end()
})

router.post('/client-log', (req, res) => {
  const result = ClientLogSchema.safeParse(req.body)
  if (!result.success) return res.status(204).end()   // never make the client care
  const { event, data } = result.data
  const raw = JSON.stringify(data ?? {})
  logger.info(
    { clientEvent: event, data: raw.length <= 2000 ? data ?? {} : { truncated: raw.slice(0, 2000) }, ua: req.get('user-agent') },
    'checkout client event'
  )
  return res.status(204).end()
})

/**
 * POST /api/checkout/verify-payment
 *
 * Browser calls this after Razorpay Checkout success.
 * 1. Verify the HMAC signature
 * 2. Mark the order paid
 * 3. Create the Shiprocket shipment (fire-and-forget — failures don't block the response)
 */
router.post('/verify-payment', async (req, res, next) => {
  const result = VerifyPaymentSchema.safeParse(req.body)
  if (!result.success) {
    return res.status(422).json({ error: 'VALIDATION_ERROR', issues: result.error.issues })
  }
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, internalOrderId } = result.data

  if (!verifyPaymentSignature({ orderId: razorpayOrderId, paymentId: razorpayPaymentId, signature: razorpaySignature })) {
    logger.warn({ razorpayOrderId, razorpayPaymentId }, 'Razorpay signature mismatch')
    return res.status(400).json({ error: 'INVALID_SIGNATURE', message: 'Payment signature verification failed' })
  }

  try {
    const { alreadyPaid, order } = await markOrderPaid({ internalOrderId, razorpayPaymentId })

    // Kick off shipment in the background — don't block the payment response.
    // Always attempt it (even if alreadyPaid): the call is idempotent, and the
    // Razorpay webhook may have marked the order paid first without shipping it.
    void createShipmentForOrder(internalOrderId).catch((err) =>
      logger.error({ err: err.message, internalOrderId }, 'Shipment/iThink sync failed (will retry via cron)')
    )

    res.json({
      success: true,
      alreadyPaid,
      order: {
        id: order.id,
        orderNumber: order.order_number,
        status: order.status,
        paidAt: order.paid_at,
      },
    })

    if (!alreadyPaid) {
      const capiCtx = capiRequestContext(req, result.data)
      void (async () => {
        try {
          const full = await getOrderForShipment(internalOrderId)
          if (full?.customer?.email) {
            await fireOrderConfirmationEmail({
              orderId: full.id,
              customerId: full.customer.id,
              name: full.customer.name,
              email: full.customer.email,
              orderNumber: full.order_number,
              totalInr: Number(full.total),
              items: mapItemsForEmail(full.order_items),
              placedAt: order.paid_at ?? new Date().toISOString(),
            })
          }
          // Server-side Purchase (Conversions API) — deduped with the browser
          // pixel via event_id. Recovers conversions blocked by ad blockers/ITP.
          if (full?.customer) {
            await sendPurchaseEvent({
              internalOrderId: full.id,
              orderNumber: full.order_number,
              value: Number(full.total),
              customer: full.customer,
              address: full.shipping_address,
              items: full.order_items,
              ...capiCtx,
            })
          }
        } catch (err) {
          logger.warn({ err, internalOrderId }, 'verify-payment post-confirmation hooks failed')
        }
      })()
    }
    return
  } catch (err) {
    logger.error({ err: err.message }, 'verify-payment failed')
    return next(err)
  }
})

/**
 * POST /api/checkout/create-cod-order
 *
 * Cash-on-Delivery flow — skips Razorpay entirely.
 * Creates a draft order in our DB (payment_method='cod', status stays 'pending'
 * until shipped), then immediately pushes it to Shiprocket as a COD shipment.
 *
 * Returns the order confirmation directly — no payment modal to open.
 */
router.post('/create-cod-order', async (req, res, next) => {
  const result = CreateCodOrderSchema.safeParse(req.body)
  if (!result.success) {
    return res.status(422).json({ error: 'VALIDATION_ERROR', issues: result.error.issues })
  }

  try {
    const draft = await createDraftOrder({ ...result.data, paymentMethod: 'cod' })

    logger.info(
      { internalOrderId: draft.internalOrderId, total: draft.totalRupees },
      'COD order created — sending to shipping panel'
    )

    // Fire shipment creation now (no payment step). Surface failures so the
    // user sees "Shiprocket couldn't accept this order" rather than a silent
    // pending state.
    try {
      if (config.shippingProvider === 'ithink') {
        // Never block the customer on the shipping panel: sync in the background,
        // the reconcile cron retries anything that fails.
        void syncOrderToIthink(draft.internalOrderId).catch((err) =>
          logger.error({ err: err.message, internalOrderId: draft.internalOrderId }, 'iThink sync failed (will retry via cron)')
        )
      } else {
        await createShipmentForOrder(draft.internalOrderId, { paymentMethod: 'COD', deferAwb: true })
      }
    } catch (shipErr) {
      logger.error({ err: shipErr.message, internalOrderId: draft.internalOrderId }, 'COD shipment creation failed')
      return res.status(502).json({
        error: 'SHIPMENT_FAILED',
        message: shipErr.message,
        internalOrderId: draft.internalOrderId,
        orderNumber: draft.orderNumber,
      })
    }

    res.status(201).json({
      internalOrderId: draft.internalOrderId,
      orderNumber: draft.orderNumber,
      total: draft.totalRupees,
      paymentMethod: 'cod',
    })

    const capiCtx = capiRequestContext(req, result.data)
    void Promise.all([
      fireWelcomeEmail({
        customerId: draft.customer.id,
        name: draft.customer.name,
        email: draft.customer.email,
      }),
      fireOrderConfirmationEmail({
        orderId: draft.internalOrderId,
        customerId: draft.customer.id,
        name: draft.customer.name,
        email: draft.customer.email,
        orderNumber: draft.orderNumber,
        totalInr: draft.totalRupees,
        items: mapItemsForEmail(draft.items),
        placedAt: new Date().toISOString(),
      }),
      // Server-side Purchase (Conversions API) — deduped with the browser pixel
      // via event_id. COD confirms at creation, so fire it here.
      sendPurchaseEvent({
        internalOrderId: draft.internalOrderId,
        orderNumber: draft.orderNumber,
        value: draft.totalRupees,
        customer: draft.customer,
        address: result.data.address,
        items: draft.items,
        ...capiCtx,
      }),
    ]).catch((err) => logger.warn({ err, internalOrderId: draft.internalOrderId }, 'COD post-response hooks failed'))
    return
  } catch (err) {
    logger.error({ err: err.message }, 'create-cod-order failed')
    return next(err)
  }
})

// ─── Helpers ──────────────────────────────────────────────────────────────

/**
 * Build the Shiprocket payload from an order and create the shipment.
 * Then assigns an AWB + courier so the order actually ships — without this
 * step the order sits as "NEW" in Shiprocket and never moves.
 *
 * When `deferAwb` is true, the (slow) courier-booking step runs in the
 * background and the function resolves as soon as the shipment is created — so
 * the customer isn't left waiting on "Processing…" through two Shiprocket calls.
 *
 * @param {string} internalOrderId
 * @param {{ paymentMethod?: 'Prepaid' | 'COD', deferAwb?: boolean }} opts
 */
/**
 * Send a confirmed order to the shipping panel.
 *
 * SHIPPING_PROVIDER=ithink  → copied into iThink via Sync Order (no courier booked;
 *                             the team books it manually in the panel).
 * SHIPPING_PROVIDER=shiprocket → legacy: Shiprocket order + automatic AWB.
 */
export async function createShipmentForOrder(internalOrderId, opts = {}) {
  if (config.shippingProvider === 'ithink') return syncOrderToIthink(internalOrderId)
  return createShiprocketShipment(internalOrderId, opts)
}

/** Build iThink's shipment object from our order row. */
export function buildIthinkShipment(order) {
  const addr = order.shipping_address
  const customer = order.customer ?? {}
  const isCOD = String(order.payment_method ?? '').toLowerCase() === 'cod'
  const total = Number(order.total)
  const items = order.order_items ?? []
  const units = items.reduce((sum, i) => sum + Number(i.qty || 0), 0) || 1
  const phone = String(customer.phone ?? '').replace(/\D/g, '').slice(-10)

  const person = {
    name: customer.name ?? 'Customer',
    add: addr.line1 ?? '',
    add2: addr.line2 ?? '',
    pin: String(addr.pincode ?? ''),
    city: addr.city ?? '',
    state: addr.state ?? '',
    country: addr.country || 'India',
    phone,
    email: customer.email ?? '',
  }

  return {
    order: order.order_number,
    sub_order: '',
    order_date: ithinkDate(order.placed_at ?? new Date()),
    total_amount: String(total),
    name: person.name,
    company_name: '',
    add: person.add,
    add2: person.add2,
    add3: '',
    pin: person.pin,
    city: person.city,
    state: person.state,
    country: person.country,
    phone: person.phone,
    alt_phone: '',
    email: person.email,
    is_billing_same_as_shipping: 'yes',
    billing_name: person.name,
    billing_company_name: '',
    billing_add: person.add,
    billing_add2: person.add2,
    billing_add3: '',
    billing_pin: person.pin,
    billing_city: person.city,
    billing_state: person.state,
    billing_country: person.country,
    billing_phone: person.phone,
    billing_alt_phone: '',
    billing_email: person.email,
    products: items.map((i) => ({
      product_name: [i.product_name_snapshot, i.variant_label_snapshot].filter(Boolean).join(' - '),
      product_sku: String(i.variant?.id ?? 'PRIMAL-SKU'),
      product_quantity: String(i.qty),
      product_price: String(Number(i.unit_price)),
      product_tax_rate: '0',
      product_hsn_code: config.ithink.hsnCode,
      product_discount: '0',
    })),
    shipment_length: '15',
    shipment_width: '10',
    shipment_height: '10',
    weight: String(Math.max(0.5, units * 0.5)),
    shipping_charges: String(Number(order.shipping_fee ?? 0)),
    giftwrap_charges: '0',
    transaction_charges: '0',
    total_discount: String(Number(order.discount ?? 0)),
    first_attemp_discount: '0',
    cod_charges: '0',
    advance_amount: '0',
    cod_amount: isCOD ? String(total) : '0',
    payment_mode: isCOD ? 'COD' : 'Prepaid',
    reseller_name: '',
    eway_bill_number: '',
    gst_number: '',
  }
}

/**
 * Copy an order into iThink (Store Order, no AWB). Idempotent via
 * orders.ithink_synced_at. Records failures on the order and rethrows so
 * callers/cron can log them; the customer's checkout never depends on this.
 */
export async function syncOrderToIthink(internalOrderId, { force = false } = {}) {
  if (!isIthinkConfigured()) {
    logger.warn('iThink not configured — skipping order sync')
    return { skipped: true }
  }
  const order = await getOrderForShipment(internalOrderId)
  if (!order?.shipping_address) throw new Error(`Order ${internalOrderId} has no shipping address`)
  if (order.ithink_synced_at && !force) {
    logger.info({ internalOrderId }, 'Order already synced to iThink — skipping')
    return { skipped: true, alreadySynced: true }
  }
  try {
    await syncOrders([buildIthinkShipment(order)])
    await markIthinkSync(internalOrderId, { ok: true })
    logger.info({ internalOrderId, orderNumber: order.order_number }, 'Order synced to iThink')
    return { synced: true }
  } catch (err) {
    await markIthinkSync(internalOrderId, { ok: false, error: err.message }).catch(() => {})
    throw err
  }
}

/** Legacy Shiprocket path (order + automatic AWB). */
async function createShiprocketShipment(internalOrderId, { paymentMethod = 'Prepaid', deferAwb = false } = {}) {
  if (!config.shiprocket.email || !config.shiprocket.password) {
    logger.warn('Shiprocket not configured — skipping shipment creation')
    return
  }

  const order = await getOrderForShipment(internalOrderId)
  if (!order?.shipping_address) {
    throw new Error(`Order ${internalOrderId} has no shipping address`)
  }

  // Idempotency guard: both verify-payment (browser) and the Razorpay webhook
  // can call this for the same order. Whichever runs first creates the
  // shipment; later calls see the existing shiprocket_order_id and no-op,
  // preventing duplicate shipments in the Shiprocket dashboard.
  if (order.shiprocket_order_id) {
    logger.info(
      { internalOrderId, shiprocketOrderId: order.shiprocket_order_id },
      'Shipment already exists for this order — skipping duplicate creation'
    )
    return
  }

  const addr = order.shipping_address
  const customer = order.customer
  const [firstName, ...rest] = (customer.name ?? 'Customer').split(' ')
  const isCOD = paymentMethod === 'COD'

  const payload = {
    order_id: order.order_number,
    order_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
    pickup_location: config.shiprocket.pickupLocation,
    billing_customer_name: firstName,
    billing_last_name: rest.join(' ') || '.',
    billing_address: addr.line1,
    billing_address_2: addr.line2 ?? '',
    billing_city: addr.city,
    billing_pincode: addr.pincode,
    billing_state: addr.state,
    billing_country: addr.country,
    billing_email: customer.email,
    billing_phone: customer.phone,
    shipping_is_billing: true,
    order_items: order.order_items.map((i) => ({
      name: i.product_name_snapshot,
      sku: i.variant?.id ?? 'PRIMAL-SKU',
      units: i.qty,
      selling_price: Number(i.unit_price),
    })),
    payment_method: paymentMethod,
    // Declared order value Shiprocket shows in its dashboard/labels — must be
    // the actual amount charged (order.total), not the pre-discount subtotal.
    // order.total already folds in the prepaid discount / COD fee and stack
    // discounts (see createDraftOrder), same as cod_collectable_amount below.
    sub_total: Number(order.total),
    length: 15,
    breadth: 10,
    height: 10,
    weight: Math.max(0.5, order.order_items.reduce((sum, i) => sum + i.qty * 0.5, 0)),
  }

  if (isCOD) {
    payload.cod_collectable_amount = Number(order.total)
  }

  const result = await createShipment(payload)
  const shiprocketOrderId = String(result.order_id ?? result.shiprocket_order_id ?? '')
  const shipmentId = result.shipment_id ?? result.shipment?.shipment_id

  // Shiprocket can return HTTP 200 with an error body (e.g. "Wrong Pickup
  // location passed") and NO order id — meaning nothing was actually created.
  // Treat a missing order id as a hard failure so it surfaces (COD → 502 with
  // the real reason, online → logged + retried by the cron) instead of being
  // logged as a phantom success.
  if (!shiprocketOrderId) {
    logger.error(
      { internalOrderId, shiprocketResponse: result },
      'Shiprocket returned no order id — shipment was NOT created'
    )
    throw new Error(
      `Shiprocket did not create the order: ${result.message ?? result.error ?? JSON.stringify(result).slice(0, 300)}`
    )
  }

  await applyShipmentDetails(internalOrderId, {
    shiprocketOrderId,
    awbCode: result.awb_code ?? null,
    courierName: result.courier_name ?? null,
  })

  logger.info({ internalOrderId, shiprocketOrderId, shipmentId }, 'Shipment created in Shiprocket')

  // Assign AWB so the order actually books a courier and ships.
  // Without this, the order sits in "NEW" in the Shiprocket dashboard
  // and looks like a test / unplaced order.
  if (!shipmentId) {
    logger.warn({ internalOrderId, shiprocketOrderId }, 'No shipment_id from Shiprocket — cannot assign AWB')
    return
  }

  // Assign AWB so the order actually books a courier and ships. Without this,
  // the order sits in "NEW" in the Shiprocket dashboard and never moves.
  const bookCourier = async () => {
    const awbResult = await assignAwb({ shipmentId })
    const awbData = awbResult?.response?.data ?? awbResult?.data ?? awbResult
    await applyShipmentDetails(internalOrderId, {
      awbCode: awbData?.awb_code ?? null,
      courierName: awbData?.courier_name ?? null,
      status: 'shipped',
      shippedAt: new Date().toISOString(),
    })
    logger.info({ internalOrderId, awbCode: awbData?.awb_code, courier: awbData?.courier_name }, 'AWB assigned — order is now placed for shipping')
  }

  if (deferAwb) {
    // Don't make the customer wait on courier booking — do it in the background.
    // NOTE: there is no shipment-retry cron, so a failure here leaves the order
    // created in Shiprocket but un-booked ("NEW") and needs manual assignment.
    void bookCourier().catch((awbErr) =>
      logger.error({ err: awbErr.message, internalOrderId, shipmentId }, 'Deferred AWB assignment failed — order is in Shiprocket but not yet booked')
    )
    return
  }

  try {
    await bookCourier()
  } catch (awbErr) {
    logger.error({ err: awbErr.message, internalOrderId, shipmentId }, 'AWB assignment failed — order is in Shiprocket but not yet booked')
    throw awbErr
  }
}

/**
 * Recover orders that should have shipped but have no AWB — e.g. a background
 * shipment-creation failure (online) or a deferred AWB that never completed.
 * Safe to run repeatedly: orders that already have a Shiprocket order are NOT
 * re-created (avoids duplicate shipments) — they're flagged for manual booking.
 *
 * Intended to be hit on a schedule via POST /cron/reconcile-shipments.
 */
export async function reconcilePendingShipments() {
  const orders = await listOrdersAwaitingFulfillment()
  const summary = { checked: orders.length, reconciled: 0, needsManualAwb: 0, failed: 0, details: [] }

  for (const o of orders) {
    try {
      if (config.shippingProvider === 'ithink') {
        // Orders already handled in Shiprocket before the switch are left alone.
        if (o.ithink_synced_at || o.shiprocket_order_id) continue
        await syncOrderToIthink(o.id)
        summary.reconciled++
        summary.details.push({ orderNumber: o.order_number, action: 'synced_to_ithink' })
      } else if (!o.shiprocket_order_id) {
        // No shipment at all — safe to create it (this also assigns the AWB).
        await createShipmentForOrder(o.id, { paymentMethod: o.payment_method === 'cod' ? 'COD' : 'Prepaid' })
        summary.reconciled++
        summary.details.push({ orderNumber: o.order_number, action: 'shipment_created' })
      } else {
        // Shipment exists but no courier booked. We don't persist the
        // Shiprocket shipment_id, so re-booking must be done manually.
        summary.needsManualAwb++
        summary.details.push({ orderNumber: o.order_number, action: 'needs_manual_awb', shiprocketOrderId: o.shiprocket_order_id })
      }
    } catch (err) {
      summary.failed++
      summary.details.push({ orderNumber: o.order_number, action: 'failed', error: err.message })
      logger.error({ err: err.message, orderId: o.id }, 'Shipment reconciliation failed for order')
    }
  }

  logger.info(
    { checked: summary.checked, reconciled: summary.reconciled, needsManualAwb: summary.needsManualAwb, failed: summary.failed },
    'Shipment reconciliation run complete'
  )
  return summary
}

export default router
