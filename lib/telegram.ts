export type TelegramInsets = {
  top: number
  bottom: number
  left: number
  right: number
}

export type TelegramWebApp = {
  ready: () => void
  expand: () => void
  isVersionAtLeast?: (version: string) => boolean
  initData?: string
  colorScheme?: "light" | "dark"
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  setBottomBarColor?: (color: string) => void
  disableVerticalSwipes?: () => void
  openLink?: (url: string, options?: { try_instant_view?: boolean }) => void
  openTelegramLink?: (url: string) => void
  onEvent?: (event: string, handler: () => void) => void
  offEvent?: (event: string, handler: () => void) => void
  safeAreaInset?: TelegramInsets
  contentSafeAreaInset?: TelegramInsets
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void
    notificationOccurred: (type: "error" | "success" | "warning") => void
    selectionChanged: () => void
  }
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp }
  }
}

export function getTelegram() {
  if (typeof window === "undefined") return null
  return window.Telegram?.WebApp ?? null
}

function supports(app: TelegramWebApp, version: string) {
  try {
    return app.isVersionAtLeast?.(version) === true
  } catch {
    return false
  }
}

export function haptic(kind: "light" | "select" | "success" | "error") {
  const app = getTelegram()
  if (!app || !supports(app, "6.1")) return
  const feedback = app.HapticFeedback
  if (!feedback) return
  try {
    if (kind === "select") feedback.selectionChanged()
    else if (kind === "success") feedback.notificationOccurred("success")
    else if (kind === "error") feedback.notificationOccurred("error")
    else feedback.impactOccurred("light")
  } catch {
    /* Outside Telegram the haptic bridge can throw. */
  }
}

export function applyTelegramChrome(theme: "light" | "dark") {
  const app = getTelegram()
  if (!app) return
  const background = theme === "dark" ? "#090B13" : "#F3F4F7"
  try {
    if (supports(app, "6.1")) {
      app.setHeaderColor?.(background)
      app.setBackgroundColor?.(background)
    }
    if (supports(app, "7.10")) app.setBottomBarColor?.(background)
    if (supports(app, "7.7")) app.disableVerticalSwipes?.()
  } catch {
    /* Older clients only accept theme tokens. */
  }

  const top = app.contentSafeAreaInset?.top ?? app.safeAreaInset?.top
  const bottom = app.safeAreaInset?.bottom ?? app.contentSafeAreaInset?.bottom
  const root = document.documentElement
  if (typeof top === "number") root.style.setProperty("--safe-top", `${top}px`)
  if (typeof bottom === "number") {
    root.style.setProperty("--safe-bottom", `${bottom}px`)
  }
}

export function openHttps(url: string, sameWindow = false) {
  if (!/^https:\/\//.test(url)) return
  const app = getTelegram()
  if (app?.openLink && supports(app, "6.4")) {
    try {
      app.openLink(url)
      return
    } catch {
      /* Fall through to a normal window. */
    }
  }
  if (sameWindow) {
    window.location.assign(url)
    return
  }
  window.open(url, "_blank", "noopener,noreferrer")
}

export function openTelegram(url: string) {
  if (!url.startsWith("https://t.me/")) return
  const app = getTelegram()
  if (app?.openTelegramLink) {
    try {
      app.openTelegramLink(url)
      return
    } catch {
      /* Fall through. */
    }
  }
  openHttps(url)
}

export async function writeClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}
