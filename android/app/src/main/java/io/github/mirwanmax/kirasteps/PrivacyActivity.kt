package io.github.mirwanmax.kirasteps

import android.app.Activity
import android.os.Bundle
import android.widget.ScrollView

/** Shown by Health Connect when someone asks how Kira Steps uses their data. */
class PrivacyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val col = Ui.column(this)
        col.addView(Ui.text(this, "How Kira Steps uses your data", 24f, bold = true))
        col.addView(Ui.text(this,
            "Kira Steps reads one thing from Health Connect: your total step count for today and yesterday.\n\n" +
            "About once an hour it sends those two numbers, with your private Kira sync code, to Kira's step sync " +
            "(a Supabase function run by Kira). Kira's app on your phone then shows the steps and the calories they burn.\n\n" +
            "It doesn't read or send anything else: no location, heart rate, workouts or other health data, and no name " +
            "or email. The server stores only a scrambled (hashed) version of your sync code and the daily totals, and " +
            "deletes totals after 60 days.\n\n" +
            "To stop, remove Kira Steps' access in Health Connect, or uninstall the app."))
        setContentView(ScrollView(this).apply { addView(col); setBackgroundColor(Ui.CREAM) })
    }
}
