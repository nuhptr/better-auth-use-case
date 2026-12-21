import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import type { ReactNode } from "react"
import "@styles/globals.css"

const geistSans = Geist({
   variable: "--font-geist-sans",
   subsets: ["latin"],
})

const geistMono = Geist_Mono({
   variable: "--font-geist-mono",
   subsets: ["latin"],
})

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
 * Thin Next.js 16 root document layout loading Geist, Geist Mono, and
 * Tailwind CSS v4 design tokens.
 */
export default function RootLayout({ children }: RootLayoutProps) {
   return (
      <html
         lang="en"
         className={`${geistSans.variable} ${geistMono.variable}`}
         suppressHydrationWarning
      >
         <body
            className="bg-canvas font-sans text-ink-primary antialiased"
            suppressHydrationWarning
         >
            {children}
         </body>
      </html>
   )
}
