package io.github.mirwanmax.kirasteps

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/** Everything that talks to Health Connect. */
object Health {
    const val PROVIDER = "com.google.android.apps.healthdata"
    val READ_STEPS: String = HealthPermission.getReadPermission(StepsRecord::class)
    val READ_IN_BACKGROUND: String = HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND

    fun sdkStatus(ctx: Context): Int = HealthConnectClient.getSdkStatus(ctx, PROVIDER)
    fun available(ctx: Context): Boolean = sdkStatus(ctx) == HealthConnectClient.SDK_AVAILABLE
    fun client(ctx: Context): HealthConnectClient = HealthConnectClient.getOrCreate(ctx)

    fun backgroundSupported(c: HealthConnectClient): Boolean =
        c.features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) ==
            HealthConnectFeatures.FEATURE_STATUS_AVAILABLE

    /** The permissions to ask for on this phone. */
    fun wanted(c: HealthConnectClient): Set<String> =
        if (backgroundSupported(c)) setOf(READ_STEPS, READ_IN_BACKGROUND) else setOf(READ_STEPS)

    suspend fun granted(c: HealthConnectClient): Set<String> = c.permissionController.getGrantedPermissions()

    /** Total steps for one calendar day in the phone's time zone, de-duplicated by Health Connect. */
    suspend fun stepsOn(c: HealthConnectClient, day: LocalDate): Long {
        val zone = ZoneId.systemDefault()
        val start = day.atStartOfDay(zone).toInstant()
        val dayEnd = day.plusDays(1).atStartOfDay(zone).toInstant()
        val now = Instant.now()
        val end = if (now.isBefore(dayEnd)) now else dayEnd
        if (!end.isAfter(start)) return 0L
        val result = c.aggregate(
            AggregateRequest(
                metrics = setOf(StepsRecord.COUNT_TOTAL),
                timeRangeFilter = TimeRangeFilter.between(start, end),
            )
        )
        return result[StepsRecord.COUNT_TOTAL] ?: 0L
    }
}
