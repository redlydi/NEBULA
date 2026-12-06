import { HorizonMark, Wordmark } from "@/components/brand/identity"

export function BrandPanel({
  lead,
  now,
  section,
}: {
  lead: string
  now: string
  section: string
}) {
  return (
    <aside className="brand-panel">
      <div>
        <HorizonMark size={58} />
        <p className="brand-name" aria-label="NEBULA"><Wordmark /></p>
        <p className="label brand-vpn">VPN</p>
      </div>
      <p className="brand-lead">{lead}</p>
      <div>
        <p className="label">{now}</p>
        <p className="brand-section">{section}</p>
      </div>
    </aside>
  )
}
