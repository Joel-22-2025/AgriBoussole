import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

import { useLegacyTheme } from "@/lib/legacy-theme"

/* Toasts du design system : fond 50, bordure 200, texte 900. */
const MODERN_TONES = {
  "--border-radius": "12px",
  "--success-bg": "var(--primary-50)",
  "--success-border": "var(--primary-200)",
  "--success-text": "var(--primary-900)",
  "--warning-bg": "var(--alert-50)",
  "--warning-border": "var(--alert-200)",
  "--warning-text": "var(--alert-900)",
  "--error-bg": "var(--danger-50)",
  "--error-border": "var(--danger-200)",
  "--error-text": "var(--danger-900)",
  "--info-bg": "var(--info-50)",
  "--info-border": "var(--info-200)",
  "--info-text": "var(--info-900)",
}

/* Espaces SAEI et super admin : couleurs d'origine de sonner. */
const LEGACY_TONES = { "--border-radius": "var(--radius)" }

const Toaster = ({ ...props }: ToasterProps) => {
  const legacy = useLegacyTheme()
  const icon = legacy ? "size-4" : "size-5"
  return (
    <Sonner
      theme="light"
      richColors
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className={icon} />
        ),
        info: (
          <InfoIcon className={icon} />
        ),
        warning: (
          <TriangleAlertIcon className={icon} />
        ),
        error: (
          <OctagonXIcon className={icon} />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          ...(legacy ? LEGACY_TONES : MODERN_TONES),
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
