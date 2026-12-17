import { useCallback, useRef, useState } from 'react'

/**
 * A hook for debouncing search queries.
 * @param fetcher The function to fetch search results.
 * @param onResult The function to handle the search results.
 * @param delay The delay in milliseconds to debounce the search.
 * @returns An object with the search function and loading state.
 */
export function useDebouncedSearch<T>(
  fetcher: (query: string, signal: AbortSignal) => Promise<T>,
  onResult: (data: T) => void,
  delay = 1000,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const [loading, setLoading] = useState(false)

  const search = useCallback(
    (query: string) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (controllerRef.current) controllerRef.current.abort()

      setLoading(true)

      timerRef.current = setTimeout(async () => {
        const controller = new AbortController()
        controllerRef.current = controller
        try {
          const data = await fetcher(query, controller.signal)
          if (!controller.signal.aborted) {
            onResult(data)
            setLoading(false)
          }
        } catch {
          if (!controller.signal.aborted) setLoading(false)
        }
      }, delay)
    },
    [fetcher, onResult, delay],
  )

  return { search, loading }
}
