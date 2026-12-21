import { useLocation, useNavigation, useSearchParams } from 'react-router'

/** Filters live in the address, so a filtered list can be shared and survives "back". */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const navigation = useNavigation()
  // A search box settling after the person opened a result must not pull them back to the list.
  const leaving = navigation.location !== undefined && navigation.location.pathname !== pathname
  const update = (changes: Record<string, string | null>) => {
    if (leaving) return
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        // A new filter starts on the first page again.
        for (const [key, value] of Object.entries({ page: null, ...changes })) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )
  }
  return { get: (key: string) => params.get(key) ?? '', update, page: Math.max(1, Math.trunc(Number(params.get('page'))) || 1) }
}
