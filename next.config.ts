import type { NextConfig } from "next"
import { varlockNextConfigPlugin } from "@varlock/nextjs-integration/plugin"

/**
 * Next.js 16 application configuration wrapped with varlock for build-time and
 * runtime environment validation and secret redaction.
 */
const nextConfiguration: NextConfig = {}

const withVarlock = varlockNextConfigPlugin()

export default withVarlock(nextConfiguration)
