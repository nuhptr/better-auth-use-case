import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merges conditional class names and resolves conflicting Tailwind CSS v4
 * utility classes for devl.dev / coss UI primitives.
 */
export function mergeClassNames(...classInputs: ClassValue[]): string {
   return twMerge(clsx(classInputs))
}
