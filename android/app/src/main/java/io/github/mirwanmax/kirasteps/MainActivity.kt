package io.github.mirwanmax.kirasteps

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.text.InputType
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch
import java.text.DateFormat
import java.util.Date

class MainActivity : ComponentActivity() {

    private lateinit var codeState: TextView
    private lateinit var codeInput: EditText
    private lateinit var healthState: TextView
    private lateinit var status: TextView
    private lateinit var permissions: ActivityResultLauncher<Set<String>>

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        permissions = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { granted ->
            if (Health.READ_STEPS in granted) {
                Sync.schedule(this)
                syncNow()
            } else {
                toast("Kira Steps needs permission to read Steps.")
            }
            refresh()
        }
        build()
        takeCode(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        takeCode(intent)
    }

    override fun onResume() {
        super.onResume()
        refresh()
        // Opening the app is also a sync, which covers phones that block background reading.
        lifecycleScope.launch {
            if (Prefs.code(this@MainActivity) != null && hasStepPermission()) {
                Sync.schedule(this@MainActivity)
                syncNow(quiet = true)
            }
        }
    }

    private fun build() {
        val col = Ui.column(this)
        col.addView(Ui.text(this, "Kira Steps", 30f, bold = true))
        col.addView(Ui.text(this, "Sends your phone's step count to Kira about once an hour, so Kira can add the calories you walked off.", 16f, color = Ui.MUTED))

        col.addView(Ui.text(this, "1. Your Kira sync code", 18f, bold = true).apply { setPadding(0, Ui.dp(this@MainActivity, 18), 0, 0) })
        codeState = Ui.text(this, "")
        col.addView(codeState)
        codeInput = EditText(this).apply {
            hint = "Paste your Kira link or code"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            minHeight = Ui.dp(this@MainActivity, 52)
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = Ui.dp(this@MainActivity, 8) }
        }
        col.addView(codeInput)
        col.addView(Ui.button(this, "Paste from clipboard", Ui.CREAM) { pasteCode() })
        col.addView(Ui.button(this, "Save code", Ui.GREEN) { saveCode(codeInput.text.toString()) })

        col.addView(Ui.text(this, "2. Health Connect", 18f, bold = true).apply { setPadding(0, Ui.dp(this@MainActivity, 18), 0, 0) })
        healthState = Ui.text(this, "")
        col.addView(healthState)
        col.addView(Ui.button(this, "Allow step access", Ui.GREEN) { askHealth() })

        col.addView(Ui.text(this, "3. Sync", 18f, bold = true).apply { setPadding(0, Ui.dp(this@MainActivity, 18), 0, 0) })
        status = Ui.text(this, "")
        col.addView(status)
        col.addView(Ui.button(this, "Sync now", Ui.CHILI) { syncNow() })

        col.addView(Ui.text(this,
            "Samsung Health user? In Samsung Health, open Settings → Health Connect and allow it to share Steps, so Kira Steps can see them.\n\n" +
            "Kira Steps reads only your daily step totals. Tap below for details.", 13f, color = Ui.MUTED))
        col.addView(Ui.button(this, "Privacy", Ui.CREAM) { startActivity(Intent(this, PrivacyActivity::class.java)) })

        setContentView(ScrollView(this).apply { addView(col); setBackgroundColor(Ui.CREAM) })
    }

    private fun takeCode(intent: Intent?) {
        val data = intent?.data ?: return
        val code = Prefs.findCode(data.getQueryParameter("key")) ?: return
        saveCode(code)
    }

    private fun pasteCode() {
        val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        val text = cm.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.coerceToText(this)?.toString()
        if (Prefs.findCode(text) == null) { toast("No Kira code on the clipboard. Copy your link in Kira first."); return }
        codeInput.setText(text)
        saveCode(text)
    }

    private fun saveCode(raw: String?) {
        val code = Prefs.findCode(raw)
        if (code == null) { toast("That doesn't look like a Kira code. It starts with kira-"); return }
        Prefs.setCode(this, code)
        codeInput.setText("")
        toast("Sync code saved.")
        refresh()
        lifecycleScope.launch { if (hasStepPermission()) { Sync.schedule(this@MainActivity); syncNow() } else askHealth() }
    }

    private suspend fun hasStepPermission(): Boolean =
        Health.available(this) && Health.READ_STEPS in Health.granted(Health.client(this))

    private fun askHealth() {
        when (Health.sdkStatus(this)) {
            HealthConnectClient.SDK_AVAILABLE -> permissions.launch(Health.wanted(Health.client(this)))
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> openStore()
            else -> toast("Health Connect isn't available on this phone.")
        }
    }

    private fun openStore() {
        val uri = Uri.parse("market://details?id=${Health.PROVIDER}&url=healthconnect%3A%2F%2Fonboarding")
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).setPackage("com.android.vending"))
        } catch (e: Exception) {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=${Health.PROVIDER}")))
        }
    }

    private fun syncNow(quiet: Boolean = false) {
        lifecycleScope.launch {
            val msg = try {
                Sync.run(this@MainActivity)
            } catch (e: Sync.NoCode) {
                e.message ?: "Add your Kira sync code first."
            } catch (e: SecurityException) {
                "Allow step access in step 2 first."
            } catch (e: Exception) {
                "Couldn't sync: ${e.message ?: "check your internet"}"
            }
            Prefs.setStatus(this@MainActivity, msg)
            refresh()
            if (!quiet) toast(msg)
        }
    }

    private fun refresh() {
        val code = Prefs.code(this)
        codeState.text = if (code == null) "Not set yet. In Kira, open Settings → Step sync → Android and tap Connect Kira Steps, or paste your link here."
        else "Saved: ${code.take(9)}…${code.takeLast(4)}"

        lifecycleScope.launch {
            healthState.text = when (Health.sdkStatus(this@MainActivity)) {
                HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "Health Connect needs installing or updating. Tap below to get it from the Play Store."
                HealthConnectClient.SDK_AVAILABLE -> {
                    val c = Health.client(this@MainActivity)
                    val g = Health.granted(c)
                    when {
                        Health.READ_STEPS !in g -> "Not allowed yet."
                        Health.backgroundSupported(c) && Health.READ_IN_BACKGROUND !in g -> "Steps allowed. Also allow \"access data in the background\" so it can sync while closed."
                        Health.backgroundSupported(c) -> "Allowed, including in the background."
                        else -> "Allowed. This phone only lets it read while open, so open Kira Steps now and then."
                    }
                }
                else -> "Health Connect isn't available on this phone."
            }
        }

        val s = Prefs.status(this)
        val at = Prefs.statusAt(this)
        status.text = if (s == null) "Nothing sent yet." else s + "\n" + "Last try: " + DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT).format(Date(at))
    }

    private fun toast(s: String) = Toast.makeText(this, s, Toast.LENGTH_LONG).show()
}
