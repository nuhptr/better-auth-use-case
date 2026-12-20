/**
 * Props accepted by the inline FieldError primitive.
 */
export interface FieldErrorProperties {
   readonly id?: string
   readonly errorMessage?: string | null
   readonly className?: string
}

/**
 * Renders an accessible inline validation message with role="alert"
 * only when a non-empty errorMessage is provided.
 */
export function FieldError({ id, errorMessage, className = "" }: FieldErrorProperties) {
   if (!errorMessage) {
      return null
   }

   const composedClassName = ["mt-1.5 text-xs font-medium text-danger-ink", className]
      .filter(Boolean)
      .join(" ")

   return (
      <p id={id} role="alert" className={composedClassName}>
         {errorMessage}
      </p>
   )
}
