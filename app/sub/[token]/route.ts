import { connection } from "next/server"
import { feedForToken, originFrom } from "@/lib/server/store"

const hits = new Map<string, { count: number; reset: number }>()

function limited(token: string) {
  const now = Date.now()
  const row = hits.get(token)
  if (!row || row.reset < now) {
    hits.set(token, { count: 1, reset: now + 60_000 })
    return false
  }
  row.count += 1
  return row.count > 60
}

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  await connection()
  const { token } = await context.params
  if (limited(token)) return new Response("Too many requests\n", { status: 429 })
  const document = await feedForToken(token, originFrom(request), request.headers.get("user-agent") ?? "")
  if (!document) return new Response("Not found\n", { status: 404 })
  return new Response(document.body, { status: 200, headers: document.headers })
}
