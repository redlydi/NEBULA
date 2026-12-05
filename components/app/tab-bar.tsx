"use client"

import { Mark } from "@/components/brand/mark"
import { IconFriends, IconPlans, IconSettings } from "@/components/icons"
import type { Copy } from "@/lib/i18n"
import type { TabId } from "@/lib/types"

const ICONS = {
  home: MarkIcon,
  pricing: IconPlans,
  friends: IconFriends,
  settings: IconSettings,
} as const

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
      {items.map((id) => {
        const Icon = ICONS[id]
        const active = tab === id
        return (
          <button
            key={id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(id)}
          >
            <Icon />
            <span>{labels[id]}</span>
          </button>
        )
      })}
    </nav>
  )
}

function MarkIcon() {
  return <Mark size={22} variant="mono" />
}
