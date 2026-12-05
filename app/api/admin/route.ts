import net from "node:net"
import { connection } from "next/server"
import { adminToken } from "@/lib/server/config"
import { linkHost, readShareLinks } from "@/lib/server/happ"
import {
  createPayment,
  grantSubscription,
  originFrom,
  reissueLink,
  revokeUser,
  sameSecret,
  savePromo,
  userByTelegram,
} from "@/lib/server/store"
import type { Period, PlanId } from "@/lib/types"

const PLANS = new Set<PlanId>(["basic", "pair", "family"])
const PERIODS = new Set<Period>(["month", "quarter", "year"])

function authorized(request: Request) {
  const secret = adminToken()
  if (!secret) return "unconfigured" as const
  const header = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  return sameSecret(header, secret) ? "ok" as const : "forbidden" as const
}

function probe(host: string, port: number) {
  return new Promise<boolean>((resolve) => {
    const socket = net.connect({ host, port })
    const timer = setTimeout(() => finish(false), 2000)
    const finish = (ok: boolean) => {
      clearTimeout(timer)
      socket.destroy()
      resolve(ok)
    }
    socket.once("connect", () => finish(true))
    socket.once("error", () => finish(false))
  })
}

export async function GET(request: Request) {
  await connection()
  const access = authorized(request)
  if (access !== "ok") {
    return Response.json({ ok: false, reason: access }, { status: access === "forbidden" ? 403 : 503 })
  }
  const nodes = []
  for (const link of readShareLinks(process.env.NEBULA_NODES)) {
    const target = linkHost(link)
    let name = ""
    try {
      name = decodeURIComponent(new URL(link).hash.replace(/^#/, "")).split("?")[0].slice(0, 40)
    } catch {
      name = ""
    }
    nodes.push({
      name,
      host: target?.host ?? "",
      port: target?.port ?? 0,
      reachable: target ? await probe(target.host, target.port) : false,
    })
  }
  return Response.json({ ok: true, nodes, servers: nodes.length })
}

export async function POST(request: Request) {
  await connection()
  const access = authorized(request)
  if (access !== "ok") {
    return Response.json({ ok: false, reason: access }, { status: access === "forbidden" ? 403 : 503 })
  }
  const body = (await request.json().catch(() => null)) as {
    action?: string
    telegramId?: string
    planId?: string
    period?: string
    code?: string
    percent?: number
    extraDays?: number
  } | null
  if (!body?.action) return Response.json({ ok: false, reason: "invalid" }, { status: 400 })

  if (body.action === "promo") {
    const code = body.code?.trim().toUpperCase() ?? ""
    const percent = body.percent ?? 0
    const extraDays = body.extraDays ?? 0
    if (!/^[A-Z0-9]{4,16}$/.test(code)) {
      return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
    }
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
    }
    if (!Number.isInteger(extraDays) || extraDays < 0 || extraDays > 365) {
      return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
    }
    await savePromo(code, percent, extraDays)
    return Response.json({ ok: true })
  }

  const telegramId = body.telegramId?.trim() ?? ""
  if (!/^\d{1,20}$/.test(telegramId)) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const user = await userByTelegram(telegramId)
  if (!user) return Response.json({ ok: false, reason: "not_found" }, { status: 404 })

  if (body.action === "revoke") {
    await revokeUser(user.id)
    return Response.json({ ok: true })
  }
  if (body.action === "reissue") {
    const raw = await reissueLink(user.id)
    const origin = originFrom(request)
    return Response.json({ ok: true, openUrl: `${origin}/open?t=${encodeURIComponent(raw)}` })
  }
  if (body.action === "grant") {
    const planId = body.planId as PlanId
    const period = body.period as Period
    if (!PLANS.has(planId) || !PERIODS.has(period)) {
      return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
    }
    const paymentId = await createPayment({
      userId: user.id,
      planId,
      period,
      amount: 0,
      currency: "ADMIN",
      provider: "admin",
      status: "pending",
    })
    await grantSubscription({ userId: user.id, planId, period, paymentId })
    return Response.json({ ok: true })
  }
  return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
}
