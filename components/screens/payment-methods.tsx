import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { documents } from "@/lib/legal"
import type { Locale } from "@/lib/types"

export function PaymentMethods({ open, onOpenChange, locale, summary, notice }: {
  open: boolean
  onOpenChange: (value: boolean) => void
  locale: Locale
  summary: string
  notice: string
}) {
  const ru = locale === "ru"
  const suffix = ru ? "" : "-en"
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={ru ? "Закрыть" : "Close"}>
        <DialogTitle>{ru ? "Способы оплаты" : "Payment methods"}</DialogTitle>
        <DialogDescription>{summary}</DialogDescription>
        <ul className="method-list">
          <li>
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffce69" stroke="#ffe8aa" strokeLinejoin="round" d="m16 2 4.5 9 10 1.6-7.2 7 1.7 10L16 25l-9 4.6 1.7-10-7.2-7L11.5 11z" /></svg>
            <div><strong>Telegram Stars</strong><small>{ru ? "Цифровая подписка в Telegram" : "Digital subscription in Telegram"}</small></div>
          </li>
          <li>
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#9864dc" d="M5 2 14 9 10 15 5 11z"/><path fill="#6aca62" d="m14 9 10-6v9l-10 6z"/><path fill="#168ccc" d="m5 11 9 7v12l-9-8z"/><path fill="#ffc540" d="m14 18 10-6 6 4-16 10z"/></svg>
            <div><strong>{ru ? "СБП" : "SBP"}</strong><small>{ru ? "Недоступно для этой покупки" : "Unavailable for this purchase"}</small></div>
          </li>
        </ul>
        <p>{notice}</p>
        <nav className="document-links" aria-label={documents[locale].documents}>
          <a href={`/legal/terms${suffix}`}>{documents[locale].terms.title}</a>
          <a href={`/legal/privacy${suffix}`}>{documents[locale].privacy.title}</a>
        </nav>
      </DialogContent>
    </Dialog>
  )
}
