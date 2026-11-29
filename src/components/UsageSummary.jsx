import React from 'react'
import { useNetworkSummary } from '../hooks/useNetworkSummary.js'
import { formatUsageSummary } from '../utils/summaryHelper.js'

export function UsageSummary() {
  const { summary, isLoading, error, isRetainingPrevious, refresh } = useNetworkSummary(5000)
  const formatted = formatUsageSummary(summary)

  return (
    <section className="summary-container" aria-label="Usage Totals">
      <header className="summary-header">
        <div className="summary-title-group">
          <h2 className="summary-title">Usage Totals</h2>
          <span className="timezone-badge" title="Reporting timezone">
            Timezone: {isLoading && !summary ? 'Loading...' : formatted.timezone}
          </span>
        </div>
      </header>

      {error && isRetainingPrevious && (
        <div className="history-alert history-alert-warning" role="alert">
          <span className="alert-icon">⚠️</span>
          <div className="alert-content">
            <strong>Summary Refresh Warning:</strong> {error}. Showing previously fetched totals.
          </div>
        </div>
      )}

      {isLoading && !summary && (
        <div className="history-state-box state-loading">
          <span className="state-spinner" />
          <p>Loading Today and This Month usage totals...</p>
        </div>
      )}

      {!isLoading && error && !summary && (
        <div className="history-state-box state-error" role="alert">
          <span className="state-icon">⚡</span>
          <div className="state-message">
            <strong>Unable to Load Usage Totals</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="retry-btn" onClick={refresh}>
            Retry Request
          </button>
        </div>
      )}

      {summary && (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-card-header">
              <span className="summary-period-title">Today</span>
              <span className="summary-interval-count">{formatted.today.intervalCount} intervals</span>
            </div>
            <div className="summary-metrics">
              <div className="summary-metric-row">
                <span className="summary-metric-label">Downloaded</span>
                <span className="summary-metric-value text-download">{formatted.today.downloaded}</span>
              </div>
              <div className="summary-metric-row">
                <span className="summary-metric-label">Uploaded</span>
                <span className="summary-metric-value text-upload">{formatted.today.uploaded}</span>
              </div>
              <div className="summary-metric-row summary-metric-total">
                <span className="summary-metric-label">Combined</span>
                <span className="summary-metric-value">{formatted.today.total}</span>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-card-header">
              <span className="summary-period-title">This Month</span>
              <span className="summary-interval-count">{formatted.thisMonth.intervalCount} intervals</span>
            </div>
            <div className="summary-metrics">
              <div className="summary-metric-row">
                <span className="summary-metric-label">Downloaded</span>
                <span className="summary-metric-value text-download">{formatted.thisMonth.downloaded}</span>
              </div>
              <div className="summary-metric-row">
                <span className="summary-metric-label">Uploaded</span>
                <span className="summary-metric-value text-upload">{formatted.thisMonth.uploaded}</span>
              </div>
              <div className="summary-metric-row summary-metric-total">
                <span className="summary-metric-label">Combined</span>
                <span className="summary-metric-value">{formatted.thisMonth.total}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
