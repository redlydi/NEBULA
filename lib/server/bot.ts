import { botToken, botUsername, env } from "@/lib/server/config"
import { grantSubscription, markPaymentExternal, paymentById } from "@/lib/server/store"
import type { Period, PlanId } from "@/lib/types"

type SuccessfulPayment = {
  invoice_payload?: string
  telegram_payment_charge_id?: string
  currency?: string
  total_amount?: number
}

type Update = {
  update_id?: number
  pre_checkout_query?: { id: string; invoice_payload?: string; currency?: string }
  message?: {
    text?: string
    chat?: { id: number }
    from?: { id: number; first_name?: string; username?: string; language_code?: string }
    successful_payment?: SuccessfulPayment
  }
}

async function telegram(method: string, body: Record<string, unknown>) {
  const token = botToken()
  if (!token) return null
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    console.error(`[nebula] telegram ${method} failed ${response.status}`)
    return null
  }
  return response.json() as Promise<{ ok?: boolean; result?: unknown }>
}

export async function sendStart(chatId: number) {
  const webApp = env("NEBULA_PUBLIC_URL")
  const username = botUsername()
  const button = webApp
    ? [[{ text: "Открыть NEBULA", web_app: { url: webApp } }]]
    : username
      ? [[{ text: "Открыть NEBULA", url: `https://t.me/${username}` }]]
      : []
  await telegram("sendMessage", {
    chat_id: chatId,
    text: "NEBULA — приватный доступ. Тариф оформляется здесь, подключение выполняется в Happ.",
    reply_markup: button.length ? { inline_keyboard: button } : undefined,
  })
}

export async function createStarInvoice(input: {
  title: string
  description: string
  payload: string
  amount: number
}) {
  const result = await telegram("createInvoiceLink", {
    title: input.title.slice(0, 32),
    description: input.description.slice(0, 255),
    payload: input.payload,
    currency: "XTR",
    prices: [{ label: input.title.slice(0, 32), amount: input.amount }],
  })
  const link = result?.result
  return typeof link === "string" ? link : ""
}

export async function handleUpdate(update: Update) {
  const checkout = update.pre_checkout_query
  if (checkout) {
    const payment = checkout.invoice_payload ? await paymentById(checkout.invoice_payload) : null
    const ok = Boolean(
      payment && payment.status === "pending" && checkout.currency === "XTR",
    )
    await telegram("answerPreCheckoutQuery", {
      pre_checkout_query_id: checkout.id,
      ok,
      error_message: ok ? undefined : "Счёт NEBULA не найден.",
    })
    return
  }

  const payment = update.message?.successful_payment
  if (payment?.invoice_payload) {
    const row = await paymentById(payment.invoice_payload)
    if (!row || row.status === "paid") return
    if (payment.currency !== "XTR") return
    const plan = row.plan_id as PlanId
    const period = row.period as Period
    if (!["basic", "pair", "family"].includes(plan)) return
    if (!["month", "quarter", "year"].includes(period)) return
    if (payment.telegram_payment_charge_id) {
      await markPaymentExternal(row.id, payment.telegram_payment_charge_id)
    }
    await grantSubscription({
      userId: row.user_id,
      planId: plan,
      period,
      extraDays: row.extra_days ?? 0,
      paymentId: row.id,
    })
    const chatId = update.message?.chat?.id
    if (chatId) {
      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Подписка NEBULA включена. Откройте приложение и добавьте доступ в Happ.",
      })
    }
    return
  }

  const text = update.message?.text ?? ""
  const chatId = update.message?.from?.id
  if (chatId && text.startsWith("/start")) await sendStart(chatId)
}
