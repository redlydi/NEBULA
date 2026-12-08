"use client"

import { useState, type FormEvent } from "react"
import { PaymentMethods } from "./payment-methods"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { applyPromo } from "@/lib/billing"
import { PLANS, getPlan, monthlyEquivalent } from "@/lib/catalog"
import { formatRub } from "@/lib/format"
import type { Copy } from "@/lib/i18n"
import type { Locale, Period, PlanId } from "@/lib/types"
import { haptic } from "@/lib/telegram"

const PERIODS: Period[] = ["month", "quarter", "year"]

export function PricingScreen({ t, locale }: { t: Copy; locale: Locale }) {
  const [period, setPeriod] = useState<Period>("month")
  const [planId, setPlanId] = useState<PlanId>("pair")
  const [promo, setPromo] = useState("")
  const [promoState, setPromoState] = useState<"idle" | "loading" | "message">("idle")
  const [promoMessage, setPromoMessage] = useState("")
  const [showNotice, setShowNotice] = useState(false)

  const plan = getPlan(planId)
  const total = plan.prices[period]
  const perMonth = monthlyEquivalent(plan, period)
  const periodNote =
    period === "month"
      ? t.pricing.forPeriod.month
      : `${t.pricing.forPeriod[period]} · ${formatRub(perMonth, locale)} ${t.pricing.perMonth}`

  async function onApply(event: FormEvent) {
    event.preventDefault()
    setPromoState("loading")
    setPromoMessage("")
    setShowNotice(false)
    try {
      const result = await applyPromo(promo)
      if (result.ok) {
        const detail = [
          result.percent ? `−${result.percent}%` : "",
          result.extraDays ? `+${result.extraDays}` : "",
        ]
          .filter(Boolean)
          .join(" ")
        setPromoMessage(`${t.pricing.promoApplied}${detail ? ` ${detail}` : ""}`)
        setPromoState("message")
        haptic("success")
        return
      }
      const message =
        result.reason === "empty"
          ? t.pricing.promoEmpty
          : result.reason === "format"
            ? t.pricing.promoFormat
            : t.pricing.promoUnknown
      setPromoMessage(message)
      setPromoState("message")
      haptic("error")
    } catch {
      setPromoMessage(locale === "ru" ? "Не удалось проверить код. Попробуйте ещё раз." : "Could not check the code. Try again.")
      setPromoState("message")
    }
  }

  return (
    <section className="pricing">
      <header className="pricing-head">
        <h1 className="h1">{t.pricing.title}</h1>
        <div
          className="period-tabs"
          role="radiogroup"
          aria-label={t.pricing.periodLabel}
        >
          <span className="period-lens" aria-hidden="true" style={{ transform: `translateX(${PERIODS.indexOf(period) * 100}%)` }} />
          {PERIODS.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={period === item}
              onClick={() => {
                setPeriod(item)
                haptic("select")
              }}
            >
              <span>{t.pricing.periods[item]}</span>
              <span className="period-off">
                {item === "quarter" ? t.pricing.off10 : item === "year" ? t.pricing.off20 : ""}
              </span>
            </button>
          ))}
        </div>
      </header>

      <p className="label index-label">{t.pricing.indexLabel}</p>
      <div
        className="plan-index"
        role="radiogroup"
        aria-label={t.pricing.indexLabel}
      >
        {PLANS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={item.id === planId}
            onClick={() => {
              setPlanId(item.id)
              haptic("select")
            }}
          >
            <span className="plan-summary"><strong>{t.pricing.plans[item.id].name}</strong>
              <small>{item.devices} {locale === "ru" ? (item.devices === 1 ? "устройство" : item.devices === 2 ? "устройства" : "устройств") : (item.devices === 1 ? "device" : "devices")} · {item.trafficGb ?? "∞"} {t.home.gb}</small></span>
            {item.id === "pair" && <span className="recommend">{locale === "ru" ? "Советуем" : "Our pick"}</span>}
            <span className="plan-amt num">
              {formatRub(monthlyEquivalent(item, period), locale)}
            </span>
          </button>
        ))}
      </div>

      <div className="price-block" key={`${planId}-${period}`}>
        <p className="label">{t.pricing.due}</p>
        <p className="price num price-in">{formatRub(total, locale)}</p>
        <p className="caption">{periodNote}</p>
        <p className="plan-line">{t.pricing.plans[planId].line}</p>
      </div>

      <div className="pay-block">
        <Button type="button" className="pay glass-action" size="lg" onClick={() => { setShowNotice(true); haptic("light") }}>
          {t.pricing.pay} {formatRub(total, locale)}
        </Button>
        <PaymentMethods open={showNotice} onOpenChange={setShowNotice} locale={locale}
          summary={`${t.pricing.plans[planId].name} · ${formatRub(total, locale)} ${t.pricing.forPeriod[period]}`}
          notice={t.pricing.fine} />
      </div>

      <form className="promo" onSubmit={onApply}>
        <label className="label" htmlFor="promo">
          {t.pricing.promo}
        </label>
        <div className="promo-line">
          <Input
            id="promo"
            name="promo"
            value={promo}
            placeholder={t.pricing.promoPlaceholder}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            onChange={(event) => {
              setPromo(event.target.value)
              if (promoState === "message") setPromoState("idle")
            }}
          />
          <Button type="submit" variant="quiet" disabled={promoState === "loading"}>
            {promoState === "loading" ? (
              <Spinner label={t.pricing.applying} />
            ) : (
              t.pricing.apply
            )}
          </Button>
        </div>
        <p className="form-note" role={promoState === "message" ? "alert" : undefined}>
          {promoState === "message" ? promoMessage : ""}
        </p>
      </form>

      <details className="compare-block">
        <summary>{t.pricing.compare}</summary>
        <table className="compare">
          <caption className="sr-only">{t.pricing.compare}</caption>
          <thead>
            <tr>
              <th scope="col" />
              {PLANS.map((item) => (
                <th
                  key={item.id}
                  scope="col"
                  aria-current={item.id === planId ? "true" : undefined}
                >
                  {t.pricing.plans[item.id].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t.pricing.rows.devices}</th>
              {PLANS.map((item) => (
                <td key={item.id} data-current={item.id === planId || undefined} className="num">
                  {item.devices}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t.pricing.rows.traffic}</th>
              {PLANS.map((item) => (
                <td key={item.id} data-current={item.id === planId || undefined} className="num">
                  {item.trafficGb === null ? (
                    <>
                      <span aria-hidden>∞</span>
                      <span className="sr-only">{t.pricing.unlimited}</span>
                    </>
                  ) : (
                    item.trafficGb
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t.pricing.rows.shared}</th>
              {PLANS.map((item) => (
                <td key={item.id} data-current={item.id === planId || undefined}>
                  {item.shared ? t.pricing.sharedYes : t.pricing.sharedNo}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t.pricing.rows.route}</th>
              {PLANS.map((item) => (
                <td key={item.id} data-current={item.id === planId || undefined}>
                  {item.route === "priority"
                    ? t.pricing.routePriority
                    : t.pricing.routeStandard}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </details>

    </section>
  )
}
