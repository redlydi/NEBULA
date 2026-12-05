import { connection } from "next/server"
import { readUser, sessionCookie } from "@/lib/server/session"
import { accountView, originFrom, reissueLink } from "@/lib/server/store"

export async function POST(request: Request) {
  await connection()
  const result = await readUser(request)
  if ("error" in result) {
    return Response.json({ ok: false, reason: result.error }, { status: 401 })
  }
  await reissueLink(result.user.id)
  const account = await accountView(result.user, originFrom(request))
  const headers = new Headers()
  if (result.cookie) headers.set("set-cookie", sessionCookie(result.cookie))
  return Response.json({ ok: true, account }, { headers })
}
