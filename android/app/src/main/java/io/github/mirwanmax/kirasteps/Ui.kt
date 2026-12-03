package io.github.mirwanmax.kirasteps

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/** Small helpers for building Kira-style screens in code. */
object Ui {
    const val CREAM = 0xFFFBF4E4.toInt()
    const val INK = 0xFF2A1A12.toInt()
    const val GREEN = 0xFF1E6B3C.toInt()
    const val CHILI = 0xFFC8361D.toInt()
    const val MUTED = 0xFF6B5A4E.toInt()

    fun dp(ctx: Context, v: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), ctx.resources.displayMetrics).toInt()

    fun column(ctx: Context): LinearLayout = LinearLayout(ctx).apply {
        orientation = LinearLayout.VERTICAL
        val p = dp(ctx, 22)
        setPadding(p, dp(ctx, 28), p, dp(ctx, 32))
        setBackgroundColor(CREAM)
    }

    fun text(ctx: Context, s: CharSequence, size: Float = 16f, bold: Boolean = false, color: Int = INK): TextView =
        TextView(ctx).apply {
            text = s
            textSize = size
            setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
            setLineSpacing(0f, 1.2f)
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(ctx, 10) }
        }

    fun button(ctx: Context, label: String, fill: Int, onClick: () -> Unit): Button = Button(ctx).apply {
        text = label
        isAllCaps = false
        textSize = 17f
        setTypeface(typeface, Typeface.BOLD)
        setTextColor(if (fill == CREAM) INK else Color.WHITE)
        minHeight = dp(ctx, 56)
        stateListAnimator = null
        background = GradientDrawable().apply {
            cornerRadius = dp(ctx, 28).toFloat()
            setColor(fill)
            setStroke(dp(ctx, 2), INK)
        }
        gravity = Gravity.CENTER
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(ctx, 14) }
        setOnClickListener { onClick() }
    }
}
