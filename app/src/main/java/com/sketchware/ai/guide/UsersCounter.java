package com.sketchware.ai.guide;

import android.content.Context;
import android.content.SharedPreferences;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * v2.1.7 (owner's directive "USER ANALYTICS": an "App Users" count): an anonymous install number, sent once when the
 * user agrees and then at most once a day, to the counter the owner runs ({@code analytics_url} in app-control.json;
 * a PHP endpoint and a Cloudflare Worker for it are in {@code tools/analytics}). Nothing is sent before the user says yes (Home
 * asks once, Settings has the switch), and nothing at all while app-control has no {@code analytics_url}.
 * <p>
 * What is sent: {@code {"id": <random UUID made on this phone>, "kind": "install" | "day", "v": <versionCode>}}. No
 * account, no name, no ANDROID_ID, no project data. The UUID lives in the app's no-backup folder: it never travels to
 * another phone with a backup. A ping that fails (offline) is sent at a later start; the count shown in Settings is the
 * counter's last answer to a GET ({@code {"total_users": N, "active_today": M}}), kept for 6 hours.
 */
public final class UsersCounter {

    static final String PREFS = "sketchware_ai_users";
    static final long DAY_MS = 24L * 60 * 60 * 1000;
    static final long COUNT_EVERY_MS = 6L * 60 * 60 * 1000;
    private static volatile boolean sending;
    /** review (MEDIUM): a generic User-Agent (Android's default names the phone's model and build). */
    static final String AGENT = "SketchwareAI/" + com.sketchware.remod.BuildConfig.VERSION_CODE;

    private UsersCounter() {
    }

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** null: not asked yet; true / false: the user's answer. */
    public static Boolean consent(Context context) {
        SharedPreferences p = prefs(context);
        return p.contains("consent") ? p.getBoolean("consent", false) : null;
    }

    public static void setConsent(Context context, boolean on) {
        prefs(context).edit().putBoolean("consent", on).apply();
        if (on) ping(context);
    }

    /** The counter is set up by the owner (an https address in app-control). */
    public static boolean available(Context context) {
        return Tutorials.creator(context).analyticsUrl != null;
    }

    /** The question card on Home is due: counter available, never answered. */
    public static boolean shouldAsk(Context context) {
        return available(context) && consent(context) == null;
    }

    /** The ping that is due now (pure rule): "install", "day" or null. */
    static String due(boolean consent, boolean installSent, long lastDay, long now) {
        if (!consent) return null;
        if (!installSent) return "install";
        long today = now / DAY_MS;
        return lastDay != today ? "day" : null;
    }

    /** App start / back to the front: sends the due ping on its own thread. */
    public static void ping(Context context) {
        Context app = context.getApplicationContext();
        String url = Tutorials.creator(app).analyticsUrl;
        if (url == null || sending) return;
        SharedPreferences p = prefs(app);
        long now = System.currentTimeMillis();
        String kind = due(Boolean.TRUE.equals(consent(app)), p.getBoolean("install_sent", false),
                p.getLong("last_day", -1), now);
        if (kind == null) return;
        sending = true;
        Thread t = new Thread(() -> {
            try {
                String body = "{\"id\":\"" + installId(app) + "\",\"kind\":\"" + kind + "\",\"v\":"
                        + com.sketchware.remod.BuildConfig.VERSION_CODE + "}";
                int code = post(url, body);
                if (code >= 200 && code < 300) {
                    p.edit().putBoolean("install_sent", true).putLong("last_day", now / DAY_MS).apply();
                }
            } catch (Exception ignored) {
                // offline: sent at a later start
            } finally {
                sending = false;
            }
        }, "UsersCounter");
        t.setDaemon(true);
        t.start();
    }

    /**
     * The kept counts ({total_users, active_today}; -1: none yet), and a fresh read when due (on its own thread;
     * {@code done} on any thread after a new answer).
     */
    public static long[] count(Context context, Runnable done) {
        Context app = context.getApplicationContext();
        SharedPreferences p = prefs(app);
        String url = Tutorials.creator(app).analyticsUrl;
        long[] kept = {p.getLong("count", -1), p.getLong("today", -1)};
        // review (MEDIUM): nothing at all goes to the counter (not even the read) unless the user said yes; the badge
        // then says "Off" (second review: never a stale count or "Counting…" for ever)
        if (!Boolean.TRUE.equals(consent(app))) return new long[]{kept[0], kept[1], 0};
        long at = p.getLong("count_at", 0);
        long now = System.currentTimeMillis();
        if (url != null && (now - at > COUNT_EVERY_MS || now < at)) {
            p.edit().putLong("count_at", now).apply();
            Thread t = new Thread(() -> {
                try {
                    long[] n = parseCount(get(url));
                    if (n[0] >= 0) {
                        p.edit().putLong("count", n[0]).putLong("today", n[1]).apply();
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

    /** {"total_users": N, "active_today": M} → {N, M} (pure, for the tests); -1 for what isn't there. */
    static long[] parseCount(String json) {
        long[] out = {-1, -1};
        try {
            com.google.gson.JsonObject o = com.google.gson.JsonParser.parseString(json).getAsJsonObject();
            out[0] = number(o, "total_users");
            out[1] = out[0] < 0 ? -1 : number(o, "active_today");
        } catch (RuntimeException e) {
            // not the counter's answer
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

    /** "1,234 users · 56 today" (pure, for the tests). */
    public static String label(long[] n) {
        // third review (MEDIUM): "Off" first (a phone that never agreed has no kept count either)
        if (n != null && n.length > 2 && n[2] == 0) return "Off";
        if (n == null || n[0] < 0) return "Counting…";
        String total = String.format(java.util.Locale.US, "%,d", n[0]) + (n[0] == 1 ? " user" : " users");
        return n[1] >= 0 ? total + " · " + String.format(java.util.Locale.US, "%,d", n[1]) + " today" : total;
    }

    /** A random UUID kept in the no-backup folder (made once). */
    static synchronized String installId(Context app) {
        File f = new File(app.getNoBackupFilesDir(), "install_id");
        try {
            if (f.isFile() && f.length() > 0 && f.length() < 100) {
                String id = new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8).trim();
                if (id.matches("[0-9a-f-]{36}")) return id;
            }
            String id = java.util.UUID.randomUUID().toString();
            File tmp = new File(f.getPath() + ".tmp");
            java.nio.file.Files.write(tmp.toPath(), id.getBytes(StandardCharsets.UTF_8));
            if (!tmp.renameTo(f)) throw new java.io.IOException("rename");
            return id;
        } catch (Exception e) {
            return java.util.UUID.randomUUID().toString();
        }
    }

    private static int post(String url, String body) throws java.io.IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        conn.setRequestMethod("POST");
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("User-Agent", AGENT);
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        conn.setFixedLengthStreamingMode(bytes.length);
        try {
            OutputStream out = conn.getOutputStream();
            out.write(bytes);
            out.close();
            return conn.getResponseCode();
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
