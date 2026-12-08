export const HORIZON_MARK = "M183 0H322L108 217V366L129 391L381 143V3L554 174V379L377 560H238L448 356V198L186 457V560L6 380V175Z"

export function HorizonMark({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 560 560" className="horizon-mark">
      <path d={HORIZON_MARK} fill="currentColor" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <svg width="106" height="19" viewBox="0 0 118 22" aria-hidden="true" className="brand-word">
      <path stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinejoin="bevel"
        d="M2 20V2l14 18V2 M34 2H23v18h12M23 11h9 M42 20V2h8q9 0 4 8l-3 1h-9m9 0q8 0 6 6-1 3-6 3H42 M64 2v12q0 6 6 6t6-6V2 M85 2v18h11 M101 20l7-18h2l7 18m-14-6h12" />
    </svg>
  )
}
