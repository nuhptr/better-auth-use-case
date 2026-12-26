import javascriptEslint from "@eslint/js"
import reactHooksPlugin from "eslint-plugin-react-hooks"
import typeScriptEslint from "typescript-eslint"

const ignoreList = [
   ".output/**",
   ".nitro/**",
   ".tanstack/**",
   ".vinxi/**",
   "dist/**",
   "node_modules/**",
   "src/generated/**",
   "src/env.d.ts",
   "src/routeTree.gen.ts",
]

/**
 * ESLint v9 flat configuration for TanStack Start, React 19, and TypeScript.
 */
const eslintConfiguration = [
   { ignores: ignoreList },
   javascriptEslint.configs.recommended,
   ...typeScriptEslint.configs.recommended,
   {
      plugins: {
         "react-hooks": reactHooksPlugin,
      },
      rules: {
         ...reactHooksPlugin.configs.recommended.rules,
      },
   },
]

export default eslintConfiguration
