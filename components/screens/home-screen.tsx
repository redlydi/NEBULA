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
      <div className="home-status" role="status" aria-live="polite">
        <p className="label">{t.home.eyebrow}</p>
        <h1 className="display" data-tone={state === "error" ? "danger" : "default"}>
          {title}
        </h1>
        <p className="caption home-note">{note}</p>
      </div>

      <div className="horizon-card">
        <div className="horizon" aria-hidden="true"><i /></div>
        <button type="button" className="happ-cta" disabled={!canOpen} onClick={onOrb}>
          {t.home.actionOpen} <span aria-hidden="true">↗</span>
        </button>
        <p className="caption">{locale === "ru" ? "VPN подключается в приложении Happ." : "Connect your VPN in the Happ app."}</p>
        {!canOpen && state !== "connecting" && state !== "reconnecting" && action !== t.home.actionOpen && (
          <button type="button" className="fallback-action" onClick={onOrb}>{action}</button>
        )}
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
          <span>{t.home.expires}</span>
          <span className="spec-value">{expiresLabel}</span>
        </div>
        <div className="spec-row">
          <span>{t.home.devices}</span>
          <span className="spec-value num">{devicesLabel}</span>
        </div>
        <div className="spec-row">
          <span>{t.home.traffic}</span>
          <span className="spec-value num">{trafficLabel}</span>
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
