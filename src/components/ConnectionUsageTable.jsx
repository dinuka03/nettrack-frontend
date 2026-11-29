import React, { useState } from 'react'
import { useConnectionUsage } from '../hooks/useConnectionUsage.js'
import { formatBytes } from '../utils/formatters.js'

export function ConnectionUsageTable() {
  const { data, isLoading, isRefreshing, error, refresh } = useConnectionUsage(3000)
  const [period, setPeriod] = useState('today') // 'today' | 'thisMonth'

  const currentConnection = data?.currentConnection || null
  const rows = period === 'today' ? (data?.today || []) : (data?.thisMonth || [])

  return (
    <section className="history-container connection-usage-container" aria-label="Data Usage by Connection">
      <header className="history-header">
        <div className="history-title-group">
          <h2 className="history-title">Data Usage by Connection</h2>
          {currentConnection && (
            <span className="current-conn-badge" title="Active Connection">
              Connected: <strong>{currentConnection}</strong>
            </span>
          )}
        </div>

        <div className="connection-header-actions">
          <div className="period-toggle-group" role="tablist" aria-label="Time period selection">
            <button
              type="button"
              role="tab"
              aria-selected={period === 'today'}
              className={`period-toggle-btn ${period === 'today' ? 'active' : ''}`}
              onClick={() => setPeriod('today')}
            >
              Today
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === 'thisMonth'}
              className={`period-toggle-btn ${period === 'thisMonth' ? 'active' : ''}`}
              onClick={() => setPeriod('thisMonth')}
            >
              This Month
            </button>
          </div>

          <button
            type="button"
            className="refresh-btn"
            onClick={refresh}
            disabled={isRefreshing || isLoading}
            title="Refresh connection usage"
          >
            <span className={`refresh-icon ${isRefreshing ? 'spinning' : ''}`}>↻</span>
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      {/* Warning banner when refresh fails but prior data exists */}
      {error && rows.length > 0 && (
        <div className="history-alert history-alert-warning" role="alert">
          <span className="alert-icon">⚠️</span>
          <div className="alert-content">
            <strong>Refresh Error:</strong> {error}. Showing previously fetched connection usage.
          </div>
        </div>
      )}

      {/* Loading state */}
      {isLoading && rows.length === 0 && (
        <div className="history-state-box state-loading">
          <span className="state-spinner" />
          <p>Loading connection data usage...</p>
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && rows.length === 0 && (
        <div className="history-state-box state-error" role="alert">
          <span className="state-icon">⚡</span>
          <div className="state-message">
            <strong>Unable to Load Connection Usage</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="retry-btn" onClick={refresh}>
            Retry Request
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && rows.length === 0 && (
        <div className="history-state-box state-empty">
          <span className="state-icon">📡</span>
          <div className="state-message">
            <strong>No Connection Usage Recorded Yet</strong>
            <p>Usage will be recorded by network connection as monitoring runs.</p>
          </div>
        </div>
      )}

      {/* Connection Table */}
      {rows.length > 0 && (
        <div className="table-responsive">
          <table className="history-table connection-table">
            <thead>
              <tr>
                <th scope="col" className="col-connection">Connection</th>
                <th scope="col" className="col-number">Downloaded</th>
                <th scope="col" className="col-number">Uploaded</th>
                <th scope="col" className="col-number">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                const name = row.connectionName || 'Other / Previous'
                const isConn = row.isConnected
                return (
                  <tr key={row.connectionName ?? `conn-${idx}`} className={isConn ? 'row-connected' : ''}>
                    <td className="cell-connection">
                      <div className="conn-name-wrapper">
                        <span className="conn-icon">{isConn ? '📶' : '🌐'}</span>
                        <span className="conn-name">{name}</span>
                        {isConn && <span className="conn-status-badge">Connected</span>}
                      </div>
                    </td>
                    <td className="cell-number text-download">{formatBytes(row.rxBytes)}</td>
                    <td className="cell-number text-upload">{formatBytes(row.txBytes)}</td>
                    <td className="cell-number cell-total">{formatBytes(row.totalBytes)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
