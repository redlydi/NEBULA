"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { haptic, openHttps } from "@/lib/telegram"

// This interval controls the film dissolve only. Happ owns the tunnel.
export function useHappLaunch() {
  const [opening, setOpening] = useState(false)
  const timer = useRef<number | null>(null)
  const reset = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    setOpening(false)
  }, [])

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) reset() }
    document.addEventListener("visibilitychange", onVisibility)
    window.addEventListener("pagehide", reset)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("pagehide", reset)
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [reset])

  function launch(url: string) {
    if (timer.current !== null || !url.startsWith("https://")) return
    setOpening(true)
    haptic("light")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    timer.current = window.setTimeout(() => {
      timer.current = window.setTimeout(reset, 850)
      openHttps(url, true)
    }, reduced ? 0 : 1500)
  }

  return { opening, launch, reset }
}
