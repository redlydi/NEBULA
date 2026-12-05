import { postJson } from "@/lib/api"

export type AccountClient = {
  agent: string
  at: string
}

export type AccountEntry = {
  id: string
  days: number
  note: string
  at: string
}

export type Account = {
  phase: "loading" | "ready" | "error"
  reason: string
  mode: "" | "telegram" | "development"
  name: string
  referralCode: string
  botUsername: string
  planId: string
  planStatus: string
  endsAt: string
  daysLeft: number | null
  trafficUsedBytes: number
  trafficLimitBytes: number | null
  deviceLimit: number
  access: "none" | "active" | "expired" | "unconfigured"
  serversConfigured: boolean
  subscriptionUrl: string
  openUrl: string
  devicesSeen: number
  lastFetchAt: string
  clients: AccountClient[]
  invited: number
  bonusDays: number
  entries: AccountEntry[]
}

type AccountResponse = {
  ok?: boolean
  reason?: string
  account?: {
    mode?: "telegram" | "development"
    user?: { name?: string; referralCode?: string }
    subscription?: {
      planId?: string
      status?: string
      endsAt?: string
      trafficUsedBytes?: number
      trafficLimitBytes?: number | null
      deviceLimit?: number
    } | null
    access?: {
      state?: Account["access"]
      serversConfigured?: boolean
      subscriptionUrl?: string | null
      openUrl?: string | null
      devicesSeen?: number
      lastFetchAt?: string | null
      clients?: AccountClient[]
    }
    referral?: { invited?: number; bonusDays?: number; entries?: AccountEntry[] }
    botUsername?: string
  }
}

const empty: Account = {
  phase: "loading",
  reason: "",
  mode: "",
  name: "",
  referralCode: "",
  botUsername: "",
  planId: "",
  planStatus: "",
  endsAt: "",
  daysLeft: null,
  trafficUsedBytes: 0,
  trafficLimitBytes: null,
  deviceLimit: 0,
  access: "none",
  serversConfigured: false,
  subscriptionUrl: "",
  openUrl: "",
  devicesSeen: 0,
  lastFetchAt: "",
  clients: [],
  invited: 0,
  bonusDays: 0,
  entries: [],
}

let snapshot: Account = empty
const listeners = new Set<() => void>()

function daysRemaining(endsAt: string) {
  if (!endsAt) return null
  const ms = Date.parse(endsAt) - Date.now()
  if (!Number.isFinite(ms)) return null
  return Math.max(0, Math.ceil(ms / 86_400_000))
}

function emit(next: Account) {
  snapshot = next
  for (const listener of listeners) listener()
}

function mapAccount(payload: AccountResponse, previous: Account): Account {
  if (!payload.ok || !payload.account) {
    return { ...previous, phase: "error", reason: payload.reason ?? "invalid" }
  }
  const account = payload.account
  return {
    phase: "ready",
    reason: "",
    mode: account.mode ?? "",
    name: account.user?.name ?? "",
    referralCode: account.user?.referralCode ?? "",
    botUsername: account.botUsername ?? "",
    planId: account.subscription?.planId ?? "",
    planStatus: account.subscription?.status ?? "",
    endsAt: account.subscription?.endsAt ?? "",
    daysLeft: daysRemaining(account.subscription?.endsAt ?? ""),
    trafficUsedBytes: account.subscription?.trafficUsedBytes ?? 0,
    trafficLimitBytes: account.subscription?.trafficLimitBytes ?? null,
    deviceLimit: account.subscription?.deviceLimit ?? 0,
    access: account.access?.state ?? "none",
    serversConfigured: account.access?.serversConfigured ?? false,
    subscriptionUrl: account.access?.subscriptionUrl ?? "",
    openUrl: account.access?.openUrl ?? "",
    devicesSeen: account.access?.devicesSeen ?? 0,
    lastFetchAt: account.access?.lastFetchAt ?? "",
    clients: account.access?.clients ?? [],
    invited: account.referral?.invited ?? 0,
    bonusDays: account.referral?.bonusDays ?? 0,
    entries: account.referral?.entries ?? [],
  }
}

export function readAccount() {
  return snapshot
}

export function getServerAccount() {
  return empty
}

export function subscribeAccount(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export async function refreshAccount() {
  try {
    const response = await postJson<AccountResponse>("/api/session")
    emit(mapAccount(response.body, snapshot))
  } catch {
    emit({ ...snapshot, phase: "error", reason: "network" })
  }
}

export async function reissueAccount() {
  const response = await postJson<AccountResponse>("/api/access/reissue")
  emit(mapAccount(response.body, snapshot))
  return response.ok
}
