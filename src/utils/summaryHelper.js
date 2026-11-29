import { formatBytes } from './formatters.js'

/**
 * Formats a single period usage totals object (today or thisMonth) for display.
 *
 * @param {object|null|undefined} period
 * @returns {{ downloaded: string, uploaded: string, total: string, intervalCount: number }}
 */
export function formatPeriodTotals(period) {
  if (!period || typeof period !== 'object') {
    return {
      downloaded: '—',
      uploaded: '—',
      total: '—',
      intervalCount: 0,
    }
  }

  const rxValid = typeof period.rxBytes === 'number' && Number.isFinite(period.rxBytes) && period.rxBytes >= 0
  const txValid = typeof period.txBytes === 'number' && Number.isFinite(period.txBytes) && period.txBytes >= 0
  const totalRaw =
    typeof period.totalBytes === 'number' && Number.isFinite(period.totalBytes) && period.totalBytes >= 0
      ? period.totalBytes
      : rxValid && txValid
        ? period.rxBytes + period.txBytes
        : null

  const intervalCount =
    typeof period.intervalCount === 'number' && Number.isFinite(period.intervalCount) && period.intervalCount >= 0
      ? period.intervalCount
      : 0

  return {
    downloaded: rxValid ? formatBytes(period.rxBytes) : '—',
    uploaded: txValid ? formatBytes(period.txBytes) : '—',
    total: totalRaw !== null ? formatBytes(totalRaw) : '—',
    intervalCount,
  }
}

/**
 * Formats the /api/network/summary payload for UI presentation.
 *
 * @param {object|null|undefined} summary
 * @returns {{ timezone: string, today: object, thisMonth: object }}
 */
export function formatUsageSummary(summary) {
  const timezone =
    summary && typeof summary.timezone === 'string' && summary.timezone.trim().length > 0
      ? summary.timezone.trim()
      : 'Local'

  return {
    timezone,
    today: formatPeriodTotals(summary?.today),
    thisMonth: formatPeriodTotals(summary?.thisMonth),
  }
}
