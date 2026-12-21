import type { HTMLAttributes, ReactNode } from "react"
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react"

/**
 * Supported semantic tones for the minimalist Alert banner.
 */
export type AlertTone = "info" | "success" | "warning" | "error"

/**
 * Props accepted by the accessible Alert primitive.
 */
export interface AlertProperties extends HTMLAttributes<HTMLDivElement> {
   readonly tone?: AlertTone
   readonly title?: string
   readonly children?: ReactNode
}

const ALERT_TONE_STYLES: Record<AlertTone, string> = {
   info: "border-hairline bg-surface text-ink-secondary",
   success: "border-success-border bg-success-surface text-success-ink",
   warning: "border-warning-border bg-warning-surface text-warning-ink",
   error: "border-danger-border bg-danger-surface text-danger-ink",
}

/**
 * Resolves the appropriate status icon for a given AlertTone.
 */
function renderAlertIcon(tone: AlertTone) {
   switch (tone) {
      case "success":
         return <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      case "warning":
         return <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      case "error":
         return <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      case "info":
      default:
         return <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
   }
}

/**
 * Subtle semantic feedback banner using role="alert" for error and warning tones
 * and role="status" for info and success tones.
 */
export function Alert({
   tone = "info",
   title,
   className = "",
   children,
   ...containerAttributes
}: AlertProperties) {
   const ariaRole = tone === "error" || tone === "warning" ? "alert" : "status"
   const composedClassName = [
      "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
      ALERT_TONE_STYLES[tone],
      className,
   ]
      .filter(Boolean)
      .join(" ")

   return (
      <div role={ariaRole} className={composedClassName} {...containerAttributes}>
         {renderAlertIcon(tone)}
         <div className="min-w-0 flex-1 space-y-1">
            {title ? (
               <p
                  className={
                     tone === "info"
                        ? "font-semibold leading-snug text-ink-primary"
                        : "font-semibold leading-snug"
                  }
               >
                  {title}
               </p>
            ) : null}
            {children ? <div className="leading-relaxed">{children}</div> : null}
         </div>
      </div>
   )
}
