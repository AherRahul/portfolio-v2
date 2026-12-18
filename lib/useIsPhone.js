'use client'

import { useSyncExternalStore } from 'react'
import { PHONE_QUERY } from '@/lib/sections'

// ── Is this the phone layout (below 768 px)? ──────────────────
// For sections whose markup differs on phones, not just their CSS.
// The page is prerendered at build time, where the screen is unknown, so
// the static HTML has the wider layout and the browser switches after
// hydration (no mismatch between the two). It also follows the window
// being resized across 768 px.
function subscribe(onChange) {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function useIsPhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  )
}
