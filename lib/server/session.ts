import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { botToken, isProduction } from "@/lib/server/config"
import { ensureDevUser, ensureTelegramUser, type UserRow } from "@/lib/server/store"
import { verifyInitData } from "@/lib/server/telegram-auth"

const COOKIE = "nebula_dev"
const MAX_AGE = 60 * 60 * 24 * 30

async function devSecret() {
  await mkdir(".data", { recursive: true })
  try {
    const existing = (await readFile(".data/dev-secret", "utf8")).trim()
    if (existing) return existing
  } catch {
    /* Create the local secret below. */
  }
  const secret = randomBytes(32).toString("hex")
  await writeFile(".data/dev-secret", secret, { mode: 0o600 })
  return secret
}

function sign(secret: string, body: string) {
  return createHmac("sha256", secret).update(body).digest("base64url")
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? ""
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) return rest.join("=")
  }
  return ""
}

function openDevCookie(value: string, secret: string) {
  const [userId, exp, sig] = value.split(".")
  if (!userId || !exp || !sig || !/^[a-f0-9]{32}$/.test(userId)) return ""
  const expected = sign(secret, `${userId}.${exp}`)
  const left = Buffer.from(sig)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return ""
  if (Number(exp) < Math.floor(Date.now() / 1000)) return ""
  return userId
}

function sealDevCookie(userId: string, secret: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE
  const body = `${userId}.${exp}`
  return `${body}.${sign(secret, body)}`
}

export function sessionCookie(value: string) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}`
}

export async function readUser(request: Request): Promise<
  | { user: UserRow; cookie?: string }
  | { error: "telegram_required" | "invalid" }
> {
  const initData = request.headers.get("x-telegram-init-data")?.trim() ?? ""
  const token = botToken()
  if (initData && token) {
    const parsed = verifyInitData(initData, token)
    if (!parsed) return { error: "invalid" }
    const user = await ensureTelegramUser({
      telegramId: String(parsed.user.id),
      username: parsed.user.username ?? "",
      firstName: parsed.user.first_name ?? "",
      languageCode: parsed.user.language_code ?? "",
      startParam: parsed.startParam,
    })
    return { user }
  }
  if (initData && isProduction()) return { error: "invalid" }
  if (isProduction()) return { error: "telegram_required" }
  const secret = await devSecret()
  const existing = openDevCookie(readCookie(request, COOKIE), secret)
  const user = await ensureDevUser(existing || randomBytes(16).toString("hex"))
  return { user, cookie: sealDevCookie(user.id, secret) }
}
