"use client"

import { useState } from "react"
import { IconChevron, IconChevronRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { reissueAccount, type AccountClient } from "@/lib/account"
import type { Copy } from "@/lib/i18n"
import type { Locale, ThemeMode } from "@/lib/types"
import { formatDate } from "@/lib/format"
import { haptic, writeClipboard } from "@/lib/telegram"

type SheetId = "support" | "faq" | "about" | "privacy" | "terms" | "guide" | "devices" | null

export function SettingsScreen({
  t,
  locale,
  theme,
  code,
  name,
  mode,
  clients,
  onTheme,
  onLocale,
}: {
  t: Copy
  locale: Locale
  theme: ThemeMode
  code: string
  name: string
  mode: "" | "telegram" | "development"
  clients: AccountClient[]
  onTheme: (theme: ThemeMode) => void
  onLocale: (locale: Locale) => void
}) {
  const [sheet, setSheet] = useState<SheetId>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<string | null>(t.faq.items[0]?.id ?? null)
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const [reissued, setReissued] = useState(false)

  function openSheet(id: Exclude<SheetId, null>) {
    setSheet(id)
    setSheetOpen(true)
    setCopied(false)
    setFailed(false)
    if (id === "faq") setOpenFaq(t.faq.items[0]?.id ?? null)
  }

  const themes: { id: ThemeMode; label: string }[] = [
    { id: "light", label: t.settings.light },
    { id: "dark", label: t.settings.dark },
    { id: "system", label: t.settings.system },
  ]
  const languages: { id: Locale; label: string }[] = [
    { id: "ru", label: t.settings.ru },
    { id: "en", label: t.settings.en },
  ]

  const sheetCopy =
    sheet === "support"
      ? t.support
      : sheet === "faq"
        ? t.faq
        : sheet === "about"
          ? t.about
          : sheet === "privacy"
            ? t.privacy
            : sheet === "terms"
              ? t.terms
              : sheet === "guide"
                ? t.guide
                : sheet === "devices"
                  ? { title: t.settings.devices, intro: t.home.noteActive }
                  : null

  async function copySupport() {
    const text = `NEBULA\n${t.friends.code}: ${code}\n${t.settings.account}: ${name || t.settings.local}`
    const ok = await writeClipboard(text)
    setCopied(ok)
    setFailed(!ok)
    haptic(ok ? "success" : "error")
  }

  return (
    <section className="settings">
      <h1 className="h1">{t.settings.title}</h1>

      <div className="setting-group">
        <p className="label" id="theme-label">
          {t.settings.theme}
        </p>
        <div className="segmented" role="radiogroup" aria-labelledby="theme-label">
          {themes.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={theme === item.id}
              onClick={() => {
                onTheme(item.id)
                haptic("select")
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-group">
        <p className="label" id="lang-label">
          {t.settings.language}
        </p>
        <div className="segmented" role="radiogroup" aria-labelledby="lang-label">
          {languages.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={locale === item.id}
              onClick={() => {
                onLocale(item.id)
                haptic("select")
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-group">
        <p className="label">{t.settings.account}</p>
        <div className="setting-list">
          <div className="setting-row">
            <span>{name || t.settings.local}</span>
            <span className="caption">{mode === "telegram" ? "Telegram" : t.settings.local}</span>
          </div>
          <SettingRow label={t.settings.guide} onClick={() => openSheet("guide")} />
          <SettingRow label={t.settings.devices} onClick={() => openSheet("devices")} />
        </div>
      </div>

      <div className="setting-group">
        <p className="label">{t.settings.help}</p>
        <div className="setting-list">
          <SettingRow label={t.settings.support} onClick={() => openSheet("support")} />
          <SettingRow label={t.settings.faq} onClick={() => openSheet("faq")} />
          <SettingRow label={t.settings.about} onClick={() => openSheet("about")} />
          <SettingRow label={t.settings.privacy} onClick={() => openSheet("privacy")} />
          <SettingRow label={t.settings.terms} onClick={() => openSheet("terms")} />
        </div>
      </div>

      <Dialog
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open)
          if (!open) {
            setCopied(false)
            setFailed(false)
          }
        }}
        onOpenChangeComplete={(open) => {
          if (!open) setSheet(null)
        }}
      >
        <DialogContent closeLabel={t.settings.close}>
          {sheetCopy ? (
            <>
              <DialogTitle>{sheetCopy.title}</DialogTitle>
              <div className="sheet-body">
                <DialogDescription>{sheetCopy.intro}</DialogDescription>
                {sheet === "support" ? (
                  <>
                    <p className="legal-copy">{t.support.body}</p>
                    <Button type="button" size="lg" className="pay" onClick={copySupport}>
                      {copied ? t.support.copied : t.support.copy}
                    </Button>
                    <p className="form-note" role={failed ? "alert" : undefined}>
                      {failed ? t.support.failed : ""}
                    </p>
                  </>
                ) : null}
                {sheet === "faq" ? (
                  <div className="faq">
                    {t.faq.items.map((item) => {
                      const open = openFaq === item.id
                      return (
                        <div className="faq-item" key={item.id}>
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => setOpenFaq(open ? null : item.id)}
                          >
                            <span>{item.q}</span>
                            <IconChevron className="faq-chevron" />
                          </button>
                          {open ? <p>{item.a}</p> : null}
                        </div>
                      )
                    })}
                  </div>
                ) : null}
                {sheet === "guide" && "steps" in sheetCopy ? (
                  <>
                    <ol className="guide-steps">
                      {t.guide.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <p className="caption">{t.settings.reissueWarn}</p>
                    <Button
                      type="button"
                      size="lg"
                      className="pay"
                      onClick={() => {
                        void reissueAccount().then((ok) => {
                          setReissued(ok)
                          setFailed(!ok)
                          haptic(ok ? "success" : "error")
                        })
                      }}
                    >
                      {reissued ? t.settings.reissued : t.settings.reissue}
                    </Button>
                  </>
                ) : null}
                {sheet === "devices" ? (
                  clients.length === 0 ? (
                    <p className="legal-copy">{t.settings.deviceEmpty}</p>
                  ) : (
                    <ul className="ledger">
                      {clients.map((client) => (
                        <li key={`${client.agent}-${client.at}`} className="ledger-row">
                          <span>{client.agent}</span>
                          <span>{formatDate(Date.parse(client.at), locale)}</span>
                        </li>
                      ))}
                    </ul>
                  )
                ) : null}
                {sheet === "about" || sheet === "privacy" || sheet === "terms" ? (
                  <div className="legal">
                    {sheetCopy && "paragraphs" in sheetCopy
                      ? sheetCopy.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))
                      : null}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  )
}

function SettingRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="setting-row" onClick={onClick}>
      <span>{label}</span>
      <IconChevronRight />
    </button>
  )
}
