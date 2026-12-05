import { createHmac, timingSafeEqual } from "node:crypto"

const MAX_AGE_SECONDS = 60 * 60 * 24
const MAX_INIT_DATA = 4096

export type TelegramUser = {
  id: number
  username?: string
  first_name?: string
  last_name?: string
  language_code?: string
}

export type InitData = {
  user: TelegramUser
  authDate: number
  startParam: string
}

/**
 * Telegram Mini App initData.
 * secret = HMAC_SHA256(key "WebAppData", message bot token)
 * hash = hex HMAC_SHA256(key secret, message sorted data-check-string)
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyInitData(
  initData: string,
  token: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): InitData | null {
  if (!token || !initData || initData.length > MAX_INIT_DATA) return null
  const params = new URLSearchParams(initData)
  const hash = params.get("hash")
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) return null

  const pairs: string[] = []
  for (const [key, value] of params.entries()) {
    if (key === "hash") continue
    pairs.push(`${key}=${value}`)
  }
  pairs.sort()
  const check = pairs.join("\n")
  const secret = createHmac("sha256", "WebAppData").update(token).digest()
  const expected = createHmac("sha256", secret).update(check).digest("hex")
  const left = Buffer.from(expected, "hex")
  const right = Buffer.from(hash, "hex")
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null

  const authDate = Number(params.get("auth_date"))
  if (!Number.isFinite(authDate)) return null
  if (authDate > nowSeconds + 60) return null
  if (nowSeconds - authDate > MAX_AGE_SECONDS) return null

  const userRaw = params.get("user")
  if (!userRaw) return null
  let user: TelegramUser
  try {
    user = JSON.parse(userRaw) as TelegramUser
  } catch {
    return null
  }
  if (!user || typeof user.id !== "number" || !Number.isSafeInteger(user.id) || user.id <= 0) {
    return null
  }
  return {
    user,
    authDate,
    startParam: params.get("start_param") ?? "",
  }
}
