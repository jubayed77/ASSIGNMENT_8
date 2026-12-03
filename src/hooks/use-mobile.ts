import * as React from "react"
import type { UseIsMobile } from "@/types"

const MOBILE_BREAKPOINT = 768

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

// Subscribe to viewport changes; returns an unsubscribe function.
function subscribeToMatchMedia(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

// Current client snapshot: are we on a mobile-width viewport?
function getMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

// Server snapshot: assume not mobile so SSR markup is stable.
function getServerMobileSnapshot() {
  return false
}

/** Returns true when the viewport is narrower than `MOBILE_BREAKPOINT`. */
export const useIsMobile: UseIsMobile = () => {
  return React.useSyncExternalStore(
    subscribeToMatchMedia,
    getMobileSnapshot,
    getServerMobileSnapshot
  )
}
