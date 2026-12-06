"use client"

import { HorizonMark } from "@/components/brand/identity"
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

      <p className="rule">{t.friends.rule}</p>

      <div className="invite-ticket">
      <div className="code-block">
        <HorizonMark size={76} />
        <p className="label">{t.friends.code}</p>
        <p className="code-value">{code}</p>
      </div>
      <div className="code-actions">
        <button type="button" className="code-action" data-copied={copied || undefined} onClick={onCopy}>
          {copied ? t.friends.copied : t.friends.copy}
        </button>
        <button type="button" className="code-action glass-action" onClick={onShare}>
          {t.friends.share}
        </button>
      </div>
      </div>
      <p className="form-note" role={failed ? "alert" : undefined}>
        {failed ? t.friends.copyFailed : ""}
      </p>

      <dl className="readouts invite-metrics">
        <div><dt>{t.friends.invited}</dt><dd>{formatGroup(invited, locale)}</dd></div>
        <div><dt>{t.friends.days}</dt><dd>+{formatGroup(bonusDays, locale)}</dd></div>
      </dl>

      <div className="history">
        <p className="label">{t.friends.history}</p>
        {entries.length === 0 ? (
          <p className="history-empty">{t.friends.empty}</p>
        ) : (
          <ul className="ledger">
            {entries.map((entry) => (
              <li key={entry.id} className="ledger-row">
                <span>{formatDate(Date.parse(entry.at), locale)}</span>
                <span className="bonus num">+{entry.days} {locale === "ru" ? "дн." : "d"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
