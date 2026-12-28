import { Link } from "@tanstack/react-router"

/**
 * Descriptor for a single item rendered inside TabsBar.
 */
export interface TabNavigationItem {
   readonly id: string
   readonly label: string
   readonly href?: string
   readonly isActive: boolean
   readonly disabled?: boolean
}

/**
 * Props accepted by the hairline TabsBar navigation primitive.
 */
export interface TabsBarProperties {
   readonly items: readonly TabNavigationItem[]
   readonly onSelectTab?: (tabIdentifier: string) => void
   readonly ariaLabel?: string
   readonly className?: string
}

/**
 * Computes consistent minimalist hairline tab styles for active and inactive states.
 */
function resolveTabItemClassName(isActive: boolean, isDisabled: boolean): string {
   return [
      "relative -mb-px inline-flex cursor-pointer items-center whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
      isActive
         ? "border-ink-primary text-ink-primary"
         : "border-transparent text-ink-secondary hover:border-hairline-strong hover:text-ink-primary",
      isDisabled ? "pointer-events-none opacity-50" : "",
   ]
      .filter(Boolean)
      .join(" ")
}

/**
 * Minimalist hairline horizontal navigation tab bar supporting both TanStack Router Link routes
 * (with aria-current="page") and controlled interactive tab buttons (with role="tab").
 */
export function TabsBar({
   items,
   onSelectTab,
   ariaLabel = "Section navigation",
   className = "",
}: TabsBarProperties) {
   const usesRouteLinks = items.some((tabItem) => Boolean(tabItem.href))
   const containerClassName = [
      "flex items-center gap-2 overflow-x-auto border-b border-hairline",
      className,
   ]
      .filter(Boolean)
      .join(" ")

   if (usesRouteLinks) {
      return (
         <nav aria-label={ariaLabel} className={containerClassName}>
            {items.map((tabItem) => {
               const itemClassName = resolveTabItemClassName(
                  tabItem.isActive,
                  Boolean(tabItem.disabled)
               )

               if (!tabItem.href) {
                  return (
                     <span key={tabItem.id} className={itemClassName}>
                        {tabItem.label}
                     </span>
                  )
               }

               return (
                  <Link
                     key={tabItem.id}
                     to={tabItem.href}
                     aria-current={tabItem.isActive ? "page" : undefined}
                     aria-disabled={tabItem.disabled || undefined}
                     className={itemClassName}
                  >
                     {tabItem.label}
                  </Link>
               )
            })}
         </nav>
      )
   }

   return (
      <div role="tablist" aria-label={ariaLabel} className={containerClassName}>
         {items.map((tabItem) => (
            <button
               key={tabItem.id}
               type="button"
               role="tab"
               aria-selected={tabItem.isActive}
               disabled={tabItem.disabled}
               onClick={() => onSelectTab?.(tabItem.id)}
               className={resolveTabItemClassName(tabItem.isActive, Boolean(tabItem.disabled))}
            >
               {tabItem.label}
            </button>
         ))}
      </div>
   )
}
