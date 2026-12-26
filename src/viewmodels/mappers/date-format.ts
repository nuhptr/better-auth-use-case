/**
 * Formats an ISO timestamp string into a concise human-readable calendar date
 * (for example, "Dec 21, 2026"), falling back to the raw string if unparseable.
 */
export function formatShortCalendarDate(isoDateString: string): string {
   const parsedDate = new Date(isoDateString)

   if (Number.isNaN(parsedDate.getTime())) {
      return isoDateString
   }

   return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
   }).format(parsedDate)
}
