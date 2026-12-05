import { createHmac } from "node:crypto"
import assert from "node:assert/strict"
import test from "node:test"
import { verifyInitData } from "./telegram-auth.ts"

const TOKEN = "123456:TEST"

function sign(fields: Record<string, string>) {
  const pairs = Object.entries(fields)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
  const secret = createHmac("sha256", "WebAppData").update(TOKEN).digest()
  const hash = createHmac("sha256", secret).update(pairs.join("\n")).digest("hex")
  const params = new URLSearchParams({ ...fields, hash })
  return params.toString()
}

test("accepts a fresh signed initData", () => {
  const now = 1_700_000_000
  const initData = sign({
    auth_date: String(now),
    query_id: "AA",
    user: JSON.stringify({ id: 42, first_name: "Ada" }),
  })
  const parsed = verifyInitData(initData, TOKEN, now)
  assert.equal(parsed?.user.id, 42)
  assert.equal(parsed?.user.first_name, "Ada")
})

test("rejects a tampered user and an old auth date", () => {
  const now = 1_700_000_000
  const initData = sign({
    auth_date: String(now),
    user: JSON.stringify({ id: 42 }),
  })
  const tampered = initData.replace("42", "43")
  assert.equal(verifyInitData(tampered, TOKEN, now), null)
  assert.equal(verifyInitData(initData, TOKEN, now + 60 * 60 * 25), null)
  assert.equal(verifyInitData(initData, "other:token", now), null)
})
