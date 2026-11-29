package pz

import android.content.Context
import android.view.View
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import com.android.resources.NightMode
import com.sketchware.ai.github.WelcomeSignIn
import org.junit.Rule
import org.junit.Test

/**
 * v2.1.8: the first-launch welcome sheet ("100% Free GitHub Sign-In"), the gate sheet's new words ("100% Free —
 * Unlock Advanced Features"), Settings with the GitHub-native App Users card (count from stats.json) and the Share line.
 */
object V218Shots {
    fun welcome(c: Context): View {
        V217Shots.config(c, false, false)
        val m = WelcomeSignIn::class.java.getDeclaredMethod("content", com.besome.sketch.lib.base.BaseAppCompatActivity::class.java,
                Boolean::class.javaPrimitiveType, View.OnClickListener::class.java, View.OnClickListener::class.java)
        m.isAccessible = true
        return V217Shots.sheet(c, m.invoke(null, V217Shots.screen(c), true, null, null) as View)
    }

    fun settings(c: Context): View {
        V210Shots.sampleData()
        val cfg = V217Shots.config(c, true, false)
        cfg.latestVersionCode = 215; cfg.latestVersionName = "v2.1.8"; cfg.minVersionCode = 214
        val u = V211Shots.ctx(c).getSharedPreferences("sketchware_ai_users", 0).edit()
        u.putLong("count", 1234); u.putLong("apk_downloads", 567); u.putLong("count_at", System.currentTimeMillis())
        u.putBoolean("count_me", true)
        u.commit()
        // v2.1.8: the account card's line for a sign-in that doesn't expire (an OAuth app token)
        com.sketchware.ai.github.GitHubSession.PROFILE?.tokenKind = 1
        return V211Shots.open(c, com.sketchware.ai.ui.SettingsActivity())
    }
}

class V218Test {
    @get:Rule val paparazzi = Paparazzi(
            deviceConfig = DeviceConfig.PIXEL_5.copy(nightMode = NightMode.NIGHT), theme = "android:Theme.Material.NoActionBar")

    @Test fun sheets() {
        val c = paparazzi.context
        V210Shots.save(c, "v218_sheets.png", listOf(V210Shots.shot(c, V218Shots.welcome(c), 393, 851),
                V210Shots.shot(c, V217Shots.gate(c, "NEW_PROJECT"), 393, 851),
                V210Shots.shot(c, V217Shots.gate(c, "JSON_BLOCKS"), 393, 851)))
    }

    @Test fun settings() {
        val c = paparazzi.context
        V210Shots.save(c, "v218_settings.png", listOf(V210Shots.shot(c, V218Shots.settings(c), 393, 851, wrap = true)))
    }
}

/** v2.1.8: 360 dp, font scale 1.3: the welcome sheet, a gate sheet, Settings' App Users card. */
class V218LargeFontTest {
    @get:Rule val paparazzi = Paparazzi(
            deviceConfig = DeviceConfig.PIXEL_5.copy(nightMode = NightMode.NIGHT, fontScale = 1.3f), theme = "android:Theme.Material.NoActionBar")

    @Test fun large() {
        val c = paparazzi.context
        V210Shots.save(c, "v218_large.png", listOf(V210Shots.shot(c, V218Shots.welcome(c), 360, 900),
                V210Shots.shot(c, V217Shots.gate(c, "LIBRARIES"), 360, 760),
                V210Shots.shot(c, V218Shots.settings(c), 360, 900, wrap = true)))
    }
}
