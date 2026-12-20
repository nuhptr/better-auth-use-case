"use client"

import type { KeyboardEvent } from "react"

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
 * Accessible toggle switch primitive implementing role="switch", aria-checked,
 * Space and Enter keyboard activation, and a crisp focus-visible outline.
 */
export function Switch({
   id,
   checked,
   onCheckedChange,
   disabled = false,
   ariaLabel,
   ariaLabelledBy,
   className = "",
}: SwitchProperties) {
   const handleToggle = () => {
      if (disabled) {
         return
      }
      onCheckedChange(!checked)
   }

   const handleKeyDown = (keyboardEvent: KeyboardEvent<HTMLButtonElement>) => {
      if (keyboardEvent.key === " " || keyboardEvent.key === "Enter") {
         keyboardEvent.preventDefault()
         handleToggle()
      }
   }

   const trackClassName = [
      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      checked ? "border-accent bg-accent" : "border-hairline-strong bg-surface",
      className,
   ]
      .filter(Boolean)
      .join(" ")

   const thumbClassName = [
      "pointer-events-none block size-4 rounded-full transition-transform",
      checked ? "translate-x-5.5 bg-accent-foreground" : "translate-x-1 bg-ink-secondary",
   ].join(" ")

   return (
      <button
         id={id}
         type="button"
         role="switch"
         aria-checked={checked}
         aria-label={ariaLabel}
         aria-labelledby={ariaLabelledBy}
         disabled={disabled}
         onClick={handleToggle}
         onKeyDown={handleKeyDown}
         className={trackClassName}
      >
         <span className={thumbClassName} aria-hidden="true" />
      </button>
   )
}
