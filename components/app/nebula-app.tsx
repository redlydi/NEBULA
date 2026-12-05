"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import { BrandPanel } from "@/components/app/brand-panel"
import { TabBar } from "@/components/app/tab-bar"
import { Mark } from "@/components/brand/mark"
import {
  readAccount,
  refreshAccount,
  subscribeAccount,
  getServerAccount,
  type Account,
} from "@/lib/account"
import { FriendsScreen } from "@/components/screens/friends-screen"
import { HomeScreen } from "@/components/screens/home-screen"
import { PricingScreen } from "@/components/screens/pricing-screen"
import { SettingsScreen } from "@/components/screens/settings-screen"
import { copy } from "@/lib/i18n"
import {
  getServerPreferences,
  readPreferences,
  subscribePreferences,
  writePreferences,
} from "@/lib/preferences"
import { formatDate, formatGroup } from "@/lib/format"
import {
  applyTelegramChrome,
  getTelegram,
  haptic,
  openHttps,
  writeClipboard,
} from "@/lib/telegram"
import type { ConnectionState, Preferences, ResolvedTheme, TabId, ThemeMode } from "@/lib/types"
import type { Copy } from "@/lib/i18n"

export function NebulaApp() {
  const prefs = useSyncExternalStore(
    subscribePreferences,
    readPreferences,
    getServerPreferences,
  )
  const client = useSyncExternalStore(subscribeNothing, getClientFlag, getServerFlag)
  const [tab, setTab] = useState<TabId>("home")
  const [opening, setOpening] = useState(false)
  const [copied, setCopied] = useState(false)
  const account = useSyncExternalStore(subscribeAccount, readAccount, getServerAccount)
  const keyboard = useKeyboardOpen()

  const updatePrefs = useCallback((patch: Partial<Preferences>) => {
    const current = readPreferences()
    writePreferences({
      ...current,
      ...patch,
      session: patch.session ?? current.session,
    })
  }, [])

  const resolved = useResolvedTheme(prefs.theme, client)
  const t = copy[prefs.locale]

  useEffect(() => {
    if (!client) return
    document.documentElement.lang = prefs.locale
  }, [client, prefs.locale])

  useTelegram(resolved, client)

  useEffect(() => {
    if (!client) return
    void refreshAccount()
    const onReturn = () => {
      if (document.visibilityState === "visible") void refreshAccount()
    }
    document.addEventListener("visibilitychange", onReturn)
    return () => document.removeEventListener("visibilitychange", onReturn)
  }, [client])

  useEffect(() => {
    if (!keyboard) return
    const node = document.activeElement
    if (!(node instanceof HTMLElement)) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    node.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" })
  }, [keyboard])

  const view = homeView(t, account, opening, prefs.locale)

  function selectTab(next: TabId) {
    if (next === tab) return
    setTab(next)
    haptic("select")
  }

  function onOrb(primary: HomePrimary) {
    if (primary === "plans") {
      selectTab("pricing")
      return
    }
    if (primary === "refresh") {
      void refreshAccount()
      return
    }
    if (!account.openUrl) return
    setOpening(true)
    openHttps(account.openUrl)
    haptic("light")
    window.setTimeout(() => setOpening(false), 900)
  }

  return (
    <div className="app-stage" data-theme={resolved}>
      <BrandPanel lead={t.brand.lead} now={t.brand.now} section={t.nav[tab]} />
      <div className="app-column">
        <header className="app-header">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => selectTab("home")}
          >
            <Mark size={22} />
            <span className="wordmark">NEBULA</span>
          </button>
        </header>
        <main className="app-main screen-in" key={tab} data-screen={tab}>
          {tab === "home" ? (
            <HomeScreen
              t={t}
              locale={prefs.locale}
              state={view.state}
              canOpen={view.primary === "open" && Boolean(account.openUrl) && !opening}
              title={view.title}
              note={view.note}
              action={view.action}
              planLabel={view.planLabel}
              expiresLabel={view.expiresLabel}
              devicesLabel={view.devicesLabel}
              trafficLabel={account.phase === "ready" ? view.trafficLabel : "—"}
              happLabel={view.happLabel}
              channelLabel={view.channelLabel}
              copied={copied}
              canCopy={Boolean(account.subscriptionUrl)}
              onOrb={() => onOrb(view.primary)}
              onChoosePlan={() => selectTab("pricing")}
              onCopy={() => {
                if (!account.subscriptionUrl) return
                void writeClipboard(account.subscriptionUrl).then((ok) => {
                  setCopied(ok)
                  haptic(ok ? "success" : "error")
                  if (ok) window.setTimeout(() => setCopied(false), 1600)
                })
              }}
            />
          ) : null}
          {tab === "pricing" ? <PricingScreen t={t} locale={prefs.locale} /> : null}
          {tab === "friends" ? (
            <FriendsScreen
              t={t}
              locale={prefs.locale}
              code={account.referralCode || prefs.referralCode}
              invited={account.invited}
              bonusDays={account.bonusDays}
              entries={account.entries}
              shareUrl={
                account.botUsername
                  ? `https://t.me/${account.botUsername}?start=ref_${account.referralCode || prefs.referralCode}`
                  : ""
              }
            />
          ) : null}
          {tab === "settings" ? (
            <SettingsScreen
              t={t}
              locale={prefs.locale}
              theme={prefs.theme}
              code={account.referralCode || prefs.referralCode}
              name={account.name}
              mode={account.mode}
              clients={account.clients}
              onTheme={(theme) => updatePrefs({ theme })}
              onLocale={(locale) => updatePrefs({ locale })}
            />
          ) : null}
        </main>
        <TabBar tab={tab} hidden={keyboard} labels={t.nav} onChange={selectTab} />
      </div>
    </div>
  )
}

type HomePrimary = "plans" | "open" | "refresh"

function homeView(t: Copy, account: Account, opening: boolean, locale: "ru" | "en") {
  let state: ConnectionState = "disconnected"
  let title = t.home.status.disconnected
  let note = t.home.noteNone
  let action = t.home.actionPlans
  let primary: HomePrimary = "plans"

  if (account.phase === "loading") {
    state = "reconnecting"
    title = t.home.status.reconnecting
    note = t.home.noteLoading
    action = t.home.actionWait
    primary = "refresh"
  } else if (account.phase === "error") {
    state = "error"
    title = t.home.status.error
    note = t.home.noteAuth
    action = t.home.actionRetry
    primary = "refresh"
  } else if (opening) {
    state = "connecting"
    title = t.home.status.connecting
    note = t.home.noteOpening
    action = t.home.actionWait
    primary = "open"
  } else if (account.planStatus === "revoked") {
    state = "error"
    title = t.home.status.error
    note = t.home.noteRevoked
    action = t.home.actionRetry
    primary = "refresh"
  } else if (account.access === "expired") {
    state = "error"
    title = locale === "ru" ? "Подписка истекла" : "Subscription expired"
    note = t.home.noteExpired
    action = t.home.actionRenew
    primary = "plans"
  } else if (account.access === "unconfigured") {
    state = "error"
    title = t.home.status.connected
    note = t.home.noteServers
    action = t.home.actionOpen
    primary = "open"
  } else if (account.access === "active") {
    state = "connected"
    title = t.home.status.connected
    note = t.home.noteActive
    action = t.home.actionOpen
    primary = "open"
  }

  const planLabel = account.planId
    ? t.pricing.plans[account.planId as "basic" | "pair" | "family"].name
    : t.home.noPlan
  const expiresLabel = account.endsAt ? formatDate(Date.parse(account.endsAt), locale) : "—"
  const devicesLabel = account.deviceLimit
    ? `${formatGroup(account.devicesSeen, locale)} / ${formatGroup(account.deviceLimit, locale)}`
    : formatGroup(account.devicesSeen, locale)
  const used = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(account.trafficUsedBytes / 1_000_000_000)
  const trafficLabel =
    account.trafficLimitBytes === null
      ? `${used} ${t.home.gb}`
      : `${used} / ${formatGroup(Math.round(account.trafficLimitBytes / 1_000_000_000), locale)} ${t.home.gb}`
  const days = account.daysLeft === null ? "—" : formatGroup(account.daysLeft, locale)

  return {
    state,
    title,
    note,
    action,
    primary,
    days,
    planLabel,
    expiresLabel,
    devicesLabel,
    trafficLabel,
    happLabel: account.lastFetchAt ? formatDate(Date.parse(account.lastFetchAt), locale) : "—",
    channelLabel: account.access === "active" || account.access === "unconfigured" ? "Happ" : t.home.channelOff,
  }
}

function subscribeNothing() {
  return () => {}
}

function getClientFlag() {
  return true
}

function getServerFlag() {
  return false
}

function keyboardOpen() {
  const viewport = window.visualViewport
  if (!viewport) return false
  return window.innerHeight - viewport.height - viewport.offsetTop > 140
}

function subscribeKeyboard(onChange: () => void) {
  const viewport = window.visualViewport
  if (!viewport) return () => {}
  viewport.addEventListener("resize", onChange)
  viewport.addEventListener("scroll", onChange)
  return () => {
    viewport.removeEventListener("resize", onChange)
    viewport.removeEventListener("scroll", onChange)
  }
}

function useKeyboardOpen() {
  return useSyncExternalStore(subscribeKeyboard, keyboardOpen, getServerFlag)
}

function systemTheme(): ResolvedTheme {
  const telegram = getTelegram()
  if (telegram?.colorScheme) return telegram.colorScheme === "dark" ? "dark" : "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function subscribeSystem(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  media.addEventListener("change", onChange)
  let telegram = getTelegram()
  telegram?.onEvent?.("themeChanged", onChange)
  const onBoot = () => {
    telegram?.offEvent?.("themeChanged", onChange)
    telegram = getTelegram()
    telegram?.onEvent?.("themeChanged", onChange)
    onChange()
  }
  window.addEventListener("nebula-theme-source", onBoot)
  return () => {
    media.removeEventListener("change", onChange)
    window.removeEventListener("nebula-theme-source", onBoot)
    telegram?.offEvent?.("themeChanged", onChange)
  }
}

function useResolvedTheme(mode: ThemeMode, client: boolean): ResolvedTheme {
  const system = useSyncExternalStore(subscribeSystem, systemTheme, () => "dark" as const)
  const resolved: ResolvedTheme = mode === "system" ? system : mode

  useEffect(() => {
    if (!client) return
    const root = document.documentElement
    root.dataset.theme = resolved
    root.classList.toggle("dark", resolved === "dark")
    root.style.colorScheme = resolved
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", resolved === "dark" ? "#090B13" : "#F3F4F7")
  }, [client, resolved])

  return resolved
}

function useTelegram(theme: ResolvedTheme, hydrated: boolean) {
  useEffect(() => {
    if (!hydrated) return
    let stop = false
    let poll = 0
    let giveUp = 0

    const boot = () => {
      const app = getTelegram()
      if (!app) return false
      try {
        app.ready()
        app.expand()
      } catch {
        /* The bridge is optional outside Telegram. */
      }
      applyTelegramChrome(theme)
      window.dispatchEvent(new Event("nebula-theme-source"))
      return true
    }

    if (!boot()) {
      poll = window.setInterval(() => {
        if (stop) return
        if (boot()) window.clearInterval(poll)
      }, 250)
      giveUp = window.setTimeout(() => window.clearInterval(poll), 4000)
    }

    const onViewport = () => applyTelegramChrome(theme)
    const app = getTelegram()
    app?.onEvent?.("viewportChanged", onViewport)
    app?.onEvent?.("safeAreaChanged", onViewport)
    app?.onEvent?.("contentSafeAreaChanged", onViewport)

    return () => {
      stop = true
      window.clearInterval(poll)
      window.clearTimeout(giveUp)
      const current = getTelegram()
      current?.offEvent?.("viewportChanged", onViewport)
      current?.offEvent?.("safeAreaChanged", onViewport)
      current?.offEvent?.("contentSafeAreaChanged", onViewport)
    }
  }, [hydrated, theme])
}
