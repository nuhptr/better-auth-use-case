import { useRouter } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useActionState } from "react"

export interface ActionStatusShape {
   readonly status: string
}

export interface ServerFormActionOptions {
   readonly invalidateOnSuccess?: boolean
}

/**
 * Adapts a TanStack Start FormData server function to React 19's
 * `useActionState`, preserving server-thrown redirects via `useServerFn` and
 * invalidating active route loaders after successful mutations.
 */
export function useServerFormAction<TState extends ActionStatusShape>(
   serverFunction: Parameters<typeof useServerFn>[0] &
      ((options: { data: FormData }) => Promise<TState>),
   initialState: Awaited<TState>,
   options?: ServerFormActionOptions
) {
   const router = useRouter()
   const invokeServerFunction = useServerFn(serverFunction)
   const shouldInvalidateOnSuccess = options?.invalidateOnSuccess ?? true

   return useActionState<TState, FormData>(async (_previousState, formData) => {
      const nextState = (await invokeServerFunction({ data: formData })) as Awaited<TState>

      if (shouldInvalidateOnSuccess && nextState?.status === "success") {
         await router.invalidate()
      }

      return nextState
   }, initialState)
}
