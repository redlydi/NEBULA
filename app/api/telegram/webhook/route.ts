import { connection } from "next/server"
import { handleUpdate } from "@/lib/server/bot"
import { botToken, webhookSecret } from "@/lib/server/config"
import { sameSecret } from "@/lib/server/store"

export async function POST(request: Request) {
  await connection()
  if (!botToken() || !webhookSecret()) {
    return Response.json({ ok: false, reason: "unconfigured" }, { status: 503 })
  }
  const header = request.headers.get("x-telegram-bot-api-secret-token") ?? ""
  if (!sameSecret(header, webhookSecret())) {
    return Response.json({ ok: false, reason: "forbidden" }, { status: 403 })
  }
  const update = await request.json().catch(() => null)
  if (!update || typeof update !== "object") {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400 })
  }
  try {
    await handleUpdate(update)
  } catch (error) {
    console.error("[nebula] webhook failed", error instanceof Error ? error.name : "error")
    return Response.json({ ok: false }, { status: 500 })
  }
  return Response.json({ ok: true })
}
