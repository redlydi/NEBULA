import { getTelegram } from "@/lib/telegram"

export async function postJson<T>(path: string, body: unknown = {}): Promise<{
  ok: boolean
  status: number
  body: T
}> {
  const initData = getTelegram()?.initData ?? ""
  const response = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "content-type": "application/json",
      "x-telegram-init-data": initData,
    },
    body: JSON.stringify(body),
  })
  const payload = (await response.json().catch(() => ({}))) as T
  return { ok: response.ok, status: response.status, body: payload }
}
