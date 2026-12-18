import { useEffect } from 'react'
import { isPhoneLayout } from '@/lib/sections'

// ── Fit a column to the box that holds it ─────────────────────
// Every home page section is exactly one screen tall, and screens differ
// (browser zoom, Windows display scaling, bookmark bars, short phones).
// When the column (fitRef) is taller than its box (boxRef), this shrinks the
// column as a whole with CSS zoom until it fits, so nothing is cut off at the
// top or bottom. On a roomy screen it does nothing.
//
// Phones (below 768 px) are left alone: there the page scrolls natively and
// each section grows to fit its content (lib/sections.js), so nothing needs
// shrinking.

// The column never shrinks below this, however small the screen
const MIN_ZOOM = 0.6

export function useFitToBox(boxRef, fitRef) {
  useEffect(() => {
    const box = boxRef.current
    const fit = fitRef.current
    if (!box || !fit) return

    let frame = 0
    function fitToBox() {
      let zoom = 1
      fit.style.zoom = ''
      if (isPhoneLayout()) return
      // Shrinking also makes lines wrap less, so a few passes settle it
      for (let pass = 0; pass < 4; pass++) {
        const room = box.clientHeight
        const need = fit.getBoundingClientRect().height
        if (need <= room + 1) break
        zoom = Math.max(MIN_ZOOM, zoom * room / need)
        fit.style.zoom = String(zoom)
      }
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fitToBox)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(box)
    // Web fonts change the text height once they load
    document.fonts?.ready.then(schedule)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [boxRef, fitRef])
}
