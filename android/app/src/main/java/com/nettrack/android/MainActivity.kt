package com.nettrack.android

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.nettrack.android.TrafficStatsReader.formatBytes
import com.nettrack.android.TrafficStatsReader.formatRate
import com.nettrack.android.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private val handler = Handler(Looper.getMainLooper())
    private var previousSnapshot: TrafficStatsReader.Snapshot? = null
    private var isRunning = false

    private val sampleRunnable = object : Runnable {
        override fun run() {
            if (!isRunning) return
            sampleLiveRates()
            handler.postDelayed(this, SAMPLE_INTERVAL_MS)
        }
    }

    private val usageRunnable = object : Runnable {
        override fun run() {
            if (!isRunning) return
            updateUsageTotals()
            handler.postDelayed(this, USAGE_REFRESH_MS)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnUsageAccess.setOnClickListener {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
        }
    }

    override fun onResume() {
        super.onResume()
        isRunning = true
        previousSnapshot = null
        handler.post(sampleRunnable)
        handler.post(usageRunnable)
        updatePermissionVisibility()
    }

    override fun onPause() {
        super.onPause()
        isRunning = false
        handler.removeCallbacks(sampleRunnable)
        handler.removeCallbacks(usageRunnable)
    }

    private fun sampleLiveRates() {
        val current = TrafficStatsReader.snapshot()
        if (current == null) {
            binding.tvStatus.text = "TrafficStats unavailable on this device"
            binding.tvDownRate.text = "—"
            binding.tvUpRate.text = "—"
            return
        }

        val prev = previousSnapshot
        previousSnapshot = current

        if (prev == null) {
            binding.tvStatus.text = getString(R.string.msg_monitoring_active)
            binding.tvDownRate.text = "—"
            binding.tvUpRate.text = "—"
            return
        }

        val rate = TrafficStatsReader.calculateRate(prev, current)
        if (rate == null) {
            binding.tvDownRate.text = "—"
            binding.tvUpRate.text = "—"
            return
        }

        binding.tvDownRate.text = formatRate(rate.rxBytesPerSecond)
        binding.tvUpRate.text = formatRate(rate.txBytesPerSecond)
        binding.tvStatus.text = getString(R.string.msg_monitoring_active)
    }

    private fun updateUsageTotals() {
        if (!UsageStatsHelper.hasUsagePermission(this)) {
            updatePermissionVisibility()
            clearTotals()
            return
        }
        binding.layoutUsagePermission.visibility = View.GONE

        val today = UsageStatsHelper.queryTodayUsage(this)
        if (today != null) {
            binding.tvTodayWifiDown.text = "↓ ${formatBytes(today.wifiRx)}"
            binding.tvTodayWifiUp.text = "↑ ${formatBytes(today.wifiTx)}"
            binding.tvTodayMobileDown.text = "↓ ${formatBytes(today.mobileRx)}"
            binding.tvTodayMobileUp.text = "↑ ${formatBytes(today.mobileTx)}"
        }

        val month = UsageStatsHelper.queryThisMonthUsage(this)
        if (month != null) {
            binding.tvMonthWifiDown.text = "↓ ${formatBytes(month.wifiRx)}"
            binding.tvMonthWifiUp.text = "↑ ${formatBytes(month.wifiTx)}"
            binding.tvMonthMobileDown.text = "↓ ${formatBytes(month.mobileRx)}"
            binding.tvMonthMobileUp.text = "↑ ${formatBytes(month.mobileTx)}"
        }
    }

    private fun updatePermissionVisibility() {
        val hasPermission = UsageStatsHelper.hasUsagePermission(this)
        binding.layoutUsagePermission.visibility = if (hasPermission) View.GONE else View.VISIBLE
    }

    private fun clearTotals() {
        listOf(
            binding.tvTodayWifiDown, binding.tvTodayWifiUp,
            binding.tvTodayMobileDown, binding.tvTodayMobileUp,
            binding.tvMonthWifiDown, binding.tvMonthWifiUp,
            binding.tvMonthMobileDown, binding.tvMonthMobileUp
        ).forEach { it.text = "—" }
    }

    companion object {
        private const val SAMPLE_INTERVAL_MS = 1000L
        private const val USAGE_REFRESH_MS = 30_000L
    }
}
