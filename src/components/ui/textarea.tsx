import * as React from "react"
import { cn } from "cn"
import { useLegacyTheme } from "@/lib/legacy-theme"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  const legacy = useLegacyTheme()
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        legacy ? "flex field-sizing-content min-h-20 w-full rounded-field border border-input bg-field px-3 py-2.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20" : "flex field-sizing-content min-h-20 w-full rounded-field border-[1.5px] border-input bg-field px-3.5 py-2.5 text-sm transition-colors outline-none placeholder:text-placeholder focus-visible:border-field-focus focus-visible:ring-4 focus-visible:ring-field-focus/15 disabled:cursor-not-allowed disabled:border-sage-200 disabled:bg-sage-50 disabled:text-sage-400 aria-invalid:border-danger-500 aria-invalid:focus-visible:border-danger-600 aria-invalid:focus-visible:ring-danger-600/15",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
