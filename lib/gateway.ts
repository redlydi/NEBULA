export type ProbeResult =
  | { ok: true; endpoint: string | null; protocol: string | null }
  | { ok: false; reason: "unconfigured" | "unreachable" }

/**
 * Optional tunnel gateway. When NEXT_PUBLIC_NEBULA_GATEWAY is unset, the node
 * check fails honestly and the on-device session stays local.
 */
export async function probeGateway(signal?: AbortSignal): Promise<ProbeResult> {
  const url = process.env.NEXT_PUBLIC_NEBULA_GATEWAY
  if (!url) return { ok: false, reason: "unconfigured" }

  try {
    const response = await fetch(url, {
      method: "GET",
      signal,
      headers: { accept: "application/json" },
      cache: "no-store",
    })
    if (!response.ok) return { ok: false, reason: "unreachable" }
    const data = (await response.json()) as {
      endpoint?: unknown
      protocol?: unknown
    }
    return {
      ok: true,
      endpoint: typeof data.endpoint === "string" ? data.endpoint : null,
      protocol: typeof data.protocol === "string" ? data.protocol : null,
    }
  } catch {
    return { ok: false, reason: "unreachable" }
  }
}
