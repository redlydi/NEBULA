import type { Period, PlanId } from "@/lib/types"

export function env(name: string) {
  return process.env[name]?.trim() ?? ""
}

export function isProduction() {
  return process.env.NODE_ENV === "production"
}

export function botToken() {
  return env("TELEGRAM_BOT_TOKEN")
}

export function webhookSecret() {
  return env("TELEGRAM_WEBHOOK_SECRET")
}

export function adminToken() {
  return env("ADMIN_TOKEN")
}

export function panelToken() {
  return env("PANEL_USAGE_TOKEN")
}

export function botUsername() {
  return env("NEBULA_BOT_USERNAME").replace(/^@/, "")
}

export function supportUrl() {
  const explicit = env("NEBULA_SUPPORT_URL")
  if (explicit.startsWith("https://")) return explicit
  const username = botUsername()
  return username ? `https://t.me/${username}` : ""
}

export function publicOrigin(fallback: string) {
  const configured = env("NEBULA_PUBLIC_URL").replace(/\/$/, "")
  if (configured.startsWith("https://") || configured.startsWith("http://")) return configured
  return fallback.replace(/\/$/, "")
}

export function fallbackSubscriptionUrl() {
  const value = env("NEBULA_FALLBACK_URL")
  if (!value.startsWith("https://")) return ""
  return value
}

export type StarPrice = Record<PlanId, Record<Period, number>>

export function starPrices(): StarPrice | null {
  const raw = env("NEBULA_STAR_PRICES")
  if (!raw) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== "object") return null
  const plans = ["basic", "pair", "family"] as const
  const periods = ["month", "quarter", "year"] as const
  const prices = {} as StarPrice
  for (const plan of plans) {
    const row = (parsed as Record<string, unknown>)[plan]
    if (!row || typeof row !== "object") return null
    prices[plan] = { month: 0, quarter: 0, year: 0 }
    for (const period of periods) {
      const amount = (row as Record<string, unknown>)[period]
      if (typeof amount !== "number" || !Number.isInteger(amount) || amount < 1) return null
      prices[plan][period] = amount
    }
  }
  return prices
}
