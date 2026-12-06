"use client"

import { BlackHoleVisual } from "@/components/brand/black-hole-visual"
import { IconChevronRight } from "@/components/icons"
import type { Copy } from "@/lib/i18n"
import type { Locale } from "@/lib/types"

export type HomeState = "none" | "ready" | "opening" | "loading" | "error"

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
  daysLeft,
  trafficRatio,
  devicesLabel,
  trafficLabel,
  happLabel,
  copied,
  canCopy,
  onOrb,
  onChoosePlan,
  onCopy,
}: {
  t: Copy
  locale: Locale
  state: HomeState
  canOpen: boolean
  title: string
  note: string
  action: string
  planLabel: string
  expiresLabel: string
  daysLeft: number | null
  trafficRatio: number | null
  devicesLabel: string
  trafficLabel: string
  happLabel: string
  copied: boolean
  canCopy: boolean
  onOrb: () => void
  onChoosePlan: () => void
  onCopy: () => void
}) {
  return (
    <section className="home" data-access={state}>
      <div className="observatory">
        <BlackHoleVisual launching={state === "opening"} />
        <div className="home-status" role="status">
          <p className="label"><span className="status-light" />{t.home.eyebrow}</p>
          <h1 key={title} className="display">{title}</h1>
          <p className="caption home-note">{note}</p>
        </div>
      </div>
      <dl className="readouts">
        <div><dt>{t.home.expires}</dt><dd>{expiresLabel}</dd>
          {daysLeft !== null && <small className="term-note">{locale === "ru" ? "Осталось" : "Remaining"}: {daysLeft} {locale === "ru" ? "дн." : "d"}</small>}
        </div>
        <div><dt>{t.home.traffic}</dt><dd>{trafficLabel}</dd>
          {trafficRatio !== null && <progress className="usage-meter" aria-label={t.home.traffic} max={1} value={trafficRatio} />}
        </div>
      </dl>
      <div className="launch">
        <button type="button" className="happ-cta glass-action" disabled={state === "opening" || state === "loading" || (action === t.home.actionOpen && !canOpen)} aria-busy={state === "opening" || state === "loading"} onClick={onOrb}>
          {state === "opening" ? title : action} <span aria-hidden="true">{state === "opening" || state === "loading" ? "…" : "↗"}</span>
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

        {(canCopy || happLabel !== "—") && <div className="spec-row">
          <span>{t.home.happ}</span>
          <span className="spec-value spec-stack">
            <span>{happLabel}</span>
            {canCopy ? (
              <button type="button" className="row-action" onClick={onCopy}>
                {copied ? t.home.copied : t.home.copyLink}
              </button>
            ) : null}
          </span>
        </div>}
      </div>
    </section>
  )
}
