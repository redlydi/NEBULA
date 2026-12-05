import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement>

function iconProps(props: IconProps): IconProps {
  return {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    ...props,
  }
}

export function IconPlans(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M4 16.5h4.5" />
      <path d="M10.2 16.5V8.5" />
      <path d="M15.6 16.5V5.5" />
    </svg>
  )
}

export function IconFriends(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="7.5" cy="14" r="2.1" />
      <circle cx="16.5" cy="9.5" r="2.1" />
      <path d="M9.3 12.8c1.8-2.7 3.8-2.8 5.2-1.1" />
    </svg>
  )
}

export function IconSettings(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M4 8h16" />
      <circle cx="9" cy="8" r="2.1" />
      <path d="M4 16h16" />
      <circle cx="15" cy="16" r="2.1" />
    </svg>
  )
}

export function IconChevron(props: IconProps) {
  return (
    <svg {...iconProps({ width: 16, height: 16, ...props })}>
      <path d="M7 10l5 5 5-5" />
    </svg>
  )
}

export function IconChevronRight(props: IconProps) {
  return (
    <svg {...iconProps({ width: 16, height: 16, ...props })}>
      <path d="M9 6l5 6-5 6" />
    </svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <svg {...iconProps({ width: 18, height: 18, ...props })}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}
