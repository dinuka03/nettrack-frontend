import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Custom React hook for fetching and polling aggregated Today / This Month usage totals.
 *
 * - Fetches on mount from `GET /api/network/summary` and polls every `pollIntervalMs` (default 5000ms).
 * - Retains the last valid summary on transient network errors so the dashboard degrades gracefully.
 * - Automatically clears errors when a subsequent poll succeeds.
 *
 * @param {number} pollIntervalMs Polling frequency in milliseconds (default 5000)
 */
export function useNetworkSummary(pollIntervalMs = 5000) {
  const [summary, setSummary] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isRetainingPrevious, setIsRetainingPrevious] = useState(false)

  const isFetchingRef = useRef(false)
  const abortControllerRef = useRef(null)
  const lastValidSummaryRef = useRef(null)
  const isMountedRef = useRef(true)

  const fetchSummary = useCallback(async () => {
    if (isFetchingRef.current) {
      return
    }

    isFetchingRef.current = true
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const response = await fetch('/api/network/summary', {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} (${response.statusText || 'Error'})`)
      }

      const json = await response.json()

      if (!isMountedRef.current) return

      if (!json || typeof json !== 'object' || !json.today || !json.thisMonth) {
        throw new Error('Malformed JSON response from /api/network/summary')
      }

      lastValidSummaryRef.current = json
      setSummary(json)
      setError(null)
      setIsRetainingPrevious(false)
    } catch (err) {
      if (err.name === 'AbortError') return
      if (!isMountedRef.current) return

      setError(err.message || 'Failed to fetch usage summary')
      if (lastValidSummaryRef.current) {
        setSummary(lastValidSummaryRef.current)
        setIsRetainingPrevious(true)
      }
    } finally {
      isFetchingRef.current = false
      if (isMountedRef.current) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    fetchSummary()

    const timerId = setInterval(() => {
      fetchSummary()
    }, pollIntervalMs)

    return () => {
      isMountedRef.current = false
      clearInterval(timerId)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchSummary, pollIntervalMs])

  return {
    summary,
    isLoading,
    error,
    isRetainingPrevious,
    refresh: fetchSummary,
  }
}
