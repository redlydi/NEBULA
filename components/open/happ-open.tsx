"use client"

import { useState } from "react"
import { HAPP_INSTALL } from "@/lib/happ-install"
import { writeClipboard } from "@/lib/telegram"

export function HappOpen({
  happUrl,
  subscriptionUrl,
  missing,
}: {
  happUrl: string
  subscriptionUrl: string
  missing: boolean
}) {
  const [copied, setCopied] = useState(false)

  function openHapp() {
    if (!happUrl.startsWith("happ://add/http")) return
    window.location.href = happUrl
  }

  async function copy() {
    const ok = await writeClipboard(subscriptionUrl)
    setCopied(ok)
    if (ok) window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <main className="handoff">
      <div className="handoff-card">
        <p className="label">NEBULA</p>
        <h1 className="h1">Открыть в Happ</h1>
        <p className="plan-line">
          Эта страница только импортирует подписку. Туннель включается уже в Happ.
        </p>
        {missing ? (
          <p className="form-note" role="alert">
            Ссылка недействительна. Откройте NEBULA и выпустите доступ заново.
          </p>
        ) : (
          <>
            <button type="button" className="handoff-primary" onClick={openHapp}>
              Добавить в Happ
            </button>
            <button type="button" className="handoff-quiet" onClick={copy}>
              {copied ? "Ссылка скопирована" : "Скопировать адрес подписки"}
            </button>
            <p className="caption">
              Если Happ не открылся, установите его и вставьте адрес вручную. После переустановки
              используйте ту же ссылку, пока её не перевыпустят.
            </p>
          </>
        )}
        <ul className="handoff-links">
          {HAPP_INSTALL.map((item) => (
            <li key={item.id}>
              <a href={item.href} rel="noreferrer">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
