import { Link } from "@tanstack/react-router"
import { ArrowLeft, Compass } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@views/components/ui"

/**
 * Minimalist 404 fallback view rendered by TanStack Router when a requested
 * path does not match any registered application route.
 */
export function NotFoundSection() {
   return (
      <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
         <Card className="w-full max-w-md">
            <CardHeader>
               <div className="flex items-center gap-2 text-ink-secondary">
                  <Compass className="size-4 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-xs tracking-widest uppercase">404 Not Found</span>
               </div>
               <CardTitle>Page not found</CardTitle>
               <CardDescription>
                  The page you requested does not exist or has been moved.
               </CardDescription>
            </CardHeader>
            <CardContent>
               <Link
                  to="/"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-accent bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:border-accent-hover hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
               >
                  <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                  <span>Return home</span>
               </Link>
            </CardContent>
         </Card>
      </main>
   )
}
