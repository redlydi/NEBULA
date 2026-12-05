export const THEME_MODES = ["light", "dark", "system"] as const
export type ThemeMode = (typeof THEME_MODES)[number]
export type ResolvedTheme = "light" | "dark"

export const LOCALES = ["ru", "en"] as const
export type Locale = (typeof LOCALES)[number]

export const TABS = ["home", "pricing", "friends", "settings"] as const
export type TabId = (typeof TABS)[number]

export const CONNECTION_STATES = [
  "disconnected",
  "connecting",
  "connected",
  "reconnecting",
  "error",
] as const
export type ConnectionState = (typeof CONNECTION_STATES)[number]

export const PERIODS = ["month", "quarter", "year"] as const
export type Period = (typeof PERIODS)[number]

export const PLAN_IDS = ["basic", "pair", "family"] as const
export type PlanId = (typeof PLAN_IDS)[number]

export type SessionSnapshot = {
  state: "disconnected" | "connected" | "error"
  startedAt: number | null
  frozenMs: number | null
}

export type Preferences = {
  theme: ThemeMode
  locale: Locale
  referralCode: string
  session: SessionSnapshot
}
