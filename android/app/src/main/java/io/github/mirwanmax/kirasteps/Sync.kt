package io.github.mirwanmax.kirasteps

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.LocalDate
import java.util.concurrent.TimeUnit

/** Sends yesterday's and today's step totals to Kira's kira-steps function. */
object Sync {
    const val ENDPOINT = "https://fhvedcqvyuqqnizhiccg.supabase.co/functions/v1/kira-steps"
    private const val WORK = "kira-steps-hourly"

    class NoCode : Exception("Add your Kira sync code first.")

    /** Returns a short line for the screen, e.g. "Sent 6,512 steps for today." Throws on failure. */
    suspend fun run(ctx: Context): String = withContext(Dispatchers.IO) {
        val code = Prefs.code(ctx) ?: throw NoCode()
        val client = Health.client(ctx)
        val today = LocalDate.now()
        // Yesterday too, so steps taken late at night still reach Kira the next morning.
        val yesterday = today.minusDays(1)
        val ySteps = Health.stepsOn(client, yesterday)
        if (ySteps > 0) send(code, yesterday, ySteps)
        val tSteps = Health.stepsOn(client, today)
        send(code, today, tSteps)
        "Sent %,d steps for today.".format(tSteps)
    }

    private fun send(code: String, day: LocalDate, steps: Long) {
        val q = "key=" + URLEncoder.encode(code, "UTF-8") + "&steps=" + steps.coerceIn(0, 100_000) + "&date=" + day
        val conn = URL("$ENDPOINT?$q").openConnection() as HttpURLConnection
        try {
            conn.connectTimeout = 15_000
            conn.readTimeout = 15_000
            conn.requestMethod = "GET"
            val ok = conn.responseCode in 200..299
            val body = (if (ok) conn.inputStream else conn.errorStream)?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (!ok) throw IOException(body.ifBlank { "Kira replied ${conn.responseCode}" })
        } finally {
            conn.disconnect()
        }
    }

    /** Runs about once an hour while there's internet. Safe to call again. */
    fun schedule(ctx: Context) {
        val req = PeriodicWorkRequestBuilder<SyncWorker>(1, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .build()
        WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(WORK, ExistingPeriodicWorkPolicy.UPDATE, req)
    }

    fun cancel(ctx: Context) {
        WorkManager.getInstance(ctx).cancelUniqueWork(WORK)
    }
}

class SyncWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result {
        val ctx = applicationContext
        if (!Health.available(ctx) || Prefs.code(ctx) == null) return Result.success()
        return try {
            Prefs.setStatus(ctx, Sync.run(ctx))
            Result.success()
        } catch (e: SecurityException) {
            Prefs.setStatus(ctx, "This phone only lets Kira Steps read steps while it's open. Open it now and then to sync.")
            Result.success()
        } catch (e: IOException) {
            Result.retry()
        } catch (e: Exception) {
            Prefs.setStatus(ctx, "Couldn't sync: ${e.message ?: "unknown error"}")
            Result.success()
        }
    }
}
