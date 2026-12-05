import { headers } from "next/headers"
import { connection } from "next/server"
import { HappOpen } from "@/components/open/happ-open"
import { fallbackSubscriptionUrl, publicOrigin } from "@/lib/server/config"
import { happImportLink, isSafeHappImport, subscriptionUrl } from "@/lib/server/happ"
import { linkByToken } from "@/lib/server/store"

export default async function OpenPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>
}) {
  await connection()
  const { t } = await searchParams
  const token = t ?? ""
  const headerList = await headers()
  const proto = headerList.get("x-forwarded-proto") ?? "http"
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "127.0.0.1:4177"
  const origin = publicOrigin(`${proto}://${host}`)
  const link = /^[A-Za-z0-9_-]{20,128}$/.test(token) ? await linkByToken(token) : null
  const active = Boolean(link && link.status === "active")
  const subscription = active ? subscriptionUrl(origin, token, fallbackSubscriptionUrl()) : ""
  const happUrl = subscription ? happImportLink(subscription) : ""
  const safe = happUrl ? isSafeHappImport(happUrl, origin) : false
  return (
    <HappOpen
      happUrl={safe ? happUrl : ""}
      subscriptionUrl={subscription}
      missing={!safe}
    />
  )
}
