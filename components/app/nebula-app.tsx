"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import { useHappLaunch } from "@/components/connect/use-happ-launch"
import { BrandPanel } from "@/components/app/brand-panel"
import { TabBar } from "@/components/app/tab-bar"
import { HorizonMark, Wordmark } from "@/components/brand/identity"
import {
  readAccount,
  refreshAccount,
  subscribeAccount,
  getServerAccount,
  type Account,
} from "@/lib/account"
import { FriendsScreen } from "@/components/screens/friends-screen"
import { HomeScreen, type HomeState } from "@/components/screens/home-screen"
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
  writeClipboard,
} from "@/lib/telegram"
import type { Preferences, TabId } from "@/lib/types"
import type { Copy } from "@/lib/i18n"

export function NebulaApp() {
  const prefs = useSyncExternalStore(
    subscribePreferences,
    readPreferences,
    getServerPreferences,
  )
  const client = useSyncExternalStore(subscribeNothing, getClientFlag, getServerFlag)
  const [tab, setTab] = useState<TabId>("home")
  const { opening, launch, reset } = useHappLaunch()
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

  const t = copy[prefs.locale]

  useEffect(() => {
    if (!client) return
    document.documentElement.lang = prefs.locale
  }, [client, prefs.locale])

  useTelegram(client)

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
    reset()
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
    launch(account.openUrl)
  }

  return (
    <div className="app-stage" data-opening={opening}>
      <BrandPanel lead={t.brand.lead} now={t.brand.now} section={t.nav[tab]} />
      <div className="app-column">
        <header className="app-header">
          <button
            type="button"
            className="brand-lockup"
            aria-label="NEBULA"
            onClick={() => selectTab("home")}
          >
            <HorizonMark />
            <Wordmark />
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
              daysLeft={account.phase === "ready" ? account.daysLeft : null}
              trafficRatio={account.phase === "ready" && account.trafficLimitBytes && account.trafficLimitBytes > 0
                ? Math.min(1, account.trafficUsedBytes / account.trafficLimitBytes) : null}
              devicesLabel={view.devicesLabel}
              trafficLabel={account.phase === "ready" ? view.trafficLabel : "—"}
              happLabel={view.happLabel}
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
              code={account.referralCode || prefs.referralCode}
              name={account.name}
              mode={account.mode}
              clients={account.clients}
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
  let state: HomeState = "none"
  let title = t.home.status.disconnected
  let note = t.home.noteNone
  let action = t.home.actionPlans
  let primary: HomePrimary = "plans"

  if (account.phase === "loading") {
    state = "loading"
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
    state = "opening"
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
    state = "ready"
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

  return {
    state,
    title,
    note,
    action,
    primary,
    planLabel,
    expiresLabel,
    devicesLabel,
    trafficLabel,
    happLabel: account.lastFetchAt ? formatDate(Date.parse(account.lastFetchAt), locale) : "—",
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

function useTelegram(hydrated: boolean) {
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
      applyTelegramChrome()
      return true
    }

    if (!boot()) {
      poll = window.setInterval(() => {
        if (stop) return
        if (boot()) window.clearInterval(poll)
      }, 250)
      giveUp = window.setTimeout(() => window.clearInterval(poll), 4000)
    }

    const onViewport = () => applyTelegramChrome()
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
  }, [hydrated])
}
