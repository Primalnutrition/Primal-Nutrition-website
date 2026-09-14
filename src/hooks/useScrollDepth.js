import { useEffect, useRef } from 'react'
import { trackCustom } from '../lib/metaPixel.js'

/**
 * Scroll-depth tracking — fills the missing funnel stage between
 * "landing page view" and "add to cart".
 *
 * The Meta funnel for 7–13 Sep showed 547 landing page views producing only
 * 72 add-to-carts: 87% of paid traffic leaves the product page. Nothing on the
 * site recorded how far those visitors got, so there was no way to tell a
 * visitor who bounced at the top from one who read to the bottom and still
 * did not buy. Those are opposite problems with opposite fixes.
 *
 * Fires Scroll25 / Scroll50 / Scroll75 as Meta custom events, once each per
 * page view. Create a custom conversion on Scroll50 in Events Manager to get
 * the stage per ad. Three thresholds rather than one because a single number
 * cannot separate "never scrolled" from "read it all".
 *
 * Depth uses the GA4 definition — how much of the page has entered the
 * viewport, (scrollY + innerHeight) / scrollHeight — so a page shorter than
 * the screen correctly counts as fully seen.
 *
 * @param key    Resets tracking when it changes (a route or product id).
 *               Pass a falsy value to disable.
 * @param params Extra properties sent with each event (content_ids, etc.).
 */
const THRESHOLDS = [25, 50, 75]
const SETTLE_MS = 1200

export default function useScrollDepth(key, params = {}) {
  // Held in a ref so changing params never re-subscribes the scroll listener.
  const paramsRef = useRef(params)
  paramsRef.current = params

  useEffect(() => {
    if (typeof window === 'undefined' || !key) return

    const fired = new Set()
    let raf = null

    function detach() {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf !== null) cancelAnimationFrame(raf)
      raf = null
    }

    function measure() {
      raf = null
      // scrollHeight grows as lazy images load, so it is read every time.
      const pageHeight = document.documentElement.scrollHeight
      if (!pageHeight) return
      const seen = window.scrollY + window.innerHeight
      const pct = Math.min(100, (seen / pageHeight) * 100)

      for (const t of THRESHOLDS) {
        if (pct >= t && !fired.has(t)) {
          fired.add(t)
          trackCustom(`Scroll${t}`, { ...paramsRef.current, scroll_depth: t })
        }
      }
      if (fired.size === THRESHOLDS.length) detach()
    }

    function onScroll() {
      if (raf === null) raf = requestAnimationFrame(measure)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    // One delayed measurement after layout settles, so a visitor who never
    // scrolls on a short page is still counted.
    const settle = setTimeout(measure, SETTLE_MS)

    return () => {
      clearTimeout(settle)
      detach()
    }
  }, [key])
}
