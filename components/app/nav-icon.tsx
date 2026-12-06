import { HorizonMark } from "@/components/brand/identity"
import type { TabId } from "@/lib/types"

export function NavIcon({ id }: { id: TabId }) {
  if (id === "home") return <HorizonMark size={21} />
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {id === "pricing" && <><path d="m3 9 9-5 9 5-9 5z" /><path className="nav-shift" d="m3 14 9 5 9-5" /></>}
      {id === "friends" && <><path d="m6 16 6-10 6 10H6Z" /><circle cx="6" cy="16" r="2" /><circle cx="18" cy="16" r="2" /><circle className="nav-shift" cx="12" cy="6" r="2" /></>}
      {id === "settings" && <><path d="M4 7h16M4 17h16" /><path className="nav-shift" d="M8 4h3v6H8zM14 14h3v6h-3z" /></>}
    </svg>
  )
}
