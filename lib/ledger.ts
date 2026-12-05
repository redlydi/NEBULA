export type LedgerEntry = {
  id: string
  at: number
  days: number
  note: string
}

/** Days granted when an invited person pays for a plan. */
export const REFERRAL_BONUS_DAYS = 14

/**
 * Invite ledger is not connected. The screen reads this list; it is empty
 * until a real ledger is wired to the same shape.
 */
export function readLedger(): LedgerEntry[] {
  return []
}

export function ledgerSummary(entries: readonly LedgerEntry[]) {
  return {
    invited: entries.length,
    days: entries.reduce((sum, entry) => sum + entry.days, 0),
  }
}
