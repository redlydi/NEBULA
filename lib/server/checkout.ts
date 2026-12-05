import { connection } from "next/server"
import { getPlan } from "@/lib/catalog"
import { createStarInvoice } from "@/lib/server/bot"
import { starPrices } from "@/lib/server/config"
import { readUser, sessionCookie } from "@/lib/server/session"
import { createPayment, findPromo } from "@/lib/server/store"
import type { Period, PlanId } from "@/lib/types"

const PLANS = new Set<PlanId>(["basic", "pair", "family"])
const PERIODS = new Set<Period>(["month", "quarter", "year"])

export async function createCheckout(request: Request) {
  await connection()
  const result = await readUser(request)
  if ("error" in result) {
    return Response.json({ ok: false, reason: result.error }, { status: 401 })
  }
  if (!result.user.telegram_id) {
    return Response.json({ ok: false, reason: "telegram_required" })
  }
  const prices = starPrices()
  if (!prices) {
    return Response.json({ ok: false, reason: "unconfigured" })
  }

  const body = (await request.json().catch(() => null)) as {
    planId?: string
    period?: string
    promoCode?: string
  } | null
  const planId = body?.planId
  const period = body?.period
  if (!planId || !period || !PLANS.has(planId as PlanId) || !PERIODS.has(period as Period)) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const plan = planId as PlanId
  const term = period as Period

  let amount = prices[plan][term]
  let extraDays = 0
  let promoCode = ""
  const code = body?.promoCode?.trim().toUpperCase() ?? ""
  if (code) {
    const promo = await findPromo(code)
    if (!promo) return Response.json({ ok: false, reason: "unknown_promo" })
    extraDays = promo.extra_days
    const percent = Math.min(100, Math.max(0, promo.percent))
    amount = Math.max(1, Math.round((amount * (100 - percent)) / 100))
    promoCode = promo.code
  }

  const paymentId = await createPayment({
    userId: result.user.id,
    planId: plan,
    period: term,
    amount,
    currency: "XTR",
    promoCode,
    extraDays,
  })
  const catalog = getPlan(plan)
  const invoice = await createStarInvoice({
    title: `NEBULA ${catalog.id}`,
    description: "Подписка NEBULA. Подключение выполняется в Happ.",
    payload: paymentId,
    amount,
  })
  if (!invoice) {
    return Response.json({ ok: false, reason: "unconfigured" })
  }
  const headers = new Headers()
  if (result.cookie) headers.set("set-cookie", sessionCookie(result.cookie))
  return Response.json({ ok: true, invoice }, { headers })
}
