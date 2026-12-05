import { randomBytes, randomInt, timingSafeEqual } from "node:crypto"
import { getPlan, monthsIn } from "@/lib/catalog"
import type { Period, PlanId } from "@/lib/types"
import { sql, transaction } from "@/lib/server/db"
import { fallbackSubscriptionUrl, publicOrigin, supportUrl } from "@/lib/server/config"
import { readShareLinks, subscriptionDocument, subscriptionUrl } from "@/lib/server/happ"

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const REFERRAL_DAYS = 14
const GB = 1_000_000_000

export type UserRow = {
  id: string
  telegram_id: string | null
  username: string | null
  first_name: string | null
  language_code: string | null
  referral_code: string
  referred_by: string | null
}

export type SubscriptionRow = {
  id: string
  user_id: string
  plan_id: string
  period: string
  status: string
  starts_at: string | Date
  ends_at: string | Date
  traffic_limit_bytes: string | number | null
  traffic_used_bytes: string | number
}

type LinkRow = {
  id: string
  user_id: string
  token: string
  status: string
}

function id() {
  return randomBytes(16).toString("hex")
}

function token() {
  return randomBytes(32).toString("base64url")
}

function referralCode() {
  return Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("")
}

function asDate(value: string | Date) {
  return value instanceof Date ? value : new Date(value)
}

function asNumber(value: string | number | null) {
  if (value === null) return null
  return typeof value === "number" ? value : Number(value)
}

function addMonths(from: Date, months: number) {
  const next = new Date(from.getTime())
  next.setUTCMonth(next.getUTCMonth() + months)
  return next
}

async function insertUser(input: {
  id?: string
  telegramId: string | null
  username: string
  firstName: string
  languageCode: string
  referredBy: string | null
}) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const userId = input.id ?? id()
    const code = referralCode()
    try {
      const rows = await sql<UserRow>(
        `insert into users (id, telegram_id, username, first_name, language_code, referral_code, referred_by)
         values ($1, $2, $3, $4, $5, $6, $7)
         returning id, telegram_id, username, first_name, language_code, referral_code, referred_by`,
        [
          userId,
          input.telegramId,
          input.username || null,
          input.firstName || null,
          input.languageCode || null,
          code,
          input.referredBy,
        ],
      )
      const user = rows[0]
      if (user) {
        await issueLink(user.id)
        return user
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : ""
      if (!/referral_code|unique/i.test(message)) throw error
    }
  }
  throw new Error("referral_code")
}

async function referrerId(startParam: string) {
  const code = startParam.replace(/^ref_?/i, "").toUpperCase()
  if (!/^[A-Z0-9]{4,16}$/.test(code)) return null
  const rows = await sql<{ id: string }>(
    "select id from users where referral_code = $1",
    [code],
  )
  return rows[0]?.id ?? null
}

export async function userByTelegram(telegramId: string) {
  const rows = await sql<UserRow>(
    `select id, telegram_id, username, first_name, language_code, referral_code, referred_by
     from users where telegram_id = $1`,
    [telegramId],
  )
  return rows[0] ?? null
}

export async function ensureTelegramUser(input: {
  telegramId: string
  username: string
  firstName: string
  languageCode: string
  startParam: string
}) {
  const existing = await userByTelegram(input.telegramId)
  if (existing) {
    await sql(
      `update users set username = $2, first_name = $3, language_code = $4 where id = $1`,
      [existing.id, input.username || null, input.firstName || null, input.languageCode || null],
    )
    return { ...existing, username: input.username || null, first_name: input.firstName || null }
  }
  const referredBy = await referrerId(input.startParam)
  return insertUser({ ...input, referredBy })
}

export async function ensureDevUser(userId: string) {
  const rows = await sql<UserRow>(
    `select id, telegram_id, username, first_name, language_code, referral_code, referred_by
     from users where id = $1 and telegram_id is null`,
    [userId],
  )
  if (rows[0]) return rows[0]
  return insertUser({
    id: userId,
    telegramId: null,
    username: "",
    firstName: "Локальный просмотр",
    languageCode: "ru",
    referredBy: null,
  })
}

export async function userById(userId: string) {
  const rows = await sql<UserRow>(
    `select id, telegram_id, username, first_name, language_code, referral_code, referred_by
     from users where id = $1`,
    [userId],
  )
  return rows[0] ?? null
}

async function issueLink(userId: string) {
  const raw = token()
  await sql(
    `insert into access_links (id, user_id, token, status) values ($1, $2, $3, 'active')`,
    [id(), userId, raw],
  )
  return raw
}

export async function reissueLink(userId: string) {
  return transaction(async (q) => {
    await q(
      `update access_links set status = 'revoked', revoked_at = now()
       where user_id = $1 and status = 'active'`,
      [userId],
    )
    const raw = token()
    await q(
      `insert into access_links (id, user_id, token, status) values ($1, $2, $3, 'active')`,
      [id(), userId, raw],
    )
    return raw
  })
}

export async function activeLink(userId: string) {
  const rows = await sql<LinkRow>(
    `select id, user_id, token, status from access_links
     where user_id = $1 and status = 'active'
     order by created_at desc limit 1`,
    [userId],
  )
  return rows[0] ?? null
}

export async function currentSubscription(userId: string) {
  const rows = await sql<SubscriptionRow>(
    `select id, user_id, plan_id, period, status, starts_at, ends_at, traffic_limit_bytes, traffic_used_bytes
     from subscriptions where user_id = $1 and status = 'active'
     order by ends_at desc limit 1`,
    [userId],
  )
  const row = rows[0]
  if (!row) return null
  if (asDate(row.ends_at).getTime() <= Date.now()) {
    await sql(`update subscriptions set status = 'expired' where id = $1`, [row.id])
    return { ...row, status: "expired" }
  }
  return row
}

export async function latestSubscription(userId: string) {
  const current = await currentSubscription(userId)
  if (current) return current
  const rows = await sql<SubscriptionRow>(
    `select id, user_id, plan_id, period, status, starts_at, ends_at, traffic_limit_bytes, traffic_used_bytes
     from subscriptions where user_id = $1
     order by ends_at desc limit 1`,
    [userId],
  )
  return rows[0] ?? null
}

export async function grantSubscription(input: {
  userId: string
  planId: PlanId
  period: Period
  extraDays?: number
  paymentId?: string
}) {
  const plan = getPlan(input.planId)
  const now = new Date()
  const current = await currentSubscription(input.userId)
  const base =
    current && current.status === "active" && asDate(current.ends_at).getTime() > now.getTime()
      ? asDate(current.ends_at)
      : now
  const ends = addMonths(base, monthsIn(input.period))
  if (input.extraDays) ends.setUTCDate(ends.getUTCDate() + input.extraDays)
  const limit = plan.trafficGb === null ? null : plan.trafficGb * GB
  await transaction(async (q) => {
    await q(
      `update subscriptions set status = 'replaced' where user_id = $1 and status = 'active'`,
      [input.userId],
    )
    await q(
      `insert into subscriptions
        (id, user_id, plan_id, period, status, starts_at, ends_at, traffic_limit_bytes, traffic_used_bytes)
       values ($1, $2, $3, $4, 'active', $5, $6, $7, $8)`,
      [
        id(),
        input.userId,
        input.planId,
        input.period,
        now.toISOString(),
        ends.toISOString(),
        limit,
        current ? asNumber(current.traffic_used_bytes) ?? 0 : 0,
      ],
    )
    if (input.paymentId) {
      await q(`update payments set status = 'paid' where id = $1`, [input.paymentId])
    }
  })
  await grantReferralBonus(input.userId, input.paymentId ?? "")
}

async function grantReferralBonus(userId: string, paymentId: string) {
  if (!paymentId) return
  const user = await userById(userId)
  if (!user?.referred_by) return
  const paid = await sql<{ count: string | number }>(
    `select count(*) as count from payments where user_id = $1 and status = 'paid'`,
    [userId],
  )
  if (Number(paid[0]?.count ?? 0) !== 1) return
  const already = await sql<{ id: string }>(
    `select id from ledger where user_id = $1 and source_user_id = $2`,
    [user.referred_by, userId],
  )
  if (already[0]) return
  const referrerSub = await currentSubscription(user.referred_by)
  const now = new Date()
  if (referrerSub && referrerSub.status === "active") {
    const ends = asDate(referrerSub.ends_at)
    ends.setUTCDate(ends.getUTCDate() + REFERRAL_DAYS)
    await sql(`update subscriptions set ends_at = $2 where id = $1`, [
      referrerSub.id,
      ends.toISOString(),
    ])
  } else {
    const ends = new Date(now.getTime())
    ends.setUTCDate(ends.getUTCDate() + REFERRAL_DAYS)
    const basic = getPlan("basic")
    await sql(
      `insert into subscriptions
        (id, user_id, plan_id, period, status, starts_at, ends_at, traffic_limit_bytes, traffic_used_bytes)
       values ($1, $2, 'basic', 'month', 'active', $3, $4, $5, 0)`,
      [id(), user.referred_by, now.toISOString(), ends.toISOString(), basic.trafficGb! * GB],
    )
  }
  await sql(
    `insert into ledger (id, user_id, source_user_id, days, note)
     values ($1, $2, $3, $4, $5)`,
    [id(), user.referred_by, userId, REFERRAL_DAYS, "referral"],
  )
}

export async function createPayment(input: {
  userId: string
  planId: PlanId
  period: Period
  amount: number
  currency: string
  promoCode?: string
  extraDays?: number
  provider?: string
  status?: string
}) {
  const paymentId = id()
  await sql(
    `insert into payments
      (id, user_id, provider, plan_id, period, amount_minor, currency, promo_code, extra_days, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      paymentId,
      input.userId,
      input.provider ?? "stars",
      input.planId,
      input.period,
      input.amount,
      input.currency,
      input.promoCode ?? null,
      input.extraDays ?? 0,
      input.status ?? "pending",
    ],
  )
  return paymentId
}

export async function paymentById(paymentId: string) {
  const rows = await sql<{
    id: string
    user_id: string
    plan_id: string
    period: string
    amount_minor: number
    currency: string
    status: string
    extra_days: number
  }>(
    `select id, user_id, plan_id, period, amount_minor, currency, status, extra_days from payments where id = $1`,
    [paymentId],
  )
  return rows[0] ?? null
}

export async function markPaymentExternal(paymentId: string, externalId: string) {
  await sql(`update payments set external_id = $2 where id = $1 and external_id is null`, [
    paymentId,
    externalId,
  ])
}

export async function findPromo(code: string) {
  const rows = await sql<{ code: string; percent: number; extra_days: number }>(
    `select code, percent, extra_days from promo_codes where code = $1`,
    [code],
  )
  return rows[0] ?? null
}

export async function savePromo(code: string, percent: number, extraDays: number) {
  await sql(
    `insert into promo_codes (code, percent, extra_days) values ($1, $2, $3)
     on conflict (code) do update set percent = excluded.percent, extra_days = excluded.extra_days`,
    [code, percent, extraDays],
  )
}

export async function ledgerFor(userId: string) {
  const rows = await sql<{ id: string; days: number; note: string; created_at: string | Date }>(
    `select id, days, note, created_at from ledger where user_id = $1 order by created_at desc limit 20`,
    [userId],
  )
  const invited = await sql<{ count: string | number }>(
    `select count(*) as count from users where referred_by = $1`,
    [userId],
  )
  const days = rows.reduce((sum, row) => sum + row.days, 0)
  return {
    invited: Number(invited[0]?.count ?? 0),
    bonusDays: days,
    entries: rows.map((row) => ({
      id: row.id,
      days: row.days,
      note: row.note,
      at: asDate(row.created_at).toISOString(),
    })),
  }
}

export async function clientsFor(userId: string) {
  const link = await activeLink(userId)
  if (!link) return []
  const rows = await sql<{ user_agent: string; fetched_at: string | Date }>(
    `select user_agent, max(fetched_at) as fetched_at
     from link_fetches
     where link_id = $1 and fetched_at > now() - interval '30 days'
     group by user_agent
     order by max(fetched_at) desc
     limit 8`,
    [link.id],
  )
  return rows.map((row) => ({
    agent: row.user_agent,
    at: asDate(row.fetched_at).toISOString(),
  }))
}

export async function recordFetch(linkId: string, userAgent: string) {
  const agent = userAgent.replace(/\s+/g, " ").slice(0, 160) || "unknown"
  await sql(
    `insert into link_fetches (id, link_id, user_agent) values ($1, $2, $3)`,
    [id(), linkId, agent],
  )
}

export async function linkByToken(raw: string) {
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(raw)) return null
  const rows = await sql<LinkRow>(
    `select id, user_id, token, status from access_links where token = $1`,
    [raw],
  )
  return rows[0] ?? null
}

export async function setTraffic(userId: string, used: number) {
  await sql(
    `update subscriptions set traffic_used_bytes = $2 where user_id = $1 and status = 'active'`,
    [userId, Math.max(0, Math.floor(used))],
  )
}

export async function revokeUser(userId: string) {
  await sql(
    `update subscriptions set status = 'revoked' where user_id = $1 and status = 'active'`,
    [userId],
  )
  await sql(
    `update access_links set status = 'revoked', revoked_at = now()
     where user_id = $1 and status = 'active'`,
    [userId],
  )
}

export function serversConfigured() {
  return readShareLinks(process.env.NEBULA_NODES).length > 0
}

export async function accountView(user: UserRow, origin: string) {
  const subscription = await latestSubscription(user.id)
  const link = await activeLink(user.id)
  const revealedToken = link?.token ?? null
  const referral = await ledgerFor(user.id)
  const clients = await clientsFor(user.id)
  const active = subscription?.status === "active"
  const links = readShareLinks(process.env.NEBULA_NODES)
  const configured = links.length > 0
  let access: "none" | "active" | "expired" | "unconfigured" = "none"
  if (subscription && subscription.status !== "active") access = "expired"
  else if (active && !configured) access = "unconfigured"
  else if (active) access = "active"

  const subscriptionHref =
    revealedToken && link
      ? subscriptionUrl(origin, revealedToken, fallbackSubscriptionUrl())
      : null
  const plan = subscription ? getPlan(subscription.plan_id as PlanId) : null
  return {
    mode: user.telegram_id ? "telegram" : "development",
    user: {
      id: user.id,
      name: user.first_name || user.username || "NEBULA",
      username: user.username ?? "",
      referralCode: user.referral_code,
    },
    subscription: subscription
      ? {
          planId: subscription.plan_id,
          period: subscription.period,
          status: subscription.status === "active" ? "active" : "expired",
          endsAt: asDate(subscription.ends_at).toISOString(),
          trafficUsedBytes: asNumber(subscription.traffic_used_bytes) ?? 0,
          trafficLimitBytes: asNumber(subscription.traffic_limit_bytes),
          deviceLimit: plan?.devices ?? 0,
        }
      : null,
    access: {
      state: access,
      serversConfigured: configured,
      subscriptionUrl: subscriptionHref,
      openUrl: subscriptionHref ? `${origin}/open?t=${encodeURIComponent(revealedToken!)}` : null,
      devicesSeen: clients.length,
      lastFetchAt: clients[0]?.at ?? null,
      clients,
    },
    referral,
    botUsername: process.env.NEBULA_BOT_USERNAME?.replace(/^@/, "") ?? "",
  }
}

export async function feedForToken(raw: string, origin: string, userAgent: string) {
  const link = await linkByToken(raw)
  if (!link || link.status !== "active") return null
  const subscription = await latestSubscription(link.user_id)
  await recordFetch(link.id, userAgent)
  const active = subscription?.status === "active"
  const links = active ? readShareLinks(process.env.NEBULA_NODES) : []
  const expire = subscription ? Math.floor(asDate(subscription.ends_at).getTime() / 1000) : 0
  const total = subscription ? asNumber(subscription.traffic_limit_bytes) ?? 0 : 0
  const used = subscription ? asNumber(subscription.traffic_used_bytes) ?? 0 : 0
  let announce = "NEBULA"
  if (!subscription) announce = "Подписка NEBULA не оформлена"
  else if (subscription.status !== "active") announce = "Срок NEBULA истёк"
  else if (links.length === 0) announce = "Серверы NEBULA ещё не назначены"
  const document = subscriptionDocument({
    title: "NEBULA",
    announce,
    supportUrl: supportUrl(),
    webPageUrl: origin,
    upload: 0,
    download: used,
    total,
    expire,
    links,
  })
  return document
}

export function sameSecret(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  if (a.length === 0 || a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function originFrom(request: Request) {
  const url = new URL(request.url)
  return publicOrigin(url.origin)
}
