"use client"

import { NavIcon } from "./nav-icon"
import type { Copy } from "@/lib/i18n"
import type { TabId } from "@/lib/types"

export function TabBar({
  tab,
  hidden,
  labels,
  onChange,
}: {
  tab: TabId
  hidden: boolean
  labels: Copy["nav"]
  onChange: (tab: TabId) => void
}) {
  const items: TabId[] = ["home", "pricing", "friends", "settings"]

  return (
    <nav className="tabbar" aria-label={labels.label} data-hidden={hidden || undefined}>
      <span className="nav-lens" aria-hidden="true" style={{ transform: `translateX(${items.indexOf(tab) * 100}%)` }} />
      {items.map((id) => {
        const active = tab === id
        return (
          <button
            key={id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(id)}
          >
            <NavIcon id={id} />
            <span>{labels[id]}</span>
          </button>
        )
      })}
    </nav>
  )
}
