import type { RateLimitDecision, RateLimiterService } from "@services/ports/rate-limiter"

/**
 * Configuration options for the bounded in-memory sliding-window rate limiter.
 */
export interface SlidingWindowRateLimiterOptions {
   readonly maxTrackedBuckets?: number
   readonly clock?: () => number
}

interface RateLimitBucketEntry {
   timestamps: number[]
   windowMilliseconds: number
   lastAccessedAt: number
}

const DEFAULT_MAX_TRACKED_BUCKETS = 10_000
const MILLISECONDS_PER_SECOND = 1_000

/**
 * Bounded in-memory sliding-window `RateLimiterService` adapter designed for
 * TanStack Start server middleware protection. Evicts expired and oldest buckets when the
 * map approaches `maxTrackedBuckets` to prevent memory exhaustion under
 * distributed automated or AI-driven request floods.
 */
export class SlidingWindowRateLimiter implements RateLimiterService {
   private readonly buckets = new Map<string, RateLimitBucketEntry>()
   private readonly maxTrackedBuckets: number
   private readonly clock: () => number

   /**
    * Initializes a bounded sliding-window rate limiter with an optional bucket
    * capacity cap and injectable clock function for deterministic testing.
    */
   constructor(options: SlidingWindowRateLimiterOptions = {}) {
      this.maxTrackedBuckets = Math.max(1, options.maxTrackedBuckets ?? DEFAULT_MAX_TRACKED_BUCKETS)
      this.clock = options.clock ?? (() => Date.now())
   }

   /**
    * Evaluates and records a request against `bucketKey` using a rolling
    * sliding window of `windowMilliseconds` and maximum `limit` attempts.
    */
   consume(bucketKey: string, limit: number, windowMilliseconds: number): RateLimitDecision {
      const currentTimestamp = this.clock()
      const safeLimit = Math.max(1, Math.floor(limit))
      const safeWindowMilliseconds = Math.max(MILLISECONDS_PER_SECOND, windowMilliseconds)
      const windowStartTimestamp = currentTimestamp - safeWindowMilliseconds

      if (!this.buckets.has(bucketKey) && this.buckets.size >= this.maxTrackedBuckets) {
         this.pruneExpiredAndOldestBuckets(currentTimestamp)
      }

      const existingEntry = this.buckets.get(bucketKey)
      const activeTimestamps = existingEntry
         ? existingEntry.timestamps.filter(
              (recordedTimestamp) => recordedTimestamp > windowStartTimestamp
           )
         : []

      if (activeTimestamps.length >= safeLimit) {
         const oldestActiveTimestamp = activeTimestamps[0] ?? currentTimestamp
         const retryAfterMilliseconds = Math.max(
            MILLISECONDS_PER_SECOND,
            oldestActiveTimestamp + safeWindowMilliseconds - currentTimestamp
         )

         this.buckets.set(bucketKey, {
            timestamps: activeTimestamps,
            windowMilliseconds: safeWindowMilliseconds,
            lastAccessedAt: currentTimestamp,
         })

         return {
            allowed: false,
            remaining: 0,
            retryAfterSeconds: Math.ceil(retryAfterMilliseconds / MILLISECONDS_PER_SECOND),
         }
      }

      activeTimestamps.push(currentTimestamp)
      this.buckets.set(bucketKey, {
         timestamps: activeTimestamps,
         windowMilliseconds: safeWindowMilliseconds,
         lastAccessedAt: currentTimestamp,
      })

      return {
         allowed: true,
         remaining: Math.max(0, safeLimit - activeTimestamps.length),
         retryAfterSeconds: 0,
      }
   }

   /**
    * Removes expired buckets first, then evicts the least-recently accessed
    * entries if the tracked bucket map is still at capacity.
    */
   private pruneExpiredAndOldestBuckets(currentTimestamp: number): void {
      for (const [trackedKey, bucketEntry] of this.buckets.entries()) {
         const cutoffTimestamp = currentTimestamp - bucketEntry.windowMilliseconds
         const remainingTimestamps = bucketEntry.timestamps.filter(
            (recordedTimestamp) => recordedTimestamp > cutoffTimestamp
         )

         if (remainingTimestamps.length === 0) {
            this.buckets.delete(trackedKey)
         } else {
            bucketEntry.timestamps = remainingTimestamps
         }
      }

      if (this.buckets.size < this.maxTrackedBuckets) {
         return
      }

      const evictionTargetCount = Math.max(1, Math.ceil(this.maxTrackedBuckets * 0.1))
      const entriesByRecency = Array.from(this.buckets.entries()).sort(
         (firstEntry, secondEntry) => firstEntry[1].lastAccessedAt - secondEntry[1].lastAccessedAt
      )

      for (let index = 0; index < evictionTargetCount && index < entriesByRecency.length; index++) {
         const staleEntry = entriesByRecency[index]

         if (staleEntry) {
            this.buckets.delete(staleEntry[0])
         }
      }
   }
}

/**
 * Default singleton sliding-window rate limiter shared across the TanStack Start
 * global request middleware for authentication endpoint throttling.
 */
export const authEdgeRateLimiter: RateLimiterService = new SlidingWindowRateLimiter()
