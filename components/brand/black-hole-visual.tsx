"use client"

import { preload } from "react-dom"

const idle = "/brand/black-hole-idle.webp"
const active = "/brand/black-hole-active.webp"

export function BlackHoleVisual({ launching }: { launching: boolean }) {
  preload(idle, { as: "image", type: "image/webp", fetchPriority: "high" })
  preload(active, { as: "image", type: "image/webp" })

  return (
    <div className="black-hole" data-launching={launching} aria-hidden="true"
      onPointerMove={(event) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const rect = event.currentTarget.getBoundingClientRect()
        const offset = (event.clientX - rect.left) / rect.width - 0.5
        event.currentTarget.style.setProperty("--drift", `${offset * 6}px`)
      }}
      onPointerLeave={(event) => event.currentTarget.style.removeProperty("--drift")}>
      <div className="film-plane">
        <div className="film-cold" />
        <div className="film-warm" />
        <div className="film-glint" />
      </div>
    </div>
  )
}
