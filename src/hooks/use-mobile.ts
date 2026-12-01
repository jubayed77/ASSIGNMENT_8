import * as React from "react"
import type { UseIsMobile } from "@/types"

const MOBILE_BREAKPOINT = 768

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribeToMatchMedia(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

function getMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getServerMobileSnapshot() {
  return false
}

export const useIsMobile: UseIsMobile = () => {
  return React.useSyncExternalStore(
    subscribeToMatchMedia,
    getMobileSnapshot,
    getServerMobileSnapshot
  )
}
