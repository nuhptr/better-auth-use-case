import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import { ENV } from "varlock/env"
import { PrismaClient } from "../../generated/prisma/client"

interface GlobalPrismaHolder {
   prismaClient: PrismaClient | undefined
}

const globalPrismaHolder = globalThis as unknown as GlobalPrismaHolder

/**
 * Instantiates a Prisma v7 client backed by the official PostgreSQL driver
 * adapter using the varlock-validated DATABASE_URL.
 */
function createPrismaClient(): PrismaClient {
   const connectionPool = new Pool({
      connectionString: ENV.DATABASE_URL,
   })

   const postgresAdapter = new PrismaPg(connectionPool)

   return new PrismaClient({
      adapter: postgresAdapter,
   })
}

/**
 * Shared singleton Prisma client instance reused across Next.js server
 * requests and hot reloads in development.
 */
export const prismaClient: PrismaClient = globalPrismaHolder.prismaClient ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") {
   globalPrismaHolder.prismaClient = prismaClient
}
