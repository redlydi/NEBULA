"use client"

import { useState } from "react"
import { formatDate, formatGroup } from "@/lib/format"
import { fill, type Copy } from "@/lib/i18n"
import type { AccountEntry } from "@/lib/account"
import type { Locale } from "@/lib/types"
import { getTelegram, haptic, writeClipboard } from "@/lib/telegram"

export function FriendsScreen({
  t,
  locale,
  code,
  invited,
  bonusDays,
  entries,
  shareUrl,
}: {
  t: Copy
  locale: Locale
  code: string
  invited: number
  bonusDays: number
  entries: AccountEntry[]
  shareUrl: string
}) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  async function onCopy() {
    const ok = await writeClipboard(code)
    setFailed(!ok)
    setCopied(ok)
    haptic(ok ? "success" : "error")
    if (ok) window.setTimeout(() => setCopied(false), 1600)
  }

  async function onShare() {
    const text = shareUrl
      ? `${fill(t.friends.shareText, code)} ${shareUrl}`
      : fill(t.friends.shareText, code)
    const telegram = getTelegram()
    if (telegram?.openTelegramLink) {
      telegram.openTelegramLink(
        `https://t.me/share/url?text=${encodeURIComponent(text)}`,
      )
      haptic("light")
      return
    }
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text })
        haptic("success")
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }
    await onCopy()
  }

  return (
    <section className="friends">
      <h1 className="h1">{t.friends.title}</h1>

      <div className="friend-stats">
        <p className="stat-value num">{formatGroup(invited, locale)}</p>
        <p className="caption">{t.friends.invited}</p>
        <p className="stat-value stat-secondary num">
          {formatGroup(bonusDays, locale)}
        </p>
        <p className="caption">{t.friends.days}</p>
      </div>

      <p className="rule">{t.friends.rule}</p>

      <div className="code-block">
        <p className="label">{t.friends.code}</p>
        <p className="code-value">{code}</p>
      </div>
      <div className="code-actions">
        <button type="button" className="code-action" data-copied={copied || undefined} onClick={onCopy}>
          {copied ? t.friends.copied : t.friends.copy}
        </button>
        <button type="button" className="code-action" onClick={onShare}>
          {t.friends.share}
        </button>
      </div>
      <p className="form-note" role={failed ? "alert" : undefined}>
        {failed ? t.friends.copyFailed : ""}
      </p>

      <div className="history">
        <p className="label">{t.friends.history}</p>
        {entries.length === 0 ? (
          <p className="history-empty">{t.friends.empty}</p>
        ) : (
          <ul className="ledger">
            {entries.map((entry) => (
              <li key={entry.id} className="ledger-row">
                <span>{formatDate(Date.parse(entry.at), locale)}</span>
                <span className="num">+{entry.days}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
