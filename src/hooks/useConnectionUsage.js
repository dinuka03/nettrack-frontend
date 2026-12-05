import { useState, useEffect, useCallback } from 'react'

/**
 * Custom hook to poll /api/network/connections for connection-level usage data.
 *
 * @param {number} pollIntervalMs - Polling interval in ms (default 3000)
 */
export function useConnectionUsage(pollIntervalMs = 3000) {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const fetchConnections = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true)
    }
    try {
      const response = await fetch('/api/network/connections')
      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`)
      }
      const json = await response.json()
      setData(json)
      setError(null)
    } catch (err) {
      setError(err.message || 'Failed to fetch connection usage')
    } finally {
      setIsLoading(false)
      if (isManualRefresh) {
        setIsRefreshing(false)
      }
    }
  }, [])

  useEffect(() => {
    fetchConnections()
    const timer = setInterval(() => {
      fetchConnections()
    }, pollIntervalMs)
    return () => clearInterval(timer)
  }, [fetchConnections, pollIntervalMs])

  const refresh = useCallback(() => {
    return fetchConnections(true)
  }, [fetchConnections])

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
  }
}
