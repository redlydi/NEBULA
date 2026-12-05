import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-[8px] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-base text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus-visible:border-[var(--blue)] disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
