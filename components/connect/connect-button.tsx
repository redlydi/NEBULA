"use client"

import { Mark } from "@/components/brand/mark"
import type { ConnectionState } from "@/lib/types"

export function ConnectButton({
  state,
  label,
  onClick,
}: {
  state: ConnectionState
  label: string
  onClick: () => void
}) {
  const busy = state === "connecting" || state === "reconnecting"

  return (
    <button
      type="button"
      className="connect"
      data-state={state}
      aria-pressed={state === "connected"}
      aria-busy={busy}
      onClick={onClick}
    >
      <Mark variant="signal" size={120} spin={busy} />
      <span className="sr-only">{label}</span>
    </button>
  )
}
