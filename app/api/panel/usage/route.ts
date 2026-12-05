import { connection } from "next/server"
import { panelToken } from "@/lib/server/config"
import { linkByToken, sameSecret, setTraffic } from "@/lib/server/store"

export async function POST(request: Request) {
  await connection()
  const secret = panelToken()
  if (!secret) return Response.json({ ok: false, reason: "unconfigured" }, { status: 503 })
  const header = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (!sameSecret(header, secret)) {
    return Response.json({ ok: false, reason: "forbidden" }, { status: 403 })
  }
  const body = (await request.json().catch(() => null)) as {
    token?: string
    download?: number
    upload?: number
  } | null
  if (!body?.token) return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  const download = Number(body.download ?? 0)
  const upload = Number(body.upload ?? 0)
  if (!Number.isFinite(download) || !Number.isFinite(upload) || download < 0 || upload < 0) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  const used = download + upload
  if (used > 1e15) return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  const link = await linkByToken(body.token)
  if (!link || link.status !== "active") {
    return Response.json({ ok: false, reason: "not_found" }, { status: 404 })
  }
  await setTraffic(link.user_id, used)
  return Response.json({ ok: true })
}
