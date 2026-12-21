import { describe, expect, it } from "bun:test"
import {
   mapSessionToDeviceItem,
   parseUserAgentMetadata,
   type RawSessionMetadata,
} from "@viewmodels/mappers/user-agent.mapper"

/**
 * Builds a raw session metadata fixture with sensible defaults so tests can
 * override only the fields relevant to each session mapping assertion.
 */
function buildRawSessionFixture(overrides: Partial<RawSessionMetadata> = {}): RawSessionMetadata {
   return {
      id: "session-primary",
      userAgent:
         "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      ipAddress: "203.0.113.42",
      createdAt: new Date("2026-01-10T08:00:00.000Z"),
      expiresAt: new Date("2026-01-17T08:00:00.000Z"),
      ...overrides,
   }
}

describe("parseUserAgentMetadata", () => {
   it("detects desktop browsers across macOS Chrome, Windows Edge, and Linux Firefox", () => {
      const macChromeMetadata = parseUserAgentMetadata(
         "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
      )
      const windowsEdgeMetadata = parseUserAgentMetadata(
         "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
      )
      const linuxFirefoxMetadata = parseUserAgentMetadata(
         "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"
      )

      expect(macChromeMetadata).toEqual({
         deviceLabel: "Desktop",
         browserLabel: "Chrome",
         operatingSystemLabel: "macOS",
      })
      expect(windowsEdgeMetadata).toEqual({
         deviceLabel: "Desktop",
         browserLabel: "Microsoft Edge",
         operatingSystemLabel: "Windows",
      })
      expect(linuxFirefoxMetadata).toEqual({
         deviceLabel: "Desktop",
         browserLabel: "Firefox",
         operatingSystemLabel: "Linux",
      })
   })

   it("detects mobile browsers across iPhone Safari and Android Chrome", () => {
      const iphoneSafariMetadata = parseUserAgentMetadata(
         "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
      )
      const androidChromeMetadata = parseUserAgentMetadata(
         "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.39 Mobile Safari/537.36"
      )

      expect(iphoneSafariMetadata).toEqual({
         deviceLabel: "Mobile",
         browserLabel: "Safari",
         operatingSystemLabel: "iOS",
      })
      expect(androidChromeMetadata).toEqual({
         deviceLabel: "Mobile",
         browserLabel: "Chrome",
         operatingSystemLabel: "Android",
      })
   })

   it("returns unknown labels for null, undefined, and blank User-Agent values", () => {
      const expectedUnknownMetadata = {
         deviceLabel: "Unknown device",
         browserLabel: "Unknown browser",
         operatingSystemLabel: "Unknown OS",
      }

      expect(parseUserAgentMetadata(null)).toEqual(expectedUnknownMetadata)
      expect(parseUserAgentMetadata(undefined)).toEqual(expectedUnknownMetadata)
      expect(parseUserAgentMetadata("   ")).toEqual(expectedUnknownMetadata)
   })
})

describe("mapSessionToDeviceItem", () => {
   it("marks isCurrentSession accurately and formats metadata fields", () => {
      const currentSessionRecord = buildRawSessionFixture({ id: "session-current" })
      const otherSessionRecord = buildRawSessionFixture({
         id: "session-other",
         ipAddress: "   ",
         userAgent: null,
         createdAt: "2026-01-11T12:30:00.000Z",
         expiresAt: "2026-01-18T12:30:00.000Z",
      })

      const currentDeviceItem = mapSessionToDeviceItem(currentSessionRecord, "session-current")
      const otherDeviceItem = mapSessionToDeviceItem(otherSessionRecord, "session-current")

      expect(currentDeviceItem.isCurrentSession).toBe(true)
      expect("token" in currentDeviceItem).toBe(false)
      expect(currentDeviceItem.deviceLabel).toBe("Desktop")
      expect(currentDeviceItem.browserLabel).toBe("Chrome")
      expect(currentDeviceItem.operatingSystemLabel).toBe("macOS")
      expect(currentDeviceItem.ipAddress).toBe("203.0.113.42")
      expect(currentDeviceItem.createdAt).toBe("2026-01-10T08:00:00.000Z")
      expect(currentDeviceItem.expiresAt).toBe("2026-01-17T08:00:00.000Z")

      expect(otherDeviceItem.isCurrentSession).toBe(false)
      expect(otherDeviceItem.deviceLabel).toBe("Unknown device")
      expect(otherDeviceItem.browserLabel).toBe("Unknown browser")
      expect(otherDeviceItem.operatingSystemLabel).toBe("Unknown OS")
      expect(otherDeviceItem.ipAddress).toBe("Unknown IP")
      expect(otherDeviceItem.createdAt).toBe("2026-01-11T12:30:00.000Z")
      expect(otherDeviceItem.expiresAt).toBe("2026-01-18T12:30:00.000Z")
   })
})
