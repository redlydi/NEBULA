import type {
  Locale,
  Preferences,
  SessionSnapshot,
  ThemeMode,
} from "@/lib/types"

export const PREFERENCES_KEY = "nebula.preferences.v1"

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

export const defaultSession = (): SessionSnapshot => ({
  state: "disconnected",
  startedAt: null,
  frozenMs: null,
})

const SERVER_PREFERENCES: Preferences = {
  theme: "dark",
  locale: "ru",
  referralCode: "",
  session: { state: "disconnected", startedAt: null, frozenMs: null },
}

export function defaultPreferences(): Preferences {
  return SERVER_PREFERENCES
}

export function getServerPreferences() {
  return SERVER_PREFERENCES
}

function createReferralCode() {
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join(
    "",
  )
}

function isTheme(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system"
}

function isLocale(value: unknown): value is Locale {
  return value === "ru" || value === "en"
}

function readSession(value: unknown): SessionSnapshot {
  if (!value || typeof value !== "object") return defaultSession()
  const raw = value as Partial<SessionSnapshot>
  const state =
    raw.state === "connected" || raw.state === "error" ? raw.state : "disconnected"
  const startedAt =
    typeof raw.startedAt === "number" && Number.isFinite(raw.startedAt)
      ? raw.startedAt
      : null
  const frozenMs =
    typeof raw.frozenMs === "number" && Number.isFinite(raw.frozenMs)
      ? Math.max(0, raw.frozenMs)
      : null
  if (state === "disconnected") return defaultSession()
  return { state, startedAt, frozenMs }
}

export function loadPreferences(): Preferences {
  const defaults = defaultPreferences()
  let parsed: Partial<Preferences> | null = null
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY)
    if (raw) parsed = JSON.parse(raw) as Partial<Preferences>
  } catch {
    parsed = null
  }

  const next: Preferences = {
    theme: isTheme(parsed?.theme) ? parsed.theme : defaults.theme,
    locale: isLocale(parsed?.locale) ? parsed.locale : defaults.locale,
    referralCode:
      typeof parsed?.referralCode === "string" && parsed.referralCode.length >= 4
        ? parsed.referralCode
        : createReferralCode(),
    session: readSession(parsed?.session),
  }

  if (next.session.startedAt && next.session.startedAt > Date.now() + 60_000) {
    next.session = defaultSession()
  }

  savePreferences(next)
  return next
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
  } catch {
    /* Private mode can reject storage. The session still works in memory. */
  }
}

type Listener = () => void

let memory: Preferences | null = null
const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) listener()
}

export function readPreferences() {
  if (memory) return memory
  if (typeof window === "undefined") return SERVER_PREFERENCES
  memory = loadPreferences()
  return memory
}

export function writePreferences(next: Preferences) {
  memory = next
  savePreferences(next)
  emit()
}

export function subscribePreferences(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
