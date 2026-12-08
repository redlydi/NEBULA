"use client"

import { documents } from "@/lib/legal"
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
import type { Locale } from "@/lib/types"
import { formatDate } from "@/lib/format"
import { haptic, writeClipboard } from "@/lib/telegram"

type SheetId = "support" | "faq" | "about" | "guide" | "devices" | null

export function SettingsScreen({
  t,
  locale,
  code,
  name,
  mode,
  clients,
  onLocale,
}: {
  t: Copy
  locale: Locale
  code: string
  name: string
  mode: "" | "telegram" | "development"
  clients: AccountClient[]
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
        <p className="label">{t.settings.account}</p>
        <div className="setting-list">
          <div className="account-summary">
            <span aria-hidden="true" className="account-initial">{name?.slice(0, 1).toUpperCase() || "N"}</span>
            <div><strong>{name || "NEBULA"}</strong>
              <p className="caption">{mode === "telegram" ? "Telegram" : t.settings.local}</p>
            </div>
          </div>
          <SettingRow icon="guide" label={t.settings.guide} onClick={() => openSheet("guide")} />
          <SettingRow icon="devices" label={t.settings.devices} onClick={() => openSheet("devices")} />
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
        <p className="label">{t.settings.help}</p>
        <div className="setting-list">
          <SettingRow icon="support" label={t.settings.support} onClick={() => openSheet("support")} />
          <SettingRow icon="faq" label={t.settings.faq} onClick={() => openSheet("faq")} />
          <SettingRow icon="about" label={t.settings.about} onClick={() => openSheet("about")} />
        </div>
      </div>

      <section className="setting-group">
        <h2 className="label">{documents[locale].documents}</h2>
        <div className="setting-list">
          {(["privacy", "terms"] as const).map(id => (
            <a key={id} className="setting-row" href={`/legal/${id}${locale === "en" ? "-en" : ""}`}>
              {documents[locale][id].title}<IconChevronRight />
            </a>
          ))}
        </div>
      </section>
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
                {sheet === "about" ? (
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

const settingPaths = {
  guide: "M4 13h8m-3-3 3 3-3 3M5 8V5h14v14H5v-2",
  devices: "M4 5h16v10H4zm5 14h6m-3-4v4",
  support: "M5 13v-2a7 7 0 0 1 14 0v5h-3v-4h3M5 12h3v4H5v-4m14 4v3h-5",
  faq: "M4 5h16v11H9l-5 3V5zm4 5h8m-8 3h5",
  about: "M12 3 21 12l-9 9-9-9zm0 7v5m0-7v.1",
  privacy: "M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3zm-3 9 2 2 4-4",
  terms: "M6 3h8l4 4v14H6zm8 0v5h4M9 12h6m-6 4h6",
}

function SettingRow({ icon, label, onClick }: {
  icon: keyof typeof settingPaths
  label: string
  onClick: () => void
}) {
  return (
    <button type="button" className="setting-row" onClick={onClick}>
      <svg className="setting-icon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={settingPaths[icon]} /></svg>
      <span>{label}</span>
      <IconChevronRight />
    </button>
  )
}
