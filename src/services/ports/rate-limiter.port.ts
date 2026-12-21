/**
 * Outcome returned when evaluating a caller's request against a sliding-window
 * rate limit bucket.
 */
export interface RateLimitDecision {
   readonly allowed: boolean
   readonly remaining: number
   readonly retryAfterSeconds: number
}

/**
 * Narrow pure TypeScript port for rate-limiting sensitive endpoints and auth
 * mutations. Keeps network boundaries and ViewModels decoupled from concrete
 * in-memory or distributed Redis rate-limiter implementations.
 */
export interface RateLimiterService {
   /**
    * Records a request attempt against `bucketKey` within a rolling
    * `windowMilliseconds` window and returns whether the request is permitted.
    */
   consume(bucketKey: string, limit: number, windowMilliseconds: number): RateLimitDecision
}
