package com.sketchware.ai.guide;

import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * v2.1.7 (owner's directive "YOUTUBE WATCH-TIME & ONE-TIME GUIDANCE ENGINE", "SETTINGS REORDER, USER ANALYTICS"): the
 * creator's links and the tutorial videos, read from {@code config/app-control.json} so the owner can change them
 * without a release. Every link is checked for its kind (YouTube links only to YouTube, the WhatsApp channel only to a
 * WhatsApp channel, the website only to aitechapp.in, the counter only over https): whoever edits the file can't send
 * users anywhere else. A link that is missing or refused hides its button (never a button that does nothing).
 * <pre>
 * "youtube_playlist_id": "PLf1QWi3vk_Qg",             the course (hidden until its feed lists a video)
 * "youtube_playlist_rss_url": "https://www.youtube.com/feeds/videos.xml?playlist_id=PLf1QWi3vk_Qg"   (optional)
 * "youtube_channel_rss_url": "https://www.youtube.com/feeds/videos.xml?channel_id=UCJ3CJgGZfWunvRcegqX0Xtg"
 *                                                     (fallback while the course is empty: Sketchware videos only)
 * "youtube_channel_url": "https://www.youtube.com/@aitechapp?sub_confirmation=1",
 * "whatsapp_channel_url": "https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E",   (empty: row hidden)
 * "website_url": "https://aitechapp.in",
 * "analytics_url": "https://…/v1",                    the users counter (empty: off, no row)
 * "tutorials": {"beginner": "https://youtu.be/…", "update": …, "demo": …, "first_build": …, "next_step": …,
 *               "json": …, "github": …, "github_backup": …, "publish": …, "aab": …, "libraries": …}
 * </pre>
 */
public final class Creator {

    public static final String DEFAULT_CHANNEL = "https://www.youtube.com/@aitechapp";
    public static final String DEFAULT_WEBSITE = "https://aitechapp.in";
    /** @aitechapp's channel id (the channel page's externalId, 28 Nov 2026). */
    public static final String CHANNEL_ID = "UCJ3CJgGZfWunvRcegqX0Xtg";
    static final String FEED = "https://www.youtube.com/feeds/videos.xml?";
    public static final String[] TOPICS = {"beginner", "update", "demo", "first_build", "next_step", "json", "github",
            "github_backup", "publish", "aab", "libraries"};

    public String channelUrl = DEFAULT_CHANNEL;
    /** The 20-video course playlist id, or null. */
    public String playlistId;
    /** The course playlist's feed (youtube.com/feeds/videos.xml?playlist_id=…), or null. */
    public String playlistRssUrl;
    /** The channel's feed: the fallback while the course lists no video (only titles naming Sketchware count). */
    public String channelRssUrl = FEED + "channel_id=" + CHANNEL_ID;
    public String whatsappChannelUrl;
    public String websiteUrl = DEFAULT_WEBSITE;
    /** The users counter's endpoint (https), or null: off. */
    public String analyticsUrl;
    public final Map<String, String> tutorials = new LinkedHashMap<>();

    private Creator() {
    }

    public static Creator defaults() {
        return new Creator();
    }

    /** The channel's subscribe link (YouTube opens the Subscribe question). */
    public String subscribeUrl() {
        if (channelUrl.contains("sub_confirmation=")) return channelUrl;
        return channelUrl + (channelUrl.contains("?") ? "&" : "?") + "sub_confirmation=1";
    }

    /** The channel page without the subscribe question (shared links). */
    public String channelPage() {
        return channelUrl.replaceAll("[?&]sub_confirmation=1$", "");
    }

    /** The course playlist's page, or null. */
    public String playlistUrl() {
        return playlistId == null ? null : "https://www.youtube.com/playlist?list=" + playlistId;
    }

    /** A topic's video, else the course playlist, else null (its pill stays hidden). */
    public String tutorial(String topic) {
        String own = topic == null ? null : tutorials.get(topic);
        return own != null ? own : playlistUrl();
    }

    /** A topic's own video only (one-time cards that need the exact video). */
    public String ownTutorial(String topic) {
        return topic == null ? null : tutorials.get(topic);
    }

    public static Creator parse(JsonObject o) {
        Creator c = new Creator();
        if (o == null) return c;
        String channel = youtube(string(o, "youtube_channel_url"));
        if (channel != null) c.channelUrl = channel;
        String id = string(o, "youtube_playlist_id");
        if (id != null && id.trim().matches("[A-Za-z0-9_-]{10,64}")) c.playlistId = id.trim();
        String rss = string(o, "youtube_playlist_rss_url");
        if (rss != null) {
            String t = rss.trim();
            String prefix = FEED + "playlist_id=";
            if (t.startsWith(prefix) && t.substring(prefix.length()).matches("[A-Za-z0-9_-]{10,64}")) {
                c.playlistRssUrl = t;
                if (c.playlistId == null) c.playlistId = t.substring(prefix.length());
            }
        }
        if (c.playlistRssUrl == null && c.playlistId != null) c.playlistRssUrl = FEED + "playlist_id=" + c.playlistId;
        String channelRss = string(o, "youtube_channel_rss_url");
        if (channelRss != null) {
            String t = channelRss.trim();
            String prefix = FEED + "channel_id=";
            c.channelRssUrl = t.startsWith(prefix) && t.substring(prefix.length()).matches("UC[A-Za-z0-9_-]{22}") ? t : null;
        }
        c.whatsappChannelUrl = whatsappChannel(string(o, "whatsapp_channel_url"));
        String site = website(string(o, "website_url"));
        if (site != null) c.websiteUrl = site;
        c.analyticsUrl = https(string(o, "analytics_url"));
        if (o.has("tutorials") && o.get("tutorials").isJsonObject()) {
            JsonObject t = o.getAsJsonObject("tutorials");
            for (String topic : TOPICS) {
                String link = youtube(string(t, topic));
                if (link != null) c.tutorials.put(topic, link);
            }
        }
        return c;
    }

    // ------------------------------------------------------------------ link checks (pure, for the tests)

    /** https on youtube.com / www / m / youtu.be only. */
    static String youtube(String url) {
        URI u = uri(url);
        if (u == null) return null;
        String host = u.getHost().toLowerCase(Locale.ROOT);
        return host.equals("www.youtube.com") || host.equals("youtube.com") || host.equals("m.youtube.com")
                || host.equals("youtu.be") ? url.trim() : null;
    }

    /** https://(www.)whatsapp.com/channel/<id> only (no group invites, no wa.me numbers). */
    static String whatsappChannel(String url) {
        URI u = uri(url);
        if (u == null) return null;
        String host = u.getHost().toLowerCase(Locale.ROOT);
        if (!host.equals("whatsapp.com") && !host.equals("www.whatsapp.com")) return null;
        String path = u.getRawPath() == null ? "" : u.getRawPath();
        if (!path.matches("/channel/[A-Za-z0-9]{10,40}/?")) return null;
        return url.trim();
    }

    /** https://aitechapp.in or www.aitechapp.in only. */
    static String website(String url) {
        URI u = uri(url);
        if (u == null) return null;
        String host = u.getHost().toLowerCase(Locale.ROOT);
        return host.equals("aitechapp.in") || host.equals("www.aitechapp.in") ? url.trim() : null;
    }

    /** Any https link without user info or an odd port. */
    static String https(String url) {
        URI u = uri(url);
        return u == null ? null : url.trim();
    }

    private static URI uri(String url) {
        if (url == null) return null;
        String t = url.trim();
        if (t.isEmpty() || t.length() > 300 || t.contains("..") || t.contains(" ") || !t.startsWith("https://")) return null;
        try {
            URI u = new URI(t);
            if (!"https".equals(u.getScheme()) || u.getHost() == null || u.getUserInfo() != null) return null;
            if (u.getPort() != -1 && u.getPort() != 443) return null;
            return u;
        } catch (Exception e) {
            return null;
        }
    }

    private static String string(JsonObject o, String key) {
        if (o == null || !o.has(key)) return null;
        JsonElement e = o.get(key);
        if (e == null || !e.isJsonPrimitive()) return null;
        String s = e.getAsString();
        return s == null || s.trim().isEmpty() ? null : s;
    }
}
