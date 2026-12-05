import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-transparent text-[15px] font-semibold whitespace-nowrap outline-none select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--blue)] disabled:pointer-events-none [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--blue)] text-[var(--on-blue)] hover:bg-[var(--blue-press)] active:bg-[var(--blue-press)]",
        quiet:
          "bg-transparent text-[var(--text)] hover:text-[var(--blue)]",
        ghost:
          "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text)]",
      },
      size: {
        default: "h-12 px-4",
        lg: "h-[52px] px-5",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
