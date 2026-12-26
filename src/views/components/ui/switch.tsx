import { Switch as BaseSwitch } from "@base-ui/react/switch"
import { mergeClassNames } from "./class-names"

/**
 * Props accepted by the accessible Switch toggle component.
 */
export interface SwitchProperties {
   readonly id?: string
   readonly checked: boolean
   readonly onCheckedChange: (nextChecked: boolean) => void
   readonly disabled?: boolean
   readonly ariaLabel?: string
   readonly ariaLabelledBy?: string
   readonly className?: string
}

/**
 * Accessible toggle switch built on `@base-ui/react/switch` (devl.dev / coss UI
 * foundation) with native keyboard activation and focus-visible styling.
 */
export function Switch({
   id,
   checked,
   onCheckedChange,
   disabled = false,
   ariaLabel,
   ariaLabelledBy,
   className,
}: SwitchProperties) {
   return (
      <BaseSwitch.Root
         id={id}
         checked={checked}
         onCheckedChange={onCheckedChange}
         disabled={disabled}
         aria-label={ariaLabel}
         aria-labelledby={ariaLabelledBy}
         className={mergeClassNames(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "data-checked:border-accent data-checked:bg-accent border-hairline-strong bg-surface",
            className
         )}
      >
         <BaseSwitch.Thumb className="pointer-events-none block size-4 translate-x-1 rounded-full bg-ink-secondary transition-transform data-checked:translate-x-5.5 data-checked:bg-accent-foreground" />
      </BaseSwitch.Root>
   )
}
