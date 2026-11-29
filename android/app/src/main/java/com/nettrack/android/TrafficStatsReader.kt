package com.nettrack.android

import android.net.TrafficStats
import java.util.Locale

/**
 * Reads live download/upload byte counters using Android TrafficStats.
 * Returns the total device traffic (all UIDs). TrafficStats counters reset on reboot.
 */
object TrafficStatsReader {

    data class Snapshot(
        val rxBytes: Long,
        val txBytes: Long,
        val timestampMs: Long
    )

    data class RateResult(
        val rxBytesPerSecond: Double,
        val txBytesPerSecond: Double,
        val durationMs: Long
    )

    fun snapshot(): Snapshot? {
        val rx = TrafficStats.getTotalRxBytes()
        val tx = TrafficStats.getTotalTxBytes()
        if (rx == TrafficStats.UNSUPPORTED.toLong() || tx == TrafficStats.UNSUPPORTED.toLong()) {
            return null
        }
        return Snapshot(rx, tx, System.currentTimeMillis())
    }

    fun calculateRate(previous: Snapshot, current: Snapshot): RateResult? {
        val elapsedMs = current.timestampMs - previous.timestampMs
        if (elapsedMs <= 0) return null

        val rxDelta = current.rxBytes - previous.rxBytes
        val txDelta = current.txBytes - previous.txBytes

        // Counter reset detection (reboot)
        if (rxDelta < 0 || txDelta < 0) return null

        val seconds = elapsedMs / 1000.0
        return RateResult(
            rxBytesPerSecond = rxDelta / seconds,
            txBytesPerSecond = txDelta / seconds,
            durationMs = elapsedMs
        )
    }

    fun formatRate(bytesPerSecond: Double): String {
        if (bytesPerSecond < 0 || bytesPerSecond.isNaN() || bytesPerSecond.isInfinite()) return "—"
        return when {
            bytesPerSecond < 1024 -> String.format(Locale.US, "%.0f B/s", bytesPerSecond)
            bytesPerSecond < 1024 * 1024 -> String.format(Locale.US, "%.1f KB/s", bytesPerSecond / 1024)
            bytesPerSecond < 1024 * 1024 * 1024 -> String.format(Locale.US, "%.2f MB/s", bytesPerSecond / (1024 * 1024))
            else -> String.format(Locale.US, "%.2f GB/s", bytesPerSecond / (1024 * 1024 * 1024))
        }
    }

    fun formatBytes(bytes: Long): String {
        if (bytes < 0) return "—"
        return when {
            bytes < 1024 -> "$bytes B"
            bytes < 1024 * 1024 -> String.format(Locale.US, "%.1f KB", bytes / 1024.0)
            bytes < 1024L * 1024 * 1024 -> String.format(Locale.US, "%.2f MB", bytes / (1024.0 * 1024))
            else -> String.format(Locale.US, "%.2f GB", bytes / (1024.0 * 1024 * 1024))
        }
    }
}
