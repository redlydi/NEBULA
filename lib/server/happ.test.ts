import assert from "node:assert/strict"
import test from "node:test"
import {
  happImportLink,
  isSafeHappImport,
  readShareLinks,
  subscriptionDocument,
  subscriptionUrl,
} from "./happ.ts"

test("subscription url stays plain inside happ://add", () => {
  const url = subscriptionUrl("https://nebula.example", "abc_DEF-123", "")
  const deep = happImportLink(url)
  assert.equal(deep, "happ://add/https://nebula.example/sub/abc_DEF-123#NEBULA")
  assert.equal(deep.includes("base64"), false)
  assert.equal(isSafeHappImport(deep, "https://nebula.example"), true)
  assert.equal(isSafeHappImport("happ://connect", "https://nebula.example"), false)
  assert.equal(isSafeHappImport("happ://add/https://evil.example/sub/x", "https://nebula.example"), false)
})

test("fallback is attached the way Happ documents", () => {
  const url = subscriptionUrl(
    "https://nebula.example",
    "token",
    "https://backup.example/sub?x=1",
  )
  assert.equal(
    url,
    "https://nebula.example/sub/token#NEBULA?fallback-url=https%3A%2F%2Fbackup.example%2Fsub%3Fx%3D1",
  )
})

test("share links keep only Happ schemes", () => {
  const links = readShareLinks("vless://id@host:443\nhttps://evil\nvmess://abc\n")
  assert.deepEqual(links, ["vless://id@host:443", "vmess://abc"])
})

test("subscription document carries Happ headers and no servers when empty", () => {
  const document = subscriptionDocument({
    title: "NEBULA",
    announce: "Серверы NEBULA ещё не назначены",
    supportUrl: "",
    webPageUrl: "https://nebula.example",
    upload: 0,
    download: 0,
    total: 0,
    expire: 1_700_000_000,
    links: [],
  })
  assert.equal(document.headers["profile-update-interval"], "1")
  assert.match(document.headers["subscription-userinfo"], /expire=1700000000/)
  assert.match(document.headers.announce, /^base64:/)
  assert.equal(document.body.includes("vless://"), false)
  assert.match(document.body, /^#profile-title: NEBULA/)
})
