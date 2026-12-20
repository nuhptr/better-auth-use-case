import type { DeviceSessionItem } from "@models/session-management.model"

/**
 * Parsed device, browser, and operating system labels extracted from a raw
 * HTTP User-Agent header string.
 */
export interface ParsedUserAgent {
   readonly deviceLabel: string
   readonly browserLabel: string
   readonly operatingSystemLabel: string
}

/**
 * Minimal raw session record shape accepted by `mapSessionToDeviceItem` so the
 * presentation mapper remains decoupled from concrete ORM or Better Auth types.
 */
export interface RawSessionMetadata {
   readonly id: string
   readonly token: string
   readonly userAgent?: string | null
   readonly ipAddress?: string | null
   readonly createdAt: Date | string
   readonly expiresAt: Date | string
}

const UNKNOWN_DEVICE_LABEL = "Unknown device"
const UNKNOWN_BROWSER_LABEL = "Unknown browser"
const UNKNOWN_OPERATING_SYSTEM_LABEL = "Unknown OS"
const UNKNOWN_IP_ADDRESS_LABEL = "Unknown IP"

/**
 * Resolves a human-readable operating system label from a normalized User-Agent
 * string.
 */
function detectOperatingSystemLabel(normalizedUserAgent: string): string {
   if (
      normalizedUserAgent.includes("iphone") ||
      normalizedUserAgent.includes("ipad") ||
      normalizedUserAgent.includes("ipod")
   ) {
      return "iOS"
   }

   if (normalizedUserAgent.includes("android")) {
      return "Android"
   }

   if (normalizedUserAgent.includes("cros")) {
      return "ChromeOS"
   }

   if (normalizedUserAgent.includes("windows")) {
      return "Windows"
   }

   if (normalizedUserAgent.includes("mac os x") || normalizedUserAgent.includes("macintosh")) {
      return "macOS"
   }

   if (normalizedUserAgent.includes("linux")) {
      return "Linux"
   }

   return UNKNOWN_OPERATING_SYSTEM_LABEL
}

/**
 * Resolves a human-readable browser label from a normalized User-Agent string,
 * checking Chromium derivatives before generic Chrome and Safari tokens.
 */
function detectBrowserLabel(normalizedUserAgent: string): string {
   if (normalizedUserAgent.includes("edg/") || normalizedUserAgent.includes("edge/")) {
      return "Microsoft Edge"
   }

   if (normalizedUserAgent.includes("opr/") || normalizedUserAgent.includes("opera")) {
      return "Opera"
   }

   if (normalizedUserAgent.includes("firefox/") || normalizedUserAgent.includes("fxios/")) {
      return "Firefox"
   }

   if (normalizedUserAgent.includes("chrome/") || normalizedUserAgent.includes("crios/")) {
      return "Chrome"
   }

   if (normalizedUserAgent.includes("safari/")) {
      return "Safari"
   }

   return UNKNOWN_BROWSER_LABEL
}

/**
 * Resolves a coarse device form-factor label (`Mobile`, `Tablet`, `Desktop`, or
 * `Unknown device`) from a normalized User-Agent string and detected OS.
 */
function detectDeviceLabel(normalizedUserAgent: string, operatingSystemLabel: string): string {
   if (
      normalizedUserAgent.includes("ipad") ||
      normalizedUserAgent.includes("tablet") ||
      (operatingSystemLabel === "Android" && !normalizedUserAgent.includes("mobile"))
   ) {
      return "Tablet"
   }

   if (
      normalizedUserAgent.includes("iphone") ||
      normalizedUserAgent.includes("ipod") ||
      normalizedUserAgent.includes("mobile")
   ) {
      return "Mobile"
   }

   if (
      operatingSystemLabel === "macOS" ||
      operatingSystemLabel === "Windows" ||
      operatingSystemLabel === "Linux" ||
      operatingSystemLabel === "ChromeOS"
   ) {
      return "Desktop"
   }

   return UNKNOWN_DEVICE_LABEL
}

/**
 * Formats a Date instance or timestamp string into a canonical ISO-8601 string
 * for serialization across Server Components and Client Views.
 */
function formatTimestampToIsoString(rawTimestamp: Date | string): string {
   if (rawTimestamp instanceof Date) {
      return rawTimestamp.toISOString()
   }

   const parsedDate = new Date(rawTimestamp)

   return Number.isNaN(parsedDate.getTime()) ? rawTimestamp : parsedDate.toISOString()
}

/**
 * Pure presentation mapper parsing a raw HTTP User-Agent string into human-
 * readable device, browser, and operating system labels without external
 * runtime dependencies.
 */
export function parseUserAgentMetadata(rawUserAgent: string | null | undefined): ParsedUserAgent {
   const trimmedUserAgent = rawUserAgent?.trim() ?? ""

   if (trimmedUserAgent.length === 0) {
      return {
         deviceLabel: UNKNOWN_DEVICE_LABEL,
         browserLabel: UNKNOWN_BROWSER_LABEL,
         operatingSystemLabel: UNKNOWN_OPERATING_SYSTEM_LABEL,
      }
   }

   const normalizedUserAgent = trimmedUserAgent.toLowerCase()
   const operatingSystemLabel = detectOperatingSystemLabel(normalizedUserAgent)
   const browserLabel = detectBrowserLabel(normalizedUserAgent)
   const deviceLabel = detectDeviceLabel(normalizedUserAgent, operatingSystemLabel)

   return {
      deviceLabel,
      browserLabel,
      operatingSystemLabel,
   }
}

/**
 * Pure presentation mapper transforming a raw active session record and the
 * caller's current session identifier into a `DeviceSessionItem` view model.
 */
export function mapSessionToDeviceItem(
   rawSession: RawSessionMetadata,
   currentSessionId: string
): DeviceSessionItem {
   const parsedUserAgent = parseUserAgentMetadata(rawSession.userAgent)
   const trimmedIpAddress = rawSession.ipAddress?.trim() ?? ""

   return {
      sessionId: rawSession.id,
      token: rawSession.token,
      isCurrentSession: rawSession.id === currentSessionId,
      deviceLabel: parsedUserAgent.deviceLabel,
      browserLabel: parsedUserAgent.browserLabel,
      operatingSystemLabel: parsedUserAgent.operatingSystemLabel,
      ipAddress: trimmedIpAddress.length > 0 ? trimmedIpAddress : UNKNOWN_IP_ADDRESS_LABEL,
      createdAt: formatTimestampToIsoString(rawSession.createdAt),
      expiresAt: formatTimestampToIsoString(rawSession.expiresAt),
   }
}
