import React from 'react'
import { useCurrentNetwork } from '../hooks/useCurrentNetwork.js'
import { formatRate } from '../utils/formatters.js'

export function LiveSpeedBar() {
  const { data, networkError, isRetainingPrevious } = useCurrentNetwork(1000)

  const status = data?.status || null
  const rateResult = data?.rateResult || null
  const isReady = (status === 'READY' || isRetainingPrevious) && rateResult !== null

  const downloadRate = isReady ? formatRate(rateResult.rxBytesPerSecond) : { value: '—', unit: '', formatted: '—' }
  const uploadRate = isReady ? formatRate(rateResult.txBytesPerSecond) : { value: '—', unit: '', formatted: '—' }
  const connectionName = rateResult?.connectionName || ''

  return (
    <footer className="fixed-speed-bar" role="region" aria-label="Live Network Speeds">
      <div className="speed-bar-container">
        <div className="speed-bar-meta">
          <span
            className={`speed-status-indicator ${networkError ? 'error' : isReady ? 'ready' : 'pending'}`}
            title={networkError ? 'Offline / Error' : isReady ? 'Live Monitoring Active' : 'Initializing'}
          />
          <span className="speed-bar-title">Live Speeds</span>
          {connectionName && (
            <span className="speed-bar-network" title="Active Connection">
              [{connectionName}]
            </span>
          )}
        </div>

        <div className="speed-bar-rates">
          <div className="speed-pill download-pill" title="Live Download Rate">
            <span className="speed-arrow download-arrow">↓</span>
            <span className="speed-label">Download:</span>
            <span className="speed-value">{downloadRate.formatted}</span>
          </div>

          <div className="speed-pill upload-pill" title="Live Upload Rate">
            <span className="speed-arrow upload-arrow">↑</span>
            <span className="speed-label">Upload:</span>
            <span className="speed-value">{uploadRate.formatted}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
