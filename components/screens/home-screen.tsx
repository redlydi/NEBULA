"use client"

import { IconChevronRight } from "@/components/icons"
import type { Copy } from "@/lib/i18n"
import type { ConnectionState, Locale } from "@/lib/types"

export function HomeScreen({
  t,
  state,
  locale,
  canOpen,
  title,
  note,
  action,
  planLabel,
  expiresLabel,
  devicesLabel,
  trafficLabel,
  happLabel,
  channelLabel,
  copied,
  canCopy,
  onOrb,
  onChoosePlan,
  onCopy,
}: {
  t: Copy
  locale: Locale
  state: ConnectionState
  canOpen: boolean
  title: string
  note: string
  action: string
  planLabel: string
  expiresLabel: string
  devicesLabel: string
  trafficLabel: string
  happLabel: string
  channelLabel: string
  copied: boolean
  canCopy: boolean
  onOrb: () => void
  onChoosePlan: () => void
  onCopy: () => void
}) {
  return (
    <section className="home" data-connection={state}>
      <div className="observatory" onPointerMove={(event) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const rect = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty("--drift", `${((event.clientX - rect.left) / rect.width - .5) * 8}px`)
      }} onPointerLeave={(event) => event.currentTarget.style.removeProperty("--drift")}>
        <div className="lens-field" aria-hidden="true"><div className="disk" /></div>
        <div className="home-status" role="status">
          <p className="label"><span className="status-light" />{t.home.eyebrow}</p>
          <h1 key={title} className="display">{title}</h1>
          <p className="caption home-note">{note}</p>
        </div>
      </div>
      <dl className="readouts">
        <div><dt>{t.home.expires}</dt><dd>{expiresLabel}</dd></div>
        <div><dt>{t.home.traffic}</dt><dd>{trafficLabel}</dd></div>
      </dl>
      <div className="launch">
        <button type="button" className="happ-cta" disabled={state === "connecting" || state === "reconnecting" || (action === t.home.actionOpen && !canOpen)} aria-busy={state === "connecting" || state === "reconnecting"} onClick={onOrb}>
          {state === "connecting" ? title : action} <span aria-hidden="true">{state === "connecting" || state === "reconnecting" ? "…" : "↗"}</span>
        </button>
        <p className="caption">{locale === "ru" ? "VPN подключается в приложении Happ." : "Connect your VPN in the Happ app."}</p>
      </div>
      <div className="spec">
        <button
          type="button"
          className="spec-row"
          aria-label={t.home.choosePlan}
          onClick={onChoosePlan}
        >
          <span>{t.home.tariff}</span>
          <span className="spec-value spec-value-action">
            {planLabel}
            <IconChevronRight />
          </span>
        </button>

        <div className="spec-row">
          <span>{t.home.devices}</span>
          <span className="spec-value num">{devicesLabel}</span>
        </div>

        <div className="spec-row">
          <span>{t.home.happ}</span>
          <span className="spec-value spec-stack">
            <span>{happLabel}</span>
            {canCopy ? (
              <button type="button" className="row-action" onClick={onCopy}>
                {copied ? t.home.copied : t.home.copyLink}
              </button>
            ) : null}
          </span>
        </div>
        <div className="spec-row">
          <span>{t.home.channel}</span>
          <span className="spec-value">{channelLabel}</span>
        </div>
      </div>
    </section>
  )
}
