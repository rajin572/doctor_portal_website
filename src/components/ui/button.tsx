import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/* Design variants (design/assets/ui.css .btn-*). Legacy template names map onto them:
   default → primary, outline → secondary, destructive → danger. */
const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary: "btn-primary",
      default: "btn-primary",
      secondary: "btn-secondary",
      outline: "btn-secondary",
      ghost: "btn-ghost",
      danger: "btn-danger",
      destructive: "btn-danger",
      warn: "btn-warn",
      link: "linkbtn",
    },
    size: {
      default: "",
      sm: "btn-sm",
      lg: "btn-lg",
      icon: "btn-icon",
      "icon-sm": "btn-icon btn-sm",
      "icon-xs": "btn-icon btn-sm",
      "icon-lg": "btn-icon",
      xs: "btn-sm",
    },
    block: { true: "btn-block", false: "" },
  },
  defaultVariants: { variant: "primary", size: "default", block: false },
})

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
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className="spin" aria-hidden="true" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
