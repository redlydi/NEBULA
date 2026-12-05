import { Mark } from "@/components/brand/mark"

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
        <Mark size={84} title="NEBULA" />
        <p className="brand-name">NEBULA</p>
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
