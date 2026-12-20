import { defineConfig } from "prisma/config"

/**
 * Prisma v7 configuration pointing to the PostgreSQL schema and migrations
 * directory. Uses DATABASE_URL when running schema migrations or introspection.
 */
export default defineConfig({
   schema: "prisma/schema.prisma",
   migrations: {
      path: "prisma/migrations",
   },
   datasource: {
      url: process.env.DATABASE_URL ?? "postgresql://localhost:5432/better_auth_use_case",
   },
})
