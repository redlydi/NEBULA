import { cn } from "cn"

type MarkProps = {
  size?: number
  variant?: "color" | "mono" | "signal"
  spin?: boolean
  className?: string
  title?: string
}

/**
 * Orbital mark: a closed inner orbit around the core, and an open outer orbit
 * with the satellite sitting in the gap. The gap is the connection.
 */
export function Mark({
  size = 28,
  variant = "color",
  spin = false,
  className,
  title,
}: MarkProps) {
  const outer =
    variant === "signal"
      ? "var(--mark-outer)"
      : variant === "mono"
        ? "currentColor"
        : "var(--blue)"
  const inner =
    variant === "signal"
      ? "var(--mark-inner)"
      : variant === "mono"
        ? "currentColor"
        : "var(--violet)"
  const satellite =
    variant === "signal"
      ? "var(--mark-sat)"
      : variant === "mono"
        ? "currentColor"
        : "var(--cyan)"
  const core =
    variant === "signal"
      ? "var(--mark-core)"
      : variant === "mono"
        ? "currentColor"
        : "var(--text)"
  const micro = size <= 36 && !spin

  return (
    <svg
      width={size}
      height={size}
      viewBox={micro ? "0 0 24 24" : "0 0 64 64"}
      className={cn("mark", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {micro ? (
        <MicroMark outer={outer} inner={inner} core={core} satellite={satellite} />
      ) : (
        <FullMark
          outer={outer}
          inner={inner}
          satellite={satellite}
          core={core}
          spin={spin}
        />
      )}
    </svg>
  )
}

function FullMark({
  outer,
  inner,
  satellite,
  core,
  spin,
}: {
  outer: string
  inner: string
  satellite: string
  core: string
  spin: boolean
}) {
  return (
    <>
      <ellipse
        cx="32"
        cy="32"
        rx="13.2"
        ry="7.2"
        transform="rotate(-32 32 32)"
        fill="none"
        stroke={inner}
        strokeWidth="1.6"
      />
      <g className={spin ? "orbit-spin" : undefined}>
        <path
          d="M47.1 43.8 A22 10.6 20 1 1 51.2 32.7"
          fill="none"
          stroke={outer}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="52.7" cy="39.5" r="2.05" fill={satellite} />
      </g>
      <circle cx="32" cy="32" r="2.55" fill={core} />
    </>
  )
}

function MicroMark({
  outer,
  inner,
  core,
  satellite,
}: {
  outer: string
  inner: string
  core: string
  satellite: string
}) {
  return (
    <>
      <ellipse
        cx="12"
        cy="12"
        rx="4.95"
        ry="2.7"
        transform="rotate(-32 12 12)"
        fill="none"
        stroke={inner}
        strokeWidth="1.8"
      />
      <path
        d="M17.7 16.4 A8.25 4 20 1 1 19.2 12.3"
        fill="none"
        stroke={outer}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="19.8" cy="14.8" r="1.05" fill={satellite} />
      <circle cx="12" cy="12" r="1.2" fill={core} />
    </>
  )
}
