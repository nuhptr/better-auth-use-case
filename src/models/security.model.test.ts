import { describe, expect, it } from "bun:test"
import { escapeHtml, isBlockedAutomatedCrawler, sanitizeEmailLinkUrl } from "@models/security.model"
import { SlidingWindowRateLimiter } from "@services/adapters/memory-rate-limiter.adapter"

describe("escapeHtml", () => {
   it("escapes HTML special characters to neutralize injection in email templates", () => {
      const escapedValue = escapeHtml(`<script>alert("xss" & 'test')</script>`)

      expect(escapedValue).toBe(
         "&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;"
      )
   })
})

describe("sanitizeEmailLinkUrl", () => {
   it("permits valid http and https URLs", () => {
      expect(sanitizeEmailLinkUrl("https://example.com/verify?token=abc")).toBe(
         "https://example.com/verify?token=abc"
      )
      expect(sanitizeEmailLinkUrl("http://localhost:3000/auth/reset")).toBe(
         "http://localhost:3000/auth/reset"
      )
   })

   it("neutralizes javascript, data, and malformed URLs", () => {
      expect(sanitizeEmailLinkUrl("javascript:alert(1)")).toBe("#")
      expect(sanitizeEmailLinkUrl("data:text/html,<script>alert(1)</script>")).toBe("#")
      expect(sanitizeEmailLinkUrl("not-a-valid-url")).toBe("#")
   })
})

describe("isBlockedAutomatedCrawler", () => {
   it("detects known AI crawlers and scrapers", () => {
      expect(isBlockedAutomatedCrawler("Mozilla/5.0 (compatible; GPTBot/1.0)")).toBe(true)
      expect(isBlockedAutomatedCrawler("ClaudeBot/1.0; +claudebot@anthropic.com")).toBe(true)
      expect(isBlockedAutomatedCrawler("CCBot/2.0")).toBe(true)
      expect(isBlockedAutomatedCrawler("PerplexityBot/1.0")).toBe(true)
      expect(isBlockedAutomatedCrawler("Bytespider")).toBe(true)
   })

   it("allows standard desktop and mobile browsers", () => {
      expect(
         isBlockedAutomatedCrawler(
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
         )
      ).toBe(false)
      expect(isBlockedAutomatedCrawler(null)).toBe(false)
      expect(isBlockedAutomatedCrawler("")).toBe(false)
   })
})

describe("SlidingWindowRateLimiter", () => {
   it("enforces per-bucket limits and recovers once the sliding window expires", () => {
      let simulatedClockMs = 1_000_000
      const rateLimiter = new SlidingWindowRateLimiter({
         clock: () => simulatedClockMs,
         maxTrackedBuckets: 10,
      })

      const firstDecision = rateLimiter.consume("ip:127.0.0.1", 2, 60_000)
      const secondDecision = rateLimiter.consume("ip:127.0.0.1", 2, 60_000)
      const thirdDecision = rateLimiter.consume("ip:127.0.0.1", 2, 60_000)

      expect(firstDecision.allowed).toBe(true)
      expect(firstDecision.remaining).toBe(1)
      expect(secondDecision.allowed).toBe(true)
      expect(secondDecision.remaining).toBe(0)
      expect(thirdDecision.allowed).toBe(false)
      expect(thirdDecision.retryAfterSeconds).toBeGreaterThan(0)

      simulatedClockMs += 61_000
      const recoveredDecision = rateLimiter.consume("ip:127.0.0.1", 2, 60_000)

      expect(recoveredDecision.allowed).toBe(true)
      expect(recoveredDecision.remaining).toBe(1)
   })
})
