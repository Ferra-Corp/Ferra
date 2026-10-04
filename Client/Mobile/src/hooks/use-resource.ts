import { useCallback, useState } from "react"
import { useFocusEffect } from "expo-router"
import { authenticatedFetch } from "@/lib/api"

// Generalizes the useFocusEffect/cancelled-flag/refresh() shape Dashboard
// (Phase 0) hand-rolled for its own fetch — every list screen uses this
// instead of re-deriving it.
export function useResourceList<T>(path: string, options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!enabled) return

    const result = await authenticatedFetch<T[]>(path, { method: "GET" })

    if (result.ok) {
      setData(result.data)
      setError(null)
    } else {
      setError(result.error)
    }
  }, [path, enabled])

  useFocusEffect(
    useCallback(() => {
      let cancelled = false

      if (!enabled) {
        setLoading(false)
        return
      }

      setLoading(true)
      load().finally(() => {
        if (!cancelled) setLoading(false)
      })

      return () => {
        cancelled = true
      }
    }, [load, enabled])
  )

  async function refresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  return { data, loading, refreshing, error, refresh, reload: load }
}

// Single-GET sibling — `path` nullable so a screen can defer fetching until
// e.g. a route param resolves.
export function useResourceDetail<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!path) return

    const result = await authenticatedFetch<T>(path, { method: "GET" })

    if (result.ok) {
      setData(result.data)
      setError(null)
    } else {
      setError(result.error)
    }
  }, [path])

  useFocusEffect(
    useCallback(() => {
      let cancelled = false

      if (!path) {
        setLoading(false)
        return
      }

      setLoading(true)
      load().finally(() => {
        if (!cancelled) setLoading(false)
      })

      return () => {
        cancelled = true
      }
    }, [load, path])
  )

  return { data, loading, error, reload: load }
}
