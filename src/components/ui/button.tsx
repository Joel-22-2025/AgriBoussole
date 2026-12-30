import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

import { isLegacyTheme, useLegacyTheme } from "@/lib/legacy-theme"

const modernButtonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-800 active:bg-primary-900 disabled:bg-sage-200 disabled:text-sage-400 disabled:opacity-100",
        outline:
          "border-[1.5px] border-primary-700 bg-card text-primary-700 hover:bg-primary-50 active:bg-primary-100 aria-expanded:bg-primary-50 disabled:border-sage-200 disabled:text-sage-400 disabled:opacity-100 dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "border-[1.5px] border-sage-300 bg-card text-ink-strong hover:border-sage-400 hover:bg-sage-50 active:bg-sage-100 aria-expanded:bg-sage-100",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline decoration-primary-300 decoration-[1.5px] underline-offset-4 hover:text-primary-800 hover:decoration-current",
        accent: "bg-harvest-500 text-harvest-950 hover:bg-harvest-400 active:bg-harvest-600",
      },
      size: {
        default:
          "h-11 gap-2 rounded-field px-[18px] has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-field px-2 text-xs in-data-[slot=button-group]:rounded-field has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-field px-3 text-xs in-data-[slot=button-group]:rounded-field has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-[52px] gap-2 rounded-xl px-6 text-[15px] has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-11 rounded-field",
        "icon-xs":
          "size-6 rounded-field in-data-[slot=button-group]:rounded-field [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-field in-data-[slot=button-group]:rounded-field",
        "icon-lg": "size-[52px] rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Version d'origine (charte IIH), pour les espaces SAEI et super admin. */
const legacyButtonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-brand-hover",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 rounded-field px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-field px-2 text-xs in-data-[slot=button-group]:rounded-field has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-field px-3 text-xs in-data-[slot=button-group]:rounded-field has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 rounded-field px-5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-10 rounded-field",
        "icon-xs":
          "size-6 rounded-field in-data-[slot=button-group]:rounded-field [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-field in-data-[slot=button-group]:rounded-field",
        "icon-lg": "size-11 rounded-field",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Choisit les classes du thème actif (voir `@/lib/legacy-theme`). */
function buttonVariants(props?: Parameters<typeof modernButtonVariants>[0]): string {
  return isLegacyTheme() ? legacyButtonVariants(props as Parameters<typeof legacyButtonVariants>[0]) : modernButtonVariants(props)
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  useLegacyTheme() // re-rend au changement d'espace
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
