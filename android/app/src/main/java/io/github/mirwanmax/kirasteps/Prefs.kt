package io.github.mirwanmax.kirasteps

import android.content.Context

/** The sync code and the last result, kept on the phone. */
object Prefs {
    private const val FILE = "kira"
    private val CODE = Regex("kira-[a-z0-9]{16,48}")

    private fun sp(ctx: Context) = ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    /** Finds a sync code inside whatever was pasted: the code itself or the whole Kira link. */
    fun findCode(text: String?): String? = text?.let { CODE.find(it.trim())?.value }

    fun code(ctx: Context): String? = sp(ctx).getString("code", null)
    fun setCode(ctx: Context, code: String?) = sp(ctx).edit().putString("code", code).apply()

    fun status(ctx: Context): String? = sp(ctx).getString("status", null)
    fun statusAt(ctx: Context): Long = sp(ctx).getLong("statusAt", 0L)
    fun setStatus(ctx: Context, text: String) =
        sp(ctx).edit().putString("status", text).putLong("statusAt", System.currentTimeMillis()).apply()
}
