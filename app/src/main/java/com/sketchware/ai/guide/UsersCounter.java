package com.sketchware.ai.guide;

import android.content.Context;
import android.content.SharedPreferences;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * v2.1.8 (owner's 29 Nov directive "100% GitHub-native counter": no Firebase, no Cloudflare, no server of ours): the
 * "App Users" number is GitHub's own download count of one public 1-byte file.
 * <ul>
 *   <li>Once per device, in the background, the app downloads {@code install.bin} from the repository's
 *   {@code app-stats} release ({@code install_ping_url} in app-control.json; an empty value switches it off). GitHub
 *   counts the download; the app sends nothing else: no id, no account, no project. It is marked done on this phone
 *   ({@code install_ping_done_<key>}) only after GitHub answered 200, so an offline first start counts at a later
 *   one.</li>
 *   <li>The key is SHA-256(ANDROID_ID + a fixed app salt), computed and kept on the phone only. The preferences file
 *   travels with Android's own backup, so a phone restored from its backup isn't counted twice. Android gives every
 *   app signing key its own ANDROID_ID, so the key says nothing about other apps.</li>
 *   <li>The hourly workflow {@code .github/workflows/update-stats.yml} reads the download counts with GitHub's API and
 *   publishes {@code stats.json} ({@code {"total_users", "latest_apk_downloads", "latest_version", "updated_at"}}) on
 *   the {@code gh-pages} branch; Settings reads it ({@code stats_url}) at most every 6 hours and shows the kept
 *   answer.</li>
 * </ul>
 * Settings has a switch to leave this phone out (on by default; the Home question of v2.1.7 is gone).
 */
public final class UsersCounter {

    static final String PREFS = "sketchware_ai_users";
    static final long COUNT_EVERY_MS = 6L * 60 * 60 * 1000;
    /** A failed ping (offline, GitHub busy) waits this long before the next try. */
    static final long PING_RETRY_MS = 30L * 60 * 1000;
    /** Fixed salt of the device key (not a secret: it only keeps the key from equalling a plain ANDROID_ID hash). */
    static final String SALT = "SketchwareAI.users.v1";
    public static final String DEFAULT_PING_URL =
            "https://github.com/smartapps000-hub/SketchwareAI/releases/download/app-stats/install.bin";
    public static final String DEFAULT_STATS_URL =
            "https://raw.githubusercontent.com/smartapps000-hub/SketchwareAI/gh-pages/stats.json";
    private static volatile boolean sending;
    /** A generic User-Agent (Android's default names the phone's model and build). */
    static final String AGENT = "SketchwareAI/" + com.sketchware.remod.BuildConfig.VERSION_CODE;

    private UsersCounter() {
    }

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** This phone is counted (Settings switch; on unless switched off). */
    public static boolean enabled(Context context) {
        SharedPreferences p = prefs(context);
        if (p.contains("count_me")) return p.getBoolean("count_me", true);
        // first review (L7): a "No thanks" given to v2.1.7's question still counts
        return !p.contains("consent") || p.getBoolean("consent", true);
    }

    public static void setEnabled(Context context, boolean on) {
        prefs(context).edit().putBoolean("count_me", on).apply();
        if (on) ping(context);
    }

    /** The counter is set up (app-control has a ping or a stats address; both by default). */
    public static boolean available(Context context) {
        Creator c = Tutorials.creator(context);
        return c.statsUrl != null || c.installPingUrl != null;
    }

    /** SHA-256(ANDROID_ID + salt) in hex (pure, for the tests); null without an ANDROID_ID. */
    static String deviceKey(String androidId) {
        if (androidId == null || androidId.trim().isEmpty()) return null;
        try {
            byte[] d = java.security.MessageDigest.getInstance("SHA-256")
                    .digest((androidId.trim() + SALT).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(64);
            for (byte b : d) sb.append(Character.forDigit((b >> 4) & 15, 16)).append(Character.forDigit(b & 15, 16));
            return sb.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            return null;
        }
    }

    /** The preference that says this device was counted (the key's first 16 hex digits). */
    static String doneKey(String deviceKey) {
        return "install_ping_done_" + deviceKey.substring(0, Math.min(16, deviceKey.length()));
    }

    /** The ping is due (pure rule): on, an address, not done yet, and no failed try in the last half hour. */
    static boolean due(boolean on, String url, boolean done, long lastTry, long now) {
        if (!on || url == null || done) return false;
        return lastTry <= 0 || now < lastTry || now - lastTry >= PING_RETRY_MS;
    }

    /** App start / back to the front: the once-per-device download, on its own thread. */
    public static void ping(Context context) {
        Context app = context.getApplicationContext();
        String url = Tutorials.creator(app).installPingUrl;
        if (url == null || sending) return;
        String key;
        try {
            key = deviceKey(android.provider.Settings.Secure.getString(app.getContentResolver(),
                    android.provider.Settings.Secure.ANDROID_ID));
        } catch (RuntimeException e) {
            key = null;
        }
        if (key == null) return;
        SharedPreferences p = prefs(app);
        String done = doneKey(key);
        long now = System.currentTimeMillis();
        if (!due(enabled(app), url, p.getBoolean(done, false), p.getLong("ping_tried_at", 0), now)) return;
        sending = true;
        p.edit().putLong("ping_tried_at", now).apply();
        Thread t = new Thread(() -> {
            try {
                if (download(url) == 200) p.edit().putBoolean(done, true).apply();
            } catch (Exception ignored) {
                // offline: tried again at a later start
            } finally {
                sending = false;
            }
        }, "UsersCounter");
        t.setDaemon(true);
        t.start();
    }

    /**
     * The kept counts ({total_users, latest_apk_downloads}; -1: none yet), and a fresh read when due (on its own
     * thread; {@code done} on any thread after a new answer).
     */
    public static long[] count(Context context, Runnable done) {
        Context app = context.getApplicationContext();
        SharedPreferences p = prefs(app);
        String url = Tutorials.creator(app).statsUrl;
        long[] kept = {p.getLong("count", -1), p.getLong("apk_downloads", -1)};
        long at = p.getLong("count_at", 0);
        long now = System.currentTimeMillis();
        if (url != null && (now - at > COUNT_EVERY_MS || now < at)) {
            p.edit().putLong("count_at", now).apply();
            Thread t = new Thread(() -> {
                try {
                    long[] n = parseCount(get(url));
                    if (n[0] >= 0) {
                        p.edit().putLong("count", n[0]).putLong("apk_downloads", n[1]).apply();
                        if (done != null) done.run();
                    }
                } catch (Exception ignored) {
                    // the kept count stays
                }
            }, "UsersCount");
            t.setDaemon(true);
            t.start();
        }
        return kept;
    }

    /** stats.json → {total_users, latest_apk_downloads} (pure, for the tests); -1 for what isn't there. */
    static long[] parseCount(String json) {
        long[] out = {-1, -1};
        try {
            com.google.gson.JsonObject o = com.google.gson.JsonParser.parseString(json).getAsJsonObject();
            out[0] = number(o, "total_users");
            out[1] = out[0] < 0 ? -1 : number(o, "latest_apk_downloads");
        } catch (RuntimeException e) {
            // not the stats file
        }
        return out;
    }

    private static long number(com.google.gson.JsonObject o, String key) {
        try {
            if (!o.has(key) || !o.get(key).isJsonPrimitive()) return -1;
            long n = o.get(key).getAsLong();
            return n < 0 ? -1 : n;
        } catch (RuntimeException e) {
            return -1;
        }
    }

    /** "1,234 users · 567 APK downloads" (pure, for the tests). */
    public static String label(long[] n) {
        if (n == null || n[0] < 0) return "Counting…";
        String total = String.format(java.util.Locale.US, "%,d", n[0]) + (n[0] == 1 ? " user" : " users");
        return n.length > 1 && n[1] >= 0 ? total + " · " + String.format(java.util.Locale.US, "%,d", n[1])
                + (n[1] == 1 ? " APK download" : " APK downloads") : total;
    }

    /** GET that follows GitHub's redirect to its download host and reads the (1-byte) file; the HTTP status. */
    private static int download(String url) throws java.io.IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        conn.setInstanceFollowRedirects(true);
        conn.setRequestProperty("User-Agent", AGENT);
        conn.setRequestProperty("Accept", "application/octet-stream");
        try {
            int code = conn.getResponseCode();
            if (code == 200) {
                InputStream in = conn.getInputStream();
                byte[] buf = new byte[256];
                int total = 0;
                int n;
                while ((n = in.read(buf)) > 0 && total < 65536) total += n;
                in.close();
            }
            return code;
        } finally {
            conn.disconnect();
        }
    }

    private static String get(String url) throws java.io.IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        conn.setRequestProperty("User-Agent", AGENT);
        try {
            if (conn.getResponseCode() != 200) throw new java.io.IOException("HTTP " + conn.getResponseCode());
            InputStream in = conn.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > 65536) throw new java.io.IOException("too large");
            }
            return out.toString("UTF-8");
        } finally {
            conn.disconnect();
        }
    }
}
