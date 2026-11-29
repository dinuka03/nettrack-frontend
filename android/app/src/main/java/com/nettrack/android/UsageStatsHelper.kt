package com.nettrack.android

import android.app.AppOpsManager
import android.app.usage.NetworkStatsManager
import android.content.Context
import android.net.ConnectivityManager
import android.os.Build
import android.os.Process
import java.util.Calendar
import java.util.TimeZone

/**
 * Queries NetworkStatsManager for Today and This Month usage totals,
 * separated by Wi-Fi and mobile. Requires PACKAGE_USAGE_STATS permission.
 */
object UsageStatsHelper {

    data class UsageTotals(
        val wifiRx: Long,
        val wifiTx: Long,
        val mobileRx: Long,
        val mobileTx: Long
    )

    fun hasUsagePermission(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun queryTodayUsage(context: Context): UsageTotals? {
        if (!hasUsagePermission(context)) return null
        val tz = TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        val start = cal.timeInMillis
        val end = System.currentTimeMillis()
        return queryUsage(context, start, end)
    }

    fun queryThisMonthUsage(context: Context): UsageTotals? {
        if (!hasUsagePermission(context)) return null
        val tz = TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        cal.set(Calendar.DAY_OF_MONTH, 1)
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        val start = cal.timeInMillis
        val end = System.currentTimeMillis()
        return queryUsage(context, start, end)
    }

    @Suppress("MissingPermission")
    private fun queryUsage(context: Context, start: Long, end: Long): UsageTotals {
        val nsm = context.getSystemService(Context.NETWORK_STATS_SERVICE) as NetworkStatsManager
        var wifiRx = 0L; var wifiTx = 0L
        var mobileRx = 0L; var mobileTx = 0L

        try {
            val wifiBucket = nsm.querySummaryForDevice(
                ConnectivityManager.TYPE_WIFI, null, start, end
            )
            wifiRx = wifiBucket.rxBytes
            wifiTx = wifiBucket.txBytes
        } catch (_: Exception) { }

        try {
            val mobileBucket = nsm.querySummaryForDevice(
                ConnectivityManager.TYPE_MOBILE, null, start, end
            )
            mobileRx = mobileBucket.rxBytes
            mobileTx = mobileBucket.txBytes
        } catch (_: Exception) { }

        return UsageTotals(wifiRx, wifiTx, mobileRx, mobileTx)
    }
}
