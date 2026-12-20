import type { Metadata } from "next"
import type { ReactNode } from "react"
import "@styles/globals.css"

/**
 * Root metadata for the Better Auth Use Case application.
 */
export const metadata: Metadata = {
   title: "Better Auth Use Case",
   description:
      "Reference Next.js 16 authentication application built with Better Auth, MVVM, SOLID principles, Prisma v7, and varlock.",
}

/**
 * Props accepted by the Next.js root layout.
 */
export interface RootLayoutProps {
   readonly children: ReactNode
}

/**
 * Thin Next.js 16 root document layout loading Tailwind CSS v4 design tokens.
 */
export default function RootLayout({ children }: RootLayoutProps) {
   return (
      <html lang="en">
         <body className="bg-canvas text-ink-primary antialiased">{children}</body>
      </html>
   )
}
