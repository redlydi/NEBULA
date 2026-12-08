import { HORIZON_MARK } from "./identity"

type MarkProps = {
  size?: number
  variant?: "color" | "mono" | "signal"
  spin?: boolean
  className?: string
  title?: string
}

export function Mark({ size = 28, variant = "color", spin, className, title }: MarkProps) {
  const fill = variant === "color" ? "var(--blue)" : "currentColor"
  return (
    <svg width={size} height={size} viewBox="0 0 560 560" className={className}
      role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path className={spin ? "orbit-spin" : undefined} d={HORIZON_MARK} fill={fill} />
    </svg>
  )
}
