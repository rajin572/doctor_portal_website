import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { linkbtn, spin } from "@/styles/ui"

const PRIMARY =
  "bg-(image:--grad-ink) text-white shadow-btn hover:not-disabled:bg-(image:--grad-ink-hover) active:not-disabled:bg-secondary-active active:not-disabled:bg-none active:not-disabled:shadow-[inset_0_1px_2px_rgb(0_0_0/.25)]"
const SECONDARY =
  "border-line-strong bg-primary-color text-base-color hover:not-disabled:bg-highlight-color aria-expanded:bg-highlight-color active:not-disabled:bg-[#e6e2d7] focus-visible:border-secondary-color"
const DANGER = "bg-error-color text-white hover:not-disabled:bg-[#983108] focus-visible:shadow-[0_0_0_3px_rgb(192_38_45/.28)]"
const SM = "h-[30px] gap-1.5 rounded-dt-sm px-2.5 text-[13px]"

/* Design variants. Legacy template names map onto them: default → primary, outline → secondary,
   destructive → danger. data-small marks the small sizes so a parent can size buttons on phones. */
const buttonVariants = cva(
  "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-dt border border-transparent px-3.5 text-[14px] font-medium whitespace-nowrap outline-none select-none transition-[background,border-color,box-shadow] duration-[120ms] ease-out-dt focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:shadow-none aria-busy:disabled:cursor-progress aria-busy:disabled:opacity-100",
  {
    variants: {
      variant: {
        primary: PRIMARY,
        default: PRIMARY,
        secondary: SECONDARY,
        outline: SECONDARY,
        ghost: "bg-transparent text-base-color hover:not-disabled:bg-highlight-color focus-visible:border-secondary-color",
        danger: DANGER,
        destructive: DANGER,
        warn: "bg-warning-color text-white hover:not-disabled:bg-[#734a08] focus-visible:shadow-[0_0_0_3px_rgb(138_90_11/.30)]",
        link: linkbtn,
      },
      size: {
        default: "",
        sm: SM,
        lg: "h-[42px] px-[18px] text-[15px]",
        icon: "size-8 p-0",
        "icon-sm": `${SM} size-8 p-0`,
        "icon-xs": `${SM} size-8 p-0`,
        "icon-lg": "size-8 p-0",
        xs: SM,
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "default", block: false },
  }
)

const SMALL = new Set(["sm", "icon-sm", "icon-xs", "xs"])

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Shows a spinner, disables the button and swaps the label (e.g. "Saving…"). */
    loading?: boolean
    loadingText?: React.ReactNode
  }

function Button({ className, variant, size, block, loading = false, loadingText, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-small={size && SMALL.has(size) ? "" : undefined}
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className={spin} aria-hidden="true" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
