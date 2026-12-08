import Link from "next/link"
import { notFound } from "next/navigation"
import { documents } from "@/lib/legal"

export function generateStaticParams() {
  return ["privacy", "terms", "privacy-en", "terms-en"].map(document => ({ document }))
}

export default async function LegalPage({ params }: { params: Promise<{ document: string }> }) {
  const { document } = await params
  const english = document.endsWith("-en")
  const key = english ? document.slice(0, -3) : document
  if (key !== "privacy" && key !== "terms") notFound()
  const t = documents[english ? "en" : "ru"]
  const policy = t[key]
  const suffix = english ? "-en" : ""
  return (
    <main className="document-view" lang={english ? "en" : "ru"}>
      <article>
        <Link href="/">← {t.back}</Link>
        <nav aria-label={t.documents}>
          {(["privacy", "terms"] as const).map(id => (
            <Link key={id} href={`/legal/${id}${suffix}`} aria-current={id === key ? "page" : undefined}>{t[id].title}</Link>
          ))}
        </nav>
        <h1>{policy.title}</h1>
        <p className="caption">{t.revised}</p>
        {policy.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
      </article>
    </main>
  )
}
