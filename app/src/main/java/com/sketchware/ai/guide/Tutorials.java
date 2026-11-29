package com.sketchware.ai.guide;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import com.sketchware.ai.github.AppControl;
import com.sketchware.ai.github.GitHubViews;
import com.sketchware.ai.ui.ObAlertBuilder;
import com.sketchware.remod.R;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * v2.1.7 (owner's directive "YOUTUBE WATCH-TIME & ONE-TIME GUIDANCE ENGINE", channel @aitechapp): tutorial videos where
 * they help, each shown once.
 * <ul>
 * <li>The course playlist's feed (app-control {@code youtube_playlist_id} / {@code youtube_playlist_rss_url}) is read
 * when the app comes to the front, at most every 6 hours, on its own thread, and kept; Home shows a dismissible "New
 * Tutorial Video" card for a video published in the last 30 days that was neither opened nor closed.</li>
 * <li>One-time cards on Home: the beginner video on a fresh install only ({@code beginner_guide_shown}), the "New
 * update features" video after an update instead (once per version); the demo video the first time a demo is made;
 * the first-build video after the first successful Run ({@code first_build_guide_shown}); the "Next step" card with
 * Subscribe after the first exported APK or AAB.</li>
 * <li>"▶ Watch Tutorial" pills (JSON guide, Back up to GitHub, Publish, AAB export) and first-time reminder pills
 * (JSON blocks, GitHub blocks, AAB export, Libraries).</li>
 * </ul>
 * A video opens in the YouTube app ({@code com.google.android.youtube}), else in the browser. Every card and pill needs
 * a link in app-control (a topic's video, else the course playlist): without one nothing is shown.
 */
public final class Tutorials {

    static final String PREFS = "sketchware_ai_guide";
    public static final String YOUTUBE_PACKAGE = "com.google.android.youtube";
    static final long FEED_EVERY_MS = 6 * 60 * 60 * 1000L;
    static final long NEW_FOR_MS = 30L * 24 * 60 * 60 * 1000L;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    private static volatile boolean fetching;

    private Tutorials() {
    }

    /** One video of the feed. */
    public static final class Video {
        public String id;
        public String title;
        /** ms since 1970 (0: unknown). */
        public long published;

        public String url() {
            return "https://www.youtube.com/watch?v=" + id;
        }
    }

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static Creator creator(Context context) {
        AppControl.Config config = AppControl.cached(context);
        return config == null || config.creator == null ? Creator.defaults() : config.creator;
    }

    // ------------------------------------------------------------------ opening links

    /** A YouTube link in the YouTube app, else the browser; any other link in its app or the browser. */
    public static void open(Context context, String url) {
        if (url == null) return;
        Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        if (!(context instanceof Activity)) view.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        String host = Uri.parse(url).getHost();
        String app = host == null ? null : host.endsWith("youtube.com") || host.equals("youtu.be") ? YOUTUBE_PACKAGE
                : host.endsWith("whatsapp.com") ? "com.whatsapp" : null;
        if (app != null) {
            Intent inApp = new Intent(view).setPackage(app);
            try {
                context.startActivity(inApp);
                return;
            } catch (ActivityNotFoundException | SecurityException ignored) {
                // not installed (or disabled): the browser
            }
        }
        try {
            context.startActivity(view);
        } catch (ActivityNotFoundException | SecurityException e) {
            android.widget.Toast.makeText(context.getApplicationContext(), "No app on this phone opens " + url,
                    android.widget.Toast.LENGTH_LONG).show();
        }
    }

    // ------------------------------------------------------------------ the course feed

    /**
     * Reads the course feed when due (app start, back to the front); never on the main thread. The course playlist
     * first; while it lists no video (a new course) the channel's feed stands in, and from it only videos whose title
     * names Sketchware count (the channel also has other topics): until then no card is shown, never an empty one.
     */
    public static void refresh(Context context) {
        Context app = context.getApplicationContext();
        Creator c = creator(app);
        String key = c.playlistRssUrl + "|" + c.channelRssUrl;
        if ((c.playlistRssUrl == null && c.channelRssUrl == null) || fetching) return;
        SharedPreferences p = prefs(app);
        long now = System.currentTimeMillis();
        long at = p.getLong("feed_at", 0);
        if (key.equals(p.getString("feed_url", null)) && now - at < FEED_EVERY_MS && now >= at) return;
        // review (MEDIUM): after a failed read, 30 minutes before the next try (not one request per resume)
        long failed = p.getLong("feed_failed_at", 0);
        if (now - failed < 30 * 60 * 1000L && now >= failed) return;
        fetching = true;
        Thread t = new Thread(() -> {
            try {
                // review (MEDIUM): a playlist that can't be read (404, private, YouTube busy) falls through to the
                // channel's feed like an empty one
                List<Video> course = new ArrayList<>();
                boolean courseRead = false;
                if (c.playlistRssUrl != null) {
                    try {
                        course = parseFeed(get(c.playlistRssUrl));
                        courseRead = true;
                    } catch (Exception ignored) {
                        // the channel's feed stands in
                    }
                }
                // second review (LOW): an unreadable playlist and no channel feed is a failed read (the kept list stays)
                if (!courseRead && c.channelRssUrl == null) throw new java.io.IOException("no feed could be read");
                List<Video> videos = course;
                if (course.isEmpty() && c.channelRssUrl != null) videos = sketchwareOnly(parseFeed(get(c.channelRssUrl)));
                SharedPreferences.Editor e = p.edit().putString("feed_url", key).putLong("feed_at", System.currentTimeMillis())
                        .putString("feed", toJson(videos));
                // an unreadable playlist keeps what was known about it
                if (courseRead) e.putInt("course_videos", course.size());
                e.apply();
            } catch (Exception ignored) {
                p.edit().putLong("feed_failed_at", System.currentTimeMillis()).apply();
            } finally {
                fetching = false;
            }
        }, "TutorialFeed");
        t.setDaemon(true);
        t.start();
    }

    /** The channel feed's Sketchware videos (pure, for the tests). */
    static List<Video> sketchwareOnly(List<Video> videos) {
        List<Video> out = new ArrayList<>();
        for (Video v : videos) {
            if (v.title != null && v.title.toLowerCase(java.util.Locale.ROOT).contains("sketchware")) out.add(v);
        }
        return out;
    }

    /** The course playlist has at least one video (its last read said so): its rows and banner may show. */
    public static boolean courseReady(Context context) {
        return creator(context).playlistUrl() != null && prefs(context).getInt("course_videos", 0) > 0;
    }

    /**
     * The link for a topic: its own video (app-control's tutorials), else the course once it has a video, else null:
     * the pill or card stays hidden (an empty playlist would be a button that shows nothing).
     */
    public static String link(Context context, String topic) {
        Creator c = creator(context);
        String own = c.ownTutorial(topic);
        if (own != null) return own;
        return courseReady(context) ? c.playlistUrl() : null;
    }

    private static String get(String url) throws java.io.IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        conn.setInstanceFollowRedirects(true);
        conn.setRequestProperty("User-Agent", "SketchwareAI/" + com.sketchware.remod.BuildConfig.VERSION_NAME);
        try {
            if (conn.getResponseCode() != 200) throw new java.io.IOException("HTTP " + conn.getResponseCode());
            InputStream in = conn.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > 2 * 1024 * 1024) throw new java.io.IOException("feed too large");
            }
            return out.toString("UTF-8");
        } finally {
            conn.disconnect();
        }
    }

    private static final Pattern ENTRY = Pattern.compile("<entry>(.*?)</entry>", Pattern.DOTALL);
    private static final Pattern VIDEO_ID = Pattern.compile("<yt:videoId>([A-Za-z0-9_-]{6,20})</yt:videoId>");
    private static final Pattern TITLE = Pattern.compile("<title>(.*?)</title>", Pattern.DOTALL);
    private static final Pattern PUBLISHED = Pattern.compile("<published>([^<]+)</published>");

    /** YouTube's Atom feed: up to 25 entries, newest first as the feed lists them (pure, for the tests). */
    static List<Video> parseFeed(String xml) {
        List<Video> out = new ArrayList<>();
        if (xml == null) return out;
        Matcher m = ENTRY.matcher(xml);
        while (m.find() && out.size() < 25) {
            String e = m.group(1);
            Matcher id = VIDEO_ID.matcher(e);
            Matcher title = TITLE.matcher(e);
            if (!id.find() || !title.find()) continue;
            Video v = new Video();
            v.id = id.group(1);
            v.title = unescape(title.group(1).trim());
            if (v.title.length() > 140) v.title = v.title.substring(0, 140);
            Matcher pub = PUBLISHED.matcher(e);
            v.published = pub.find() ? time(pub.group(1).trim()) : 0;
            out.add(v);
        }
        return out;
    }

    static String unescape(String s) {
        return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&#39;", "'")
                .replace("&apos;", "'").replace("&amp;", "&");
    }

    /** "2026-11-20T10:00:00+00:00" → ms, 0 when it can't be read. */
    static long time(String iso) {
        try {
            java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssXXX", java.util.Locale.ROOT);
            return f.parse(iso).getTime();
        } catch (Exception e) {
            return 0;
        }
    }

    static String toJson(List<Video> videos) {
        com.google.gson.JsonArray a = new com.google.gson.JsonArray();
        for (Video v : videos) {
            com.google.gson.JsonObject o = new com.google.gson.JsonObject();
            o.addProperty("id", v.id);
            o.addProperty("title", v.title);
            o.addProperty("published", v.published);
            a.add(o);
        }
        return a.toString();
    }

    public static List<Video> kept(Context context) {
        List<Video> out = new ArrayList<>();
        String json = prefs(context).getString("feed", null);
        if (json == null) return out;
        try {
            for (com.google.gson.JsonElement e : com.google.gson.JsonParser.parseString(json).getAsJsonArray()) {
                com.google.gson.JsonObject o = e.getAsJsonObject();
                Video v = new Video();
                v.id = o.get("id").getAsString();
                v.title = o.get("title").getAsString();
                v.published = o.get("published").getAsLong();
                if (v.id.matches("[A-Za-z0-9_-]{6,20}")) out.add(v);
            }
        } catch (RuntimeException ignored) {
            // a damaged list: none until the next read
        }
        return out;
    }

    /** The newest video worth a card: published in the last 30 days, not opened, not closed (pure, for the tests). */
    static Video newest(List<Video> videos, String dismissed, String opened, long now) {
        Video best = null;
        for (Video v : videos) {
            if (v.published <= 0 || now - v.published > NEW_FOR_MS || v.published > now + 86400000L) continue;
            if (best == null || v.published > best.published) best = v;
        }
        if (best == null || best.id.equals(dismissed) || best.id.equals(opened)) return null;
        return best;
    }

    // ------------------------------------------------------------------ one-time decisions

    /**
     * The one-time Home card to show now (pure rule): "beginner" (fresh install, once), "update" (after an update, once
     * per update video: a video that was already there when the app was installed is never shown as news) or null.
     */
    static String onboardingCard(boolean freshInstall, boolean beginnerShown, boolean hasBeginner, String updateUrl,
                                 String updateUrlSeen) {
        if (freshInstall) return !beginnerShown && hasBeginner ? "beginner" : null;
        if (updateUrl != null && !updateUrl.equals(updateUrlSeen)) return "update";
        return null;
    }

    static boolean freshInstall(Context context) {
        try {
            android.content.pm.PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            return info.firstInstallTime == info.lastUpdateTime;
        } catch (Exception e) {
            return false;
        }
    }

    // ------------------------------------------------------------------ Home cards

    /** Fills Home's guide area (above the Demo row): the one-time card, then a new course video. */
    public static void homeCards(Activity activity, LinearLayout box) {
        if (box == null) return;
        box.removeAllViews();
        Creator c = creator(activity);
        SharedPreferences p = prefs(activity);
        boolean fresh = freshInstall(activity);
        String updateUrl = c.ownTutorial("update");
        if (fresh && updateUrl != null && p.getString("last_seen_update_video_url", null) == null) {
            // the update video of the version this phone installed first is not news for it
            p.edit().putString("last_seen_update_video_url", updateUrl)
                    .putInt("last_seen_update_video_version", com.sketchware.remod.BuildConfig.VERSION_CODE).apply();
        }
        String once = onboardingCard(fresh, p.getBoolean("beginner_guide_shown", false), link(activity, "beginner") != null,
                updateUrl, p.getString("last_seen_update_video_url", null));
        if ("beginner".equals(once)) {
            box.addView(card(activity, "Start here", "Build your first app in Sketchware AI (beginner video)",
                    link(activity, "beginner"), () -> p.edit().putBoolean("beginner_guide_shown", true).apply(), box));
        } else if ("update".equals(once)) {
            // a fresh install's beginner card is never shown after an update (it was for the first start)
            box.addView(card(activity, "New update features", "What's new in "
                            + com.sketchware.remod.BuildConfig.VERSION_NAME.replaceAll("-.*", "") + " (video)",
                    updateUrl, () -> p.edit().putString("last_seen_update_video_url", updateUrl)
                            .putInt("last_seen_update_video_version", com.sketchware.remod.BuildConfig.VERSION_CODE)
                            .putBoolean("beginner_guide_shown", true).apply(), box));
        }
        if (p.getBoolean("demo_guide_due", false) && !p.getBoolean("demo_guide_shown", false)
                && link(activity, "demo") != null) {
            box.addView(card(activity, "Your demo is ready", "How the demo works, block by block (video)",
                    link(activity, "demo"), () -> p.edit().putBoolean("demo_guide_shown", true).apply(), box));
        }
        Video v = newest(kept(activity), p.getString("video_dismissed", null), p.getString("video_opened", null),
                System.currentTimeMillis());
        if (v != null) {
            final String id = v.id;
            box.addView(card(activity, "New Tutorial Video", v.title, v.url(),
                    () -> p.edit().putString("video_dismissed", id).apply(), box));
        }
        if (UsersCounter.shouldAsk(activity)) box.addView(consentCard(activity, box));
        box.setVisibility(box.getChildCount() > 0 ? View.VISIBLE : View.GONE);
    }

    /** v2.1.7: asked once (when the owner's counter is set up): be counted in "App Users", anonymously. */
    static LinearLayout consentCard(Activity activity, LinearLayout box) {
        GitHubViews v = new GitHubViews(activity);
        LinearLayout card = new LinearLayout(activity);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackgroundResource(R.drawable.ob_glass);
        card.setPadding(v.dp(14), v.dp(12), v.dp(12), v.dp(12));
        TextView t = new TextView(activity, null, 0, R.style.Ob_Text);
        t.setText("Help count Sketchware AI users?");
        t.setTypeface(v.bold());
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        card.addView(t);
        TextView l = v.line("Sends a random install number once a day. No account, no name, no projects. Change it any "
                + "time in Settings.", false);
        l.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        card.addView(l, v.full(-1, 4));
        LinearLayout row = new LinearLayout(activity);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.END);
        Runnable gone = () -> {
            box.removeView(card);
            if (box.getChildCount() == 0) box.setVisibility(View.GONE);
        };
        row.addView(v.smallPill("No thanks", false, true, x -> {
            UsersCounter.setConsent(activity, false);
            gone.run();
        }), new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, v.dp(36)));
        LinearLayout.LayoutParams yes = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, v.dp(36));
        yes.leftMargin = v.dp(8);
        row.addView(v.smallPill("Count me in", true, true, x -> {
            UsersCounter.setConsent(activity, true);
            gone.run();
        }), yes);
        card.addView(row, v.full(-1, 10));
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        cp.topMargin = v.dp(10);
        card.setLayoutParams(cp);
        return card;
    }

    /** A demo was made: its video card waits on Home (once). */
    public static void demoMade(Context context) {
        prefs(context).edit().putBoolean("demo_guide_due", true).apply();
    }

    /**
     * A glass card: ▶ tile, title (orange caps), one or two lines, then ▶ Watch and ✕. Either one counts the card as
     * seen ({@code seen}) and takes it away.
     */
    static LinearLayout card(Activity activity, String title, String line, String url, Runnable seen, LinearLayout box) {
        GitHubViews v = new GitHubViews(activity);
        LinearLayout card = new LinearLayout(activity);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackgroundResource(R.drawable.ob_glass);
        card.setPadding(v.dp(12), v.dp(12), v.dp(8), v.dp(12));
        // top row: ▶ tile, title and line (whole, up to three lines at large font sizes), ✕
        LinearLayout top = new LinearLayout(activity);
        top.setOrientation(LinearLayout.HORIZONTAL);
        top.setGravity(Gravity.CENTER_VERTICAL);
        ImageView tile = new ImageView(activity);
        tile.setBackgroundResource(R.drawable.ob_tile_orange);
        tile.setImageResource(R.drawable.ob_ic_play);
        tile.setPadding(v.dp(10), v.dp(10), v.dp(10), v.dp(10));
        top.addView(tile, new LinearLayout.LayoutParams(v.dp(44), v.dp(44)));
        LinearLayout texts = new LinearLayout(activity);
        texts.setOrientation(LinearLayout.VERTICAL);
        TextView t = new TextView(activity, null, 0, R.style.Ob_Text);
        t.setText(title.toUpperCase(java.util.Locale.ROOT));
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        t.setLetterSpacing(0.08f);
        t.setTypeface(v.bold());
        t.setTextColor(v.color(R.color.ob_accent));
        texts.addView(t);
        TextView l = new TextView(activity, null, 0, R.style.Ob_Text);
        l.setText(line);
        l.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        l.setMaxLines(3);
        l.setEllipsize(android.text.TextUtils.TruncateAt.END);
        l.setPadding(0, v.dp(2), 0, 0);
        texts.addView(l);
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        tp.leftMargin = v.dp(12);
        tp.rightMargin = v.dp(4);
        top.addView(texts, tp);
        ImageView close = v.iconButton(R.drawable.ob_ic_close, "Close");
        Runnable gone = () -> {
            box.removeView(card);
            if (box.getChildCount() == 0) box.setVisibility(View.GONE);
        };
        close.setOnClickListener(x -> {
            seen.run();
            gone.run();
        });
        top.addView(close, new LinearLayout.LayoutParams(v.dp(40), v.dp(40)));
        card.addView(top);
        // bottom row: ▶ Watch at the right, under the text
        TextView watch = v.smallPill("▶ Watch", true, true, x -> {
            seen.run();
            open(activity, url);
            gone.run();
        });
        LinearLayout.LayoutParams wp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, v.dp(36));
        wp.gravity = Gravity.END;
        wp.topMargin = v.dp(8);
        wp.rightMargin = v.dp(4);
        card.addView(watch, wp);
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        cp.topMargin = v.dp(10);
        card.setLayoutParams(cp);
        return card;
    }

    // ------------------------------------------------------------------ pills

    /** "▶ Watch Tutorial" for a topic, or null when app-control has no video for it (the caller adds nothing). */
    public static TextView watchPill(Activity activity, String topic) {
        String url = link(activity, topic);
        if (url == null) return null;
        return new GitHubViews(activity).smallPill("▶ Watch Tutorial", false, true, x -> open(activity, url));
    }

    /** The "Subscribe to @aitechapp" pill (YouTube's subscribe question in the YouTube app). */
    public static TextView subscribePill(Activity activity) {
        Creator c = creator(activity);
        return new GitHubViews(activity).smallPill("Subscribe to @aitechapp", true, true, x -> open(activity, c.subscribeUrl()));
    }

    /**
     * The first time a feature's screen opens: a floating "New here? ▶ Watch how" pill at the bottom for 8 seconds
     * (once per feature). Nothing without a video for the topic.
     */
    public static void remindOnce(Activity activity, String topic, String text) {
        SharedPreferences p = prefs(activity);
        String key = "reminded_" + topic;
        if (p.getBoolean(key, false)) return;
        String url = link(activity, topic);
        if (url == null) return;
        // review (LOW): after the screen's own content is set (a pill added before setContentView would be removed)
        MAIN.post(() -> addReminder(activity, key, url, text));
    }

    private static void addReminder(Activity activity, String key, String url, String text) {
        if (activity.isFinishing() || activity.isDestroyed()) return;
        SharedPreferences p = prefs(activity);
        if (p.getBoolean(key, false)) return;
        View root = activity.findViewById(android.R.id.content);
        if (!(root instanceof FrameLayout)) return;
        p.edit().putBoolean(key, true).apply();
        GitHubViews v = new GitHubViews(activity);
        TextView pill = v.smallPill("▶ " + text, true, true, null);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, v.dp(40),
                Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        lp.bottomMargin = v.dp(28);
        lp.leftMargin = v.dp(16);
        lp.rightMargin = v.dp(16);
        pill.setElevation(v.dp(8));
        pill.setMaxLines(1);
        pill.setEllipsize(android.text.TextUtils.TruncateAt.END);
        pill.setOnClickListener(x -> {
            ((FrameLayout) root).removeView(pill);
            open(activity, url);
        });
        ((FrameLayout) root).addView(pill, lp);
        MAIN.postDelayed(() -> {
            if (pill.getParent() == root) ((FrameLayout) root).removeView(pill);
        }, 8000);
    }

    // ------------------------------------------------------------------ after a build or export

    /** After a successful Run: the first time only, the "first app built" video (when there is one). */
    public static void afterFirstBuild(Activity activity) {
        SharedPreferences p = prefs(activity);
        if (p.getBoolean("first_build_guide_shown", false)) return;
        String url = link(activity, "first_build");
        if (url == null) return;
        // review (LOW): counted as shown only once it is on screen
        if (sheet(activity, "Your first app is built!", "Install it, then watch what to do next: change screens, add "
                + "blocks, export it.", "▶ Watch: after your first build", url, false) != null) {
            p.edit().putBoolean("first_build_guide_shown", true).apply();
        }
    }

    /** After an exported APK or AAB (the first time only): the "Next Step Tutorial" card with Subscribe. */
    public static void afterExport(Activity activity) {
        SharedPreferences p = prefs(activity);
        if (p.getBoolean("next_step_shown", false)) return;
        String url = link(activity, "next_step");
        if (url == null) return;
        if (sheet(activity, "Next step tutorial", "Your app is exported. Next: publish it, add a store listing, and grow "
                + "it. Watch the next lesson.", "▶ Watch the next step", url, true) != null) {
            p.edit().putBoolean("next_step_shown", true).apply();
        }
    }

    static AlertDialog sheet(Activity activity, String title, String text, String action, String url, boolean subscribe) {
        if (activity.isFinishing() || activity.isDestroyed()) return null;
        ScrollView scroll = new ScrollView(activity);
        final AlertDialog[] made = new AlertDialog[1];
        scroll.addView(sheetContent(activity, title, text, action, url, subscribe, () -> {
            if (made[0] != null) made[0].dismiss();
        }));
        AlertDialog dialog = new ObAlertBuilder(activity, R.style.SketchwareAI_GlassAlertDialog).setView(scroll)
                .setNegativeButton("Later", null).create();
        made[0] = dialog;
        try {
            dialog.show();
        } catch (RuntimeException e) {
            return null;
        }
        return dialog;
    }

    /** The tutorial sheet's column: header, the words, the watch button, Subscribe (also for the render tests). */
    static LinearLayout sheetContent(Activity activity, String title, String text, String action, String url,
                                     boolean subscribe, Runnable dismiss) {
        GitHubViews v = new GitHubViews(activity);
        LinearLayout content = new LinearLayout(activity);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(v.dp(20), v.dp(8), v.dp(20), v.dp(8));
        content.addView(v.header(R.drawable.ob_ic_play, title, "Sketchware AI tutorials · @aitechapp"));
        TextView body = v.line(text, false);
        body.setTextColor(v.color(R.color.ob_text));
        content.addView(body, v.full(-1, 14));
        TextView watch = v.pill(action, false, true, x -> {
            dismiss.run();
            open(activity, url);
        });
        content.addView(watch, v.full(52, 18));
        if (subscribe) content.addView(subscribePill(activity), v.full(44, 10));
        return content;
    }
}
