package pz

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.View
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import com.android.resources.NightMode
import com.sketchware.ai.github.AppControl
import com.sketchware.ai.github.SignInGate
import com.sketchware.ai.guide.Creator
import com.sketchware.ai.guide.Tutorials
import org.junit.Rule
import org.junit.Test

/**
 * v2.1.7: Settings in its new order (proof banner, account, creator & support card, App Users), the sign-in gate's
 * sheet, Home's guide cards, the "Next step" tutorial sheet, the Play Store's course banner. The creator links are the
 * repository's config/app-control.json as it ships, plus a counter address and a course video for the renders.
 */
object V217Shots {
    val repoFile = java.io.File(System.getProperty("user.dir")).let { d ->
        listOf(java.io.File(d, "../../../config/app-control.json"), java.io.File(d, "../../config/app-control.json"),
                java.io.File("/home/user/SketchwareAI/config/app-control.json")).first { it.isFile }
    }

    fun config(c: Context, course: Boolean, counter: Boolean): AppControl.Config {
        val o = com.google.gson.JsonParser.parseString(repoFile.readText()).asJsonObject
        if (counter) o.addProperty("analytics_url", "https://aitechapp.in/swai-users/")
        if (course) o.add("tutorials", com.google.gson.JsonParser.parseString(
                """{"update":"https://youtu.be/update22222","next_step":"https://youtu.be/nextstep333","aab":"https://youtu.be/aabaabaab44","publish":"https://youtu.be/publish5555"}"""))
        val cfg = AppControl.Config()
        cfg.latestVersionCode = 214; cfg.latestVersionName = "v2.1.7"; cfg.minVersionCode = 214
        cfg.updateUrl = "https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.7.apk"
        cfg.creator = Creator.parse(o)
        AppControl.CONFIG = cfg
        val g = V211Shots.ctx(c).getSharedPreferences("sketchware_ai_guide", 0).edit()
        g.putInt("course_videos", if (course) 3 else 0)
        g.putString("feed", """[{"id":"bbbbbbbbbbb","title":"Sketchware AI Full Course #1: your first app in 10 minutes","published":${V210Shots.NOW - V210Shots.DAY}}]""")
        g.putString("last_seen_update_video_url", "https://youtu.be/old11111111")
        g.commit()
        val u = V211Shots.ctx(c).getSharedPreferences("sketchware_ai_users", 0).edit()
        u.putLong("count", 1234); u.putLong("today", 56); u.putLong("count_at", System.currentTimeMillis()); u.putBoolean("consent", true)
        u.commit()
        return cfg
    }

    fun settings(c: Context, course: Boolean): View {
        V210Shots.sampleData()
        config(c, course, true)
        return V211Shots.open(c, com.sketchware.ai.ui.SettingsActivity())
    }

    fun screen(c: Context): com.besome.sketch.lib.base.BaseAppCompatActivity {
        val a = com.sketchware.ai.ui.SettingsActivity()
        a.attach(V211Shots.ctx(c), android.content.Intent())
        return a
    }

    /** A sheet's column on the glass dialog surface (layoutlib draws no dialogs). */
    fun sheet(c: Context, content: View): View {
        val frame = FrameLayout(c)
        frame.setBackgroundColor(Color.parseColor("#0B0B0D"))
        frame.setPadding(V210Shots.dp(c, 16), V210Shots.dp(c, 120), V210Shots.dp(c, 16), V210Shots.dp(c, 16))
        val card = LinearLayout(c)
        card.orientation = LinearLayout.VERTICAL
        val bg = GradientDrawable(); bg.setColor(Color.parseColor("#1A1B20")); bg.cornerRadius = V210Shots.dp(c, 22).toFloat()
        bg.setStroke(V210Shots.dp(c, 1), Color.parseColor("#24FFFFFF"))
        card.background = bg
        card.setPadding(0, V210Shots.dp(c, 12), 0, V210Shots.dp(c, 12))
        card.addView(content)
        frame.addView(card, FrameLayout.LayoutParams(-1, -2))
        return frame
    }

    fun gate(c: Context, feature: String): View {
        config(c, false, false)
        val f = SignInGate.Feature.valueOf(feature)
        return sheet(c, SignInGate::class.java.getDeclaredMethod("content", com.besome.sketch.lib.base.BaseAppCompatActivity::class.java,
                SignInGate.Feature::class.java, View.OnClickListener::class.java, View.OnClickListener::class.java)
                .also { it.isAccessible = true }.invoke(null, screen(c), f, null, null) as View)
    }

    fun homeCards(c: Context): View {
        config(c, true, true)
        V211Shots.ctx(c).getSharedPreferences("sketchware_ai_users", 0).edit().remove("consent").commit()
        val box = LinearLayout(c)
        box.orientation = LinearLayout.VERTICAL
        Tutorials.homeCards(screen(c), box)
        val page = LinearLayout(c)
        page.orientation = LinearLayout.VERTICAL
        page.setBackgroundColor(Color.parseColor("#0B0B0D"))
        page.setPadding(V210Shots.dp(c, 12), V210Shots.dp(c, 12), V210Shots.dp(c, 12), 0)
        page.addView(box)
        V211Shots.ctx(c).getSharedPreferences("sketchware_ai_users", 0).edit().putBoolean("consent", true).commit()
        return page
    }

    fun nextStep(c: Context): View {
        config(c, true, false)
        val m = Tutorials::class.java.getDeclaredMethod("sheetContent", com.besome.sketch.lib.base.BaseAppCompatActivity::class.java,
                String::class.java, String::class.java, String::class.java, String::class.java, Boolean::class.javaPrimitiveType,
                Runnable::class.java)
        m.isAccessible = true
        return sheet(c, m.invoke(null, screen(c), "Next step tutorial", "Your app is exported. Next: publish it, add a "
                + "store listing, and grow it. Watch the next lesson.", "▶ Watch the next step", "https://youtu.be/nextstep333",
                true, Runnable { }) as View)
    }
}

class V217Test {
    @get:Rule val paparazzi = Paparazzi(
            deviceConfig = DeviceConfig.PIXEL_5.copy(nightMode = NightMode.NIGHT), theme = "android:Theme.Material.NoActionBar")

    @Test fun settings() {
        val c = paparazzi.context
        val top = V217Shots.settings(c, true)
        val full = V210Shots.shot(c, top, 393, 851, wrap = true)
        // the same page scrolled to its end (the legacy community section at the very bottom)
        V210Shots.save(c, "v217_settings.png", listOf(full))
    }

    @Test fun sheets() {
        val c = paparazzi.context
        V210Shots.save(c, "v217_sheets.png", listOf(V210Shots.shot(c, V217Shots.gate(c, "NEW_PROJECT"), 393, 851),
                V210Shots.shot(c, V217Shots.gate(c, "LIBRARIES"), 393, 851), V210Shots.shot(c, V217Shots.nextStep(c), 393, 851)))
    }

    @Test fun home() {
        val c = paparazzi.context
        V210Shots.save(c, "v217_home_cards.png", listOf(V210Shots.shot(c, V217Shots.homeCards(c), 393, 600)))
    }

    @Test fun store() {
        val c = paparazzi.context
        V210Shots.sampleData()
        V217Shots.config(c, true, false)
        val list = V211Shots.list(c)
        V210Shots.save(c, "v217_store.png", listOf(V210Shots.shot(c, list, 393, 851)))
    }
}

/** v2.1.7: 360 dp, font scale 1.3: Settings' banner and creator card, the gate sheet. */
class V217LargeFontTest {
    @get:Rule val paparazzi = Paparazzi(
            deviceConfig = DeviceConfig.PIXEL_5.copy(nightMode = NightMode.NIGHT, fontScale = 1.3f), theme = "android:Theme.Material.NoActionBar")

    @Test fun large() {
        val c = paparazzi.context
        val s = V217Shots.settings(c, true)
        V210Shots.save(c, "v217_large.png", listOf(V210Shots.shot(c, s, 360, 760), V210Shots.shot(c, V217Shots.gate(c, "RUN"), 360, 760),
                V210Shots.shot(c, V217Shots.homeCards(c), 360, 600)))
    }
}
