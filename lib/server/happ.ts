const SHARE_LINK = /^(vless|vmess|trojan|ss|socks|hysteria2|hy2):\/\/\S+$/i

export function readShareLinks(raw: string | undefined) {
  if (!raw) return []
  const links: string[] = []
  for (const line of raw.split(/\r?\n/)) {
    const value = line.trim()
    if (SHARE_LINK.test(value)) links.push(value)
  }
  return links
}

export function subscriptionUrl(origin: string, token: string, fallback: string) {
  const base = `${origin}/sub/${token}`
  if (!fallback) return `${base}#NEBULA`
  return `${base}#NEBULA?fallback-url=${encodeURIComponent(fallback)}`
}

/** Happ import. The payload is the plain subscription URL, not base64. */
export function happImportLink(url: string) {
  return `happ://add/${url}`
}

export function isSafeHappImport(value: string, origin: string) {
  const prefix = `happ://add/${origin}/sub/`
  return value.startsWith(prefix) && !value.includes(" ")
}

type DocumentInput = {
  title: string
  announce: string
  supportUrl: string
  webPageUrl: string
  upload: number
  download: number
  total: number
  expire: number
  links: string[]
  intervalHours?: number
}

export function subscriptionDocument(input: DocumentInput) {
  const title = input.title.slice(0, 25)
  const announce = Buffer.from(input.announce.slice(0, 200), "utf8").toString("base64")
  const headers: Record<string, string> = {
    "content-type": "text/plain; charset=utf-8",
    "content-disposition": 'attachment; filename="nebula"',
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
    "x-robots-tag": "noindex",
    "profile-title": title,
    "profile-update-interval": String(input.intervalHours ?? 1),
    "subscription-userinfo": `upload=${input.upload}; download=${input.download}; total=${input.total}; expire=${input.expire}`,
    announce: `base64:${announce}`,
  }
  if (input.supportUrl) headers["support-url"] = input.supportUrl
  if (input.webPageUrl) headers["profile-web-page-url"] = input.webPageUrl

  const lines = [
    `#profile-title: ${title}`,
    `#profile-update-interval: ${input.intervalHours ?? 1}`,
    `#subscription-userinfo: upload=${input.upload}; download=${input.download}; total=${input.total}; expire=${input.expire}`,
    `#announce: base64:${announce}`,
  ]
  if (input.supportUrl) lines.push(`#support-url: ${input.supportUrl}`)
  if (input.webPageUrl) lines.push(`#profile-web-page-url: ${input.webPageUrl}`)
  lines.push(...input.links)
  return { headers, body: `${lines.join("\n")}\n` }
}

export function linkHost(link: string) {
  try {
    const url = new URL(link)
    if (!url.hostname || !url.port) return null
    return { host: url.hostname, port: Number(url.port) }
  } catch {
    return null
  }
}
