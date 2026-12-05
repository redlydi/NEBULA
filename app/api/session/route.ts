import { connection } from "next/server"
import { accountView, originFrom } from "@/lib/server/store"
import { readUser, sessionCookie } from "@/lib/server/session"

export async function POST(request: Request) {
  await connection()
  const result = await readUser(request)
  if ("error" in result) {
    const status = result.error === "telegram_required" ? 401 : 403
    return Response.json({ ok: false, reason: result.error }, { status })
  }
  const account = await accountView(result.user, originFrom(request))
  const headers = new Headers()
  if (result.cookie) headers.set("set-cookie", sessionCookie(result.cookie))
  return Response.json({ ok: true, account }, { headers })
}
