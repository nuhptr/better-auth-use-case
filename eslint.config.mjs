import nextCoreWebVitals from "eslint-config-next/core-web-vitals"
import nextTypeScript from "eslint-config-next/typescript"

const ignoreList = [
   ".next/**",
   "node_modules/**",
   "src/generated/**",
   "out/**",
   "build/**",
   "next-env.d.ts",
   "src/env.d.ts",
]

/**
 * ESLint v9 flat configuration for Next.js 16 and TypeScript.
 */
const eslintConfiguration = [{ ignores: ignoreList }, ...nextCoreWebVitals, ...nextTypeScript]

export default eslintConfiguration
