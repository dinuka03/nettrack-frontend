package com.nettrack.android

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class TrafficStatsReaderTest {

    @Test
    fun `calculateRate returns null when elapsed is zero`() {
        val snap = TrafficStatsReader.Snapshot(100, 200, 1000)
        val result = TrafficStatsReader.calculateRate(snap, snap)
        assertNull(result)
    }

    @Test
    fun `calculateRate returns null when elapsed is negative`() {
        val prev = TrafficStatsReader.Snapshot(100, 200, 2000)
        val curr = TrafficStatsReader.Snapshot(200, 300, 1000)
        assertNull(TrafficStatsReader.calculateRate(prev, curr))
    }

    @Test
    fun `calculateRate returns null on counter reset`() {
        val prev = TrafficStatsReader.Snapshot(500, 300, 1000)
        val curr = TrafficStatsReader.Snapshot(100, 400, 2000)
        assertNull(TrafficStatsReader.calculateRate(prev, curr))
    }

    @Test
    fun `calculateRate produces correct rates over 1 second`() {
        val prev = TrafficStatsReader.Snapshot(1000, 500, 10_000)
        val curr = TrafficStatsReader.Snapshot(3000, 1500, 11_000)
        val result = TrafficStatsReader.calculateRate(prev, curr)
        assertNotNull(result)
        assertEquals(2000.0, result!!.rxBytesPerSecond, 0.01)
        assertEquals(1000.0, result.txBytesPerSecond, 0.01)
        assertEquals(1000L, result.durationMs)
    }

    @Test
    fun `calculateRate over 2 seconds halves the rate`() {
        val prev = TrafficStatsReader.Snapshot(0, 0, 10_000)
        val curr = TrafficStatsReader.Snapshot(4000, 2000, 12_000)
        val result = TrafficStatsReader.calculateRate(prev, curr)!!
        assertEquals(2000.0, result.rxBytesPerSecond, 0.01)
        assertEquals(1000.0, result.txBytesPerSecond, 0.01)
    }

    @Test
    fun `formatRate handles thresholds`() {
        assertEquals("0 B/s", TrafficStatsReader.formatRate(0.0))
        assertEquals("512 B/s", TrafficStatsReader.formatRate(512.0))
        assertEquals("1.0 KB/s", TrafficStatsReader.formatRate(1024.0))
        assertEquals("1.50 MB/s", TrafficStatsReader.formatRate(1024.0 * 1024 * 1.5))
        assertEquals("2.00 GB/s", TrafficStatsReader.formatRate(1024.0 * 1024 * 1024 * 2.0))
    }

    @Test
    fun `formatRate handles invalid inputs`() {
        assertEquals("—", TrafficStatsReader.formatRate(-1.0))
        assertEquals("—", TrafficStatsReader.formatRate(Double.NaN))
        assertEquals("—", TrafficStatsReader.formatRate(Double.POSITIVE_INFINITY))
    }

    @Test
    fun `formatBytes handles thresholds`() {
        assertEquals("0 B", TrafficStatsReader.formatBytes(0))
        assertEquals("512 B", TrafficStatsReader.formatBytes(512))
        assertEquals("1.0 KB", TrafficStatsReader.formatBytes(1024))
        assertEquals("1.50 MB", TrafficStatsReader.formatBytes((1024L * 1024 * 1.5).toLong()))
        assertEquals("2.00 GB", TrafficStatsReader.formatBytes(1024L * 1024 * 1024 * 2))
    }

    @Test
    fun `formatBytes handles negative`() {
        assertEquals("—", TrafficStatsReader.formatBytes(-1))
    }
}
