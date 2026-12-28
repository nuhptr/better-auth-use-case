import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import { ENV } from "varlock/env"
import { PrismaClient } from "../../generated/prisma/client"

interface GlobalPrismaHolder {
   prismaClient: PrismaClient | undefined
}

const globalPrismaHolder = globalThis as unknown as GlobalPrismaHolder
const LEGACY_SSL_MODES = new Set(["prefer", "require", "verify-ca"])

/**
 * Normalizes legacy PostgreSQL SSL mode query parameters (`prefer`, `require`,
 * `verify-ca`) to explicit `verify-full` so pg-connection-string keeps strict
 * TLS verification without emitting pg v9 deprecation warnings.
 */
function normalizePostgresConnectionUrl(rawConnectionUrl: string): string {
   try {
      const parsedConnectionUrl = new URL(rawConnectionUrl)
      const currentSslMode = parsedConnectionUrl.searchParams.get("sslmode")?.toLowerCase()

      if (currentSslMode && LEGACY_SSL_MODES.has(currentSslMode)) {
         parsedConnectionUrl.searchParams.set("sslmode", "verify-full")
         return parsedConnectionUrl.toString()
      }

      return rawConnectionUrl
   } catch {
      return rawConnectionUrl
   }
}

/**
 * Instantiates a Prisma v7 client backed by the official PostgreSQL driver
 * adapter using the varlock-validated DATABASE_URL.
 */
function createPrismaClient(): PrismaClient {
   const connectionPool = new Pool({
      connectionString: normalizePostgresConnectionUrl(ENV.DATABASE_URL),
   })

   const postgresAdapter = new PrismaPg(connectionPool)

   return new PrismaClient({
      adapter: postgresAdapter,
   })
}

/**
 * Shared singleton Prisma client instance reused across TanStack Start server
 * requests and hot reloads in development.
 */
export const prismaClient: PrismaClient = globalPrismaHolder.prismaClient ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") {
   globalPrismaHolder.prismaClient = prismaClient
}
