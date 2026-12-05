import { postJson } from "@/lib/api"
import type { Period, PlanId } from "@/lib/types"

export type CheckoutInput = {
  planId: PlanId
  period: Period
  promoCode: string | null
}

export type PromoResult =
  | { ok: false; reason: "empty" | "format" | "unknown" }
  | { ok: true; percent: number; extraDays: number }

export type CheckoutResult =
  | { ok: false; reason: "unconfigured" | "telegram_required" | "unknown_promo" | "invalid" }
  | { ok: true; invoice: string }

const PROMO_PATTERN = /^[A-Z0-9]{4,16}$/

export async function applyPromo(code: string): Promise<PromoResult> {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return { ok: false, reason: "empty" }
  if (!PROMO_PATTERN.test(normalized)) return { ok: false, reason: "format" }
  const response = await postJson<{
    ok?: boolean
    reason?: string
    percent?: number
    extraDays?: number
  }>("/api/billing/promo", { code: normalized })
  if (response.body.ok) {
    return {
      ok: true,
      percent: response.body.percent ?? 0,
      extraDays: response.body.extraDays ?? 0,
    }
  }
  return { ok: false, reason: "unknown" }
}

export async function startCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  const response = await postJson<{ ok?: boolean; reason?: string; invoice?: string }>(
    "/api/billing/checkout",
    input,
  )
  if (response.body.ok && response.body.invoice) {
    return { ok: true, invoice: response.body.invoice }
  }
  const reason = response.body.reason
  if (
    reason === "telegram_required" ||
    reason === "unknown_promo" ||
    reason === "invalid" ||
    reason === "unconfigured"
  ) {
    return { ok: false, reason }
  }
  return { ok: false, reason: "unconfigured" }
}
