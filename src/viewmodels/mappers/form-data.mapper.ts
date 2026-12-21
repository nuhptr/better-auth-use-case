/**
 * Safely reads a string field from a submitted FormData payload, returning an
 * empty string when the field is absent or holds a non-string File entry.
 */
export function readFormField(formData: FormData, fieldName: string): string {
   const rawValue = formData.get(fieldName)

   return typeof rawValue === "string" ? rawValue : ""
}

/**
 * Interprets an HTML checkbox or boolean form field as a strict boolean value.
 */
export function readBooleanFormField(formData: FormData, fieldName: string): boolean {
   const rawValue = formData.get(fieldName)

   if (typeof rawValue !== "string") {
      return false
   }

   const normalizedValue = rawValue.trim().toLowerCase()

   return normalizedValue === "true" || normalizedValue === "on" || normalizedValue === "1"
}
