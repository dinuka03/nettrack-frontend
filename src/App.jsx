import { NetworkDashboard } from './components/NetworkDashboard.jsx'
import { UsageSummary } from './components/UsageSummary.jsx'
import { ConnectionUsageTable } from './components/ConnectionUsageTable.jsx'
import { LiveSpeedBar } from './components/LiveSpeedBar.jsx'

export default function App() {
  return (
    <div className="app-container">
      <div className="app-layout">
        <NetworkDashboard />
        <UsageSummary />
        <ConnectionUsageTable />
      </div>
      <LiveSpeedBar />
    </div>
  )
}
