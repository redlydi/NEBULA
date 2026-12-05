import { connection } from "next/server"
import { findPromo } from "@/lib/server/store"

const PROMO = /^[A-Z0-9]{4,16}$/

export async function POST(request: Request) {
  await connection()
  const body = (await request.json().catch(() => null)) as { code?: string } | null
  const code = body?.code?.trim().toUpperCase() ?? ""
  if (!code) return Response.json({ ok: false, reason: "empty" }, { status: 400 })
  if (!PROMO.test(code)) return Response.json({ ok: false, reason: "format" }, { status: 400 })
  const promo = await findPromo(code)
  if (!promo) return Response.json({ ok: false, reason: "unknown" })
  return Response.json({
    ok: true,
    percent: promo.percent,
    extraDays: promo.extra_days,
  })
}
