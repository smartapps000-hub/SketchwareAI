package h;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;

import static h.Main.CTX;
import static h.Main.OUT;
import static h.R.*;

/**
 * v1.9.8/v1.9.9/v2.0.0/v2.0.1: the parts of GitHub sign-in and cloud backup that run without a network, with the shipped APK's classes:
 * the token store (a software AES key stands in for the Android Keystore's, which can't run here), the streamed
 * base64, backup paths, and a real .swb of the project restored as a new project with a free id (ProjectIds), plus
 * the restore fixes (leftover folders, ../ entries). ART here can't open sockets (libcore always creates IPv6 ones
 * and this machine has no IPv6): the Device Flow and the REST calls run in tools/jvm-tests/GitHubClientTest.
 * Usage: githubtest <sc_id of a project to back up and restore>. Prints GITHUB CHECK lines and "GITHUBTEST n/n ok".
 */
public final class GitHubTest {
    private static int ok, total;

    static void check(String name, boolean result, Object detail) {
        total++;
        if (result) ok++;
        OUT.println("GITHUB CHECK " + (result ? "ok  " : "FAIL") + " " + name + (detail == null ? "" : " - " + detail));
    }

    /** v2.0.5: throws a checked exception (a job's Cancelled) out of a proxy handler as it is. */
    @SuppressWarnings("unchecked")
    static <T extends Throwable> void sneaky(Throwable t) throws T {
        throw (T) t;
    }

    /** v2.0.3: polls {@code condition} until it holds or {@code millis} pass; true when it held. */
    static boolean waitFor(java.util.function.BooleanSupplier condition, long millis) throws InterruptedException {
        long end = System.currentTimeMillis() + millis;
        while (System.currentTimeMillis() < end) {
            if (condition.getAsBoolean()) return true;
            Thread.sleep(50);
        }
        return condition.getAsBoolean();
    }

    static void run(String scId) throws Throwable {
        // --- base64 streaming = java.util.Base64
        int[] sizes = {0, 1, 2, 3, 4, 5, 49151, 49152, 49153, 100003};
        boolean same = true;
        for (int n : sizes) {
            byte[] data = new byte[n];
            new java.util.Random(n).nextBytes(data);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            call(c("com.sketchware.ai.github.GitHubHttp$Base64Stream"), "encode", new java.io.ByteArrayInputStream(data), out);
            same &= java.util.Base64.getEncoder().encodeToString(data).equals(out.toString("US-ASCII"));
        }
        check("base64 stream equals java.util.Base64 for " + sizes.length + " sizes", same, null);

        // --- Android's HttpURLConnection takes PATCH (the update-ref call); no connection is made
        java.net.HttpURLConnection patch = (java.net.HttpURLConnection) new java.net.URL("https://api.github.com/x").openConnection();
        String patchProblem = null;
        try {
            patch.setRequestMethod("PATCH");
        } catch (java.net.ProtocolException e) {
            patchProblem = e.toString();
        }
        check("Android's HttpURLConnection accepts PATCH", patchProblem == null && "PATCH".equals(patch.getRequestMethod()), patchProblem);

        // --- token store (software AES key standing in for the Keystore's), v1.9.9: bound to the device
        String token = "gho_fake_token_123";
        SecretKey key = KeyGenerator.getInstance("AES").generateKey();
        Object[] current = {key};
        boolean[] deleted = {false};
        Object keys = proxy("com.sketchware.ai.github.TokenStore$KeySource", (m, a) -> {
            if (m.equals("key")) return current[0];
            if (m.equals("delete")) deleted[0] = true;
            return null;
        });
        String[] device = {"android-id-1|cert-A"};
        Object binding = proxy("com.sketchware.ai.github.TokenStore$DeviceBinding", (m, a) -> m.equals("device") ? device[0] : null);
        Object prefs = call(CTX, "getSharedPreferences", "sketchware_ai_github_test", 0);
        Object store = neu("com.sketchware.ai.github.TokenStore", prefs, keys, binding);
        call(store, "save", token, "octo", "583231");
        String stored = (String) call(prefs, "getString", "token", null);
        check("stored as v2:iv:ciphertext (AES-GCM), token not readable", stored != null && stored.startsWith("v2:")
                && stored.split(":").length == 3 && !stored.contains(token), stored);
        Object again = neu("com.sketchware.ai.github.TokenStore", prefs, keys, binding);
        check("read back with login and user id", token.equals(call(again, "token")) && "octo".equals(call(again, "login"))
                && "583231".equals(call(again, "userId")), null);
        String first = stored;
        call(store, "save", token, "octo", "583231");
        check("new IV every save", !first.equals(call(prefs, "getString", "token", null)), null);
        // v2.0.3 (owner: "never auto-logout"): a token that can't be read gives nothing, but stays stored (login kept),
        // with the reason; only "Sign out" (clear) removes it
        current[0] = KeyGenerator.getInstance("AES").generateKey();
        check("v2.0.3: other key: nothing returned, the sign-in kept, the reason given", call(again, "token") == null
                && "octo".equals(call(again, "login")) && String.valueOf(call(again, "problem")).contains("bound to another"),
                call(again, "problem"));
        current[0] = key;
        check("v2.0.3: ... the right key again: the same token (nothing was removed)", token.equals(call(again, "token"))
                && call(again, "problem") == null, null);
        device[0] = "android-id-2|cert-A";
        check("app data copied to another phone (other ANDROID_ID): unreadable there; v2.0.3: kept, not removed",
                call(again, "token") == null && "octo".equals(call(again, "login"))
                        && call(prefs, "getString", "token", null) != null, null);
        device[0] = "android-id-1|cert-B";
        check("another signing certificate (a re-signed copy): unreadable", call(again, "token") == null, null);
        device[0] = "android-id-1|cert-A";
        check("v2.0.3: back on this phone and app: readable again", token.equals(call(again, "token")), null);
        Object editor = call(prefs, "edit");
        call(editor, "putString", "user_id", "999");
        call(editor, "commit");
        check("session moved to another user id: unreadable (kept)", call(again, "token") == null
                && "octo".equals(call(again, "login")), null);
        call(store, "save", token, "octo", "583231");
        // v2.0.3: sealed in a run that couldn't read the certificate ("?"): opens with the full binding, sealed again
        device[0] = "android-id-1|?";
        call(store, "save", token, "octo", "583231");
        String partial = (String) call(prefs, "getString", "token", null);
        device[0] = "android-id-1|cert-A";
        boolean opened = token.equals(call(again, "token"));
        String resealed = (String) call(prefs, "getString", "token", null);
        device[0] = "android-id-9|cert-Z";
        boolean strict = call(again, "token") == null;
        device[0] = "android-id-1|cert-A";
        check("v2.0.3: a sign-in sealed while the certificate couldn't be read opens, is sealed again with the whole "
                + "binding, and still no other phone's binding opens it", opened && !partial.equals(resealed) && strict
                && token.equals(call(again, "token")), null);
        String v2 = (String) call(prefs, "getString", "token", null);
        Object editor1 = call(prefs, "edit");
        call(editor1, "putString", "token", "v1:" + v2.substring(3));
        call(editor1, "commit");
        check("a v1.9.8 token (v1, not bound): unreadable, the reason says so (sign in again)", call(again, "token") == null
                && String.valueOf(call(again, "problem")).contains("older version"), call(again, "problem"));
        call(store, "save", token, "octo", "583231");
        call(store, "clear");
        check("sign-out removes token, login, user id and key", call(store, "token") == null && call(store, "userId") == null
                && call(prefs, "getString", "user_id", null) == null && deleted[0], null);

        // --- AuthGuard: required only when the last app-control.json said so; a session = a token that decrypts
        Class<?> guard = c("com.sketchware.ai.github.AuthGuard");
        Class<?> control = c("com.sketchware.ai.github.AppControl");
        Object controlPrefs = call(CTX, "getSharedPreferences", "sketchware_ai_app_control", 0);
        Object e0 = call(controlPrefs, "edit");
        call(e0, "remove", "last");
        call(e0, "commit");
        call(guard, "reset");
        check("gate: never read app-control.json -> not required", Boolean.FALSE.equals(call(guard, "required", CTX)), null);
        Object e1 = call(controlPrefs, "edit");
        call(e1, "putString", "last", "{\"require_login\":true}");
        call(e1, "commit");
        set(control, "fetchedOnline", false);
        check("gate: require_login true, but not read from GitHub in this run (offline start) -> not required",
                Boolean.FALSE.equals(call(guard, "required", CTX)), null);
        set(control, "fetchedOnline", true);
        check("gate: require_login true, read online in this run -> required", Boolean.TRUE.equals(call(guard, "required", CTX)), null);
        Object appPrefs = call(CTX, "getSharedPreferences", "sketchware_ai_github", 0);
        check("gate: no stored sign-in -> no session", appPrefs != null && call(appPrefs, "getString", "token", null) == null
                && Boolean.FALSE.equals(call(guard, "verifyHardwareBoundSession", CTX)), null);
        Class<?> signIn = c("com.sketchware.ai.github.SignIn");
        boolean lifts = true;
        for (String code : new String[]{"device_flow_disabled", "no_client_id", "keystore", "incorrect_client_credentials"}) {
            lifts &= Boolean.TRUE.equals(call(signIn, "cannotWork", code));
        }
        boolean keeps = Boolean.FALSE.equals(call(signIn, "cannotWork", "network"))
                && Boolean.FALSE.equals(call(signIn, "cannotWork", "access_denied"))
                && Boolean.FALSE.equals(call(signIn, "cannotWork", "expired_token"));
        call(guard, "markUnavailable");
        check("gate: a sign-in that can't work here (Device Flow off, no Client ID, Keystore, no browser) lifts it for the run;"
                + " network, cancel, expiry don't", lifts && keeps && Boolean.FALSE.equals(call(guard, "required", CTX)), null);
        set(guard, "unavailable", false);
        check("account read after approval: 5xx, 429, 403 waited out; 401 and others not",
                Boolean.TRUE.equals(call(signIn, "isPassing", "http_502")) && Boolean.TRUE.equals(call(signIn, "isPassing", "http_429"))
                        && Boolean.TRUE.equals(call(signIn, "isPassing", "http_403")) && Boolean.FALSE.equals(call(signIn, "isPassing", "unauthorized"))
                        && Boolean.FALSE.equals(call(signIn, "isPassing", "http_404")) && Boolean.FALSE.equals(call(signIn, "isPassing", "bad_answer")), null);
        check("v2.0.1: GitHub's rate limit is waited out too; its message is one short line",
                Boolean.TRUE.equals(call(signIn, "isPassing", "rate_limited"))
                        && ((String) call(signIn, "shortMessage", "rate_limited")).startsWith("GitHub got too many requests"), null);
        // v2.0.1: closing the sign-in window pauses: the code stays saved for the next window; cancel removes it
        Object signer = call(signIn, "get", CTX);
        Object code = neu("com.sketchware.ai.github.DeviceFlow$Code");
        set(code, "deviceCode", "dc-pause");
        set(code, "userCode", "ABCD-1234");
        set(code, "interval", 5);
        set(code, "expiresAt", System.currentTimeMillis() + 600_000L);
        call(signer, "save", code);
        call(signer, "pause");
        Object kept = call(signer, "loadSaved");
        boolean keptOk = kept != null && "dc-pause".equals(get(kept, "deviceCode")) && call(signer, "pending") == null;
        call(signer, "cancel");
        check("v2.0.1: closing the window keeps the code (no new code next time); cancel removes it",
                keptOk && call(signer, "loadSaved") == null, kept);
        Object e2 = call(controlPrefs, "edit");
        call(e2, "putString", "last", "{\"require_login\":false}");
        call(e2, "commit");
        check("gate: require_login false -> not required", Boolean.FALSE.equals(call(guard, "required", CTX)), null);
        Object e3 = call(controlPrefs, "edit");
        call(e3, "remove", "last");
        call(e3, "commit");
        set(control, "fetchedOnline", false);
        check("sign-in errors are one short line", "Sign-in was cancelled.".equals(call(signIn, "shortMessage", "access_denied"))
                && "The code expired. Tap Sign in again.".equals(call(signIn, "shortMessage", "expired_token"))
                && "No internet connection.".equals(call(signIn, "shortMessage", "network"))
                && "Sign-in didn't work. Please try again.".equals(call(signIn, "shortMessage", "anything_else")), null);

        // --- v2.0.0: links for "Import from GitHub", the in-app sign-in window's allowed pages and code script
        Class<?> imp = c("com.sketchware.ai.github.GitHubImport");
        Object repo = call(imp, "parse", "https://github.com/pub/demo");
        Object git = call(imp, "parse", "github.com/pub/demo.git");
        Object blob = call(imp, "parse", "https://github.com/pub/demo/blob/main/backups/App%20One.swb");
        Object raw = call(imp, "parse", "https://raw.githubusercontent.com/o/r/refs/heads/dev/x/a.swb");
        Object tree = call(imp, "parse", "https://github.com/pub/demo/tree/v2/backups");
        check("import links: repository, .git, file (decoded), raw with refs/heads, folder", repo != null && "pub".equals(get(repo, "owner"))
                && "demo".equals(get(repo, "repo")) && "".equals(get(repo, "path")) && get(repo, "ref") == null
                && Boolean.FALSE.equals(get(repo, "file"))
                && git != null && "demo".equals(get(git, "repo"))
                && blob != null && Boolean.TRUE.equals(get(blob, "file")) && "backups/App One.swb".equals(get(blob, "path"))
                && "main".equals(get(blob, "ref"))
                && raw != null && "dev".equals(get(raw, "ref")) && "x/a.swb".equals(get(raw, "path"))
                && tree != null && "v2".equals(get(tree, "ref")) && "backups".equals(get(tree, "path"))
                && Boolean.FALSE.equals(get(tree, "file")), raw == null ? null : get(raw, "path"));
        boolean refused = true;
        for (String bad : new String[]{"https://github.com/pub/demo/blob/main/readme.md", "https://gitlab.com/pub/demo",
                "https://github.com/pub", "https://github.com/pub/demo/blob/main/../a.swb", "https://github.com/pub/demo/blob/main/%2e%2e/a.swb",
                "https://github.com/pub/demo/issues/1", "", "not a link at all", "https://evilgithub.com/pub/demo"}) {
            refused &= call(imp, "parse", bad) == null;
        }
        check("import links: other hosts, other pages, non-.swb files, .. refused", refused, null);
        Class<?> auth = c("com.sketchware.ai.github.GitHubInAppAuthDialog");
        Class<?> uriClass = c("android.net.Uri");
        boolean pages = Boolean.TRUE.equals(call(auth, "allowed", call(uriClass, "parse", "https://github.com/login/device")))
                && Boolean.TRUE.equals(call(auth, "allowed", call(uriClass, "parse", "https://gist.github.com/x")))
                && Boolean.FALSE.equals(call(auth, "allowed", call(uriClass, "parse", "http://github.com/login")))
                && Boolean.FALSE.equals(call(auth, "allowed", call(uriClass, "parse", "https://evilgithub.com/login")))
                && Boolean.FALSE.equals(call(auth, "allowed", call(uriClass, "parse", "https://accounts.google.com/o/oauth2")));
        check("sign-in window: https github.com and its subdomains only", pages, null);
        // v2.0.2: "Continue with Google / Apple" addresses start the browser sign-in instead of loading
        boolean social = Boolean.TRUE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://github.com/sessions/social/google/initiate?return_to=x")))
                && Boolean.TRUE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://accounts.google.com/o/oauth2/v2/auth?client_id=1")))
                && Boolean.TRUE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://appleid.apple.com/auth/authorize")))
                && Boolean.FALSE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://github.com/login/device")))
                && Boolean.FALSE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://github.com/signup")))
                && Boolean.FALSE.equals(call(auth, "isSocialSignIn", call(uriClass, "parse", "https://www.google.com/search?q=github")));
        check("v2.0.2: GitHub's social sign-in and the Google / Apple sign-in hosts go to the browser; other pages don't", social, null);
        String social2 = (String) get(auth, "SOCIAL_SCRIPT");
        check("v2.0.2: the social-button script only navigates to the hand-off address (no bridge, no field read)",
                social2.contains("location.href='sketchware-ai://browser-sign-in'") && !social2.contains(".value")
                        && !social2.contains("password"), social2.length());
        String script = (String) call(auth, "fillScript", "AB12-CD34');alert(1);//");
        check("sign-in window: the code script carries only letters, digits and hyphens of the code",
                script.endsWith("('AB12-CD34alert1')") && script.contains("location.pathname.indexOf('/login/device')"), script.substring(script.length() - 24));

        // --- app-control.json (config/app-control.json of the repository): notices, never a lock
        String repoFile = new String(java.nio.file.Files.readAllBytes(new File(System.getProperty("h.appcontrol",
                "/home/user/SketchwareAI/config/app-control.json")).toPath()), "UTF-8");
        Object shipped = call(control, "parse", repoFile);
        String lfs216 = "https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.8.apk";
        String releaseUrl216 = "https://github.com/smartapps000-hub/SketchwareAI/releases/download/v2.1.8/Sketchware_AI_v2.1.8.apk";
        check("repository's app-control.json reads: enabled, min 215, no login", shipped != null
                && Boolean.TRUE.equals(get(shipped, "appEnabled")) && Integer.valueOf(215).equals(get(shipped, "minVersionCode"))
                && Boolean.FALSE.equals(get(shipped, "requireLogin")), null);
        check("v2.1.8 (215) with it: no notice (its status message is for 214 and older)",
                call(control, "decide", shipped, 215, false, null) == null, null);
        Object old212 = call(control, "decide", shipped, 214, false, null);
        check("v2.1.7 (214): Update with the v2.1.8 binaries link (update_url, what v2.1.5 and older read), required "
                        + "(owner's word of 30 Nov: force_update true)",
                old212 != null && "update".equals(get(old212, "kind")) && Boolean.TRUE.equals(get(old212, "force"))
                        && String.valueOf(get(old212, "url")).equals(lfs216)
                        && String.valueOf(get(old212, "text")).startsWith("Sketchware AI v2.1.8 is ready"),
                old212 == null ? null : get(old212, "url"));
        Object old198 = call(control, "decide", shipped, 208, false, null);
        check("an older version (v2.1.1, 208): Update with the v2.1.8 link and the file's words in v2.1.1's own dialog",
                old198 != null && "update".equals(get(old198, "kind"))
                && String.valueOf(get(old198, "url")).equals(lfs216)
                && String.valueOf(get(old198, "text")).startsWith("Sketchware AI v2.1.8 is ready"),
                old198 == null ? null : get(old198, "url"));
        java.util.List<?> shippedLinks = (java.util.List<?>) get(shipped, "updateUrls");
        check("v2.1.8: the repository's file names the APK's SHA-256 (the in-app updater checks it), latest 215 "
                        + "\"v2.1.8\", the card's reason, three key features and three fixes; links: the GitHub Release "
                        + "asset first, the binaries copy second; the sign-in gates on; required since 30 Nov",
                String.valueOf(get(shipped, "updateSha256")).matches("[0-9a-f]{64}")
                        && Integer.valueOf(215).equals(get(shipped, "latestVersionCode"))
                        && "v2.1.8".equals(get(shipped, "latestVersionName")) && Boolean.TRUE.equals(get(shipped, "forceUpdate"))
                        && ((java.util.List<?>) get(shipped, "updateNotes")).size() == 3
                        && ((java.util.List<?>) get(shipped, "updateFixes")).size() == 3
                        && String.valueOf(get(shipped, "updateReason")).startsWith("Stay signed in")
                        && shippedLinks.size() == 2 && releaseUrl216.equals(shippedLinks.get(0)) && lfs216.equals(shippedLinks.get(1))
                        && Boolean.TRUE.equals(get(shipped, "signInGates")),
                get(shipped, "updateSha256") + " " + shippedLinks);
        Object creator217 = get(shipped, "creator");
        check("v2.1.7: the repository's creator links: subscribe link, course PLf1QWi3vk_Qg (+ its feed), channel feed "
                        + "fallback UCJ3CJgGZfWunvRcegqX0Xtg, the official WhatsApp channel, aitechapp.in; v2.1.8: install.bin ping, "
                        + "stats.json on gh-pages, share link aitechapp.in with the file's words",
                "https://www.youtube.com/@aitechapp?sub_confirmation=1".equals(call(creator217, "subscribeUrl"))
                        && "https://www.youtube.com/@aitechapp".equals(call(creator217, "channelPage"))
                        && "PLf1QWi3vk_Qg".equals(get(creator217, "playlistId"))
                        && "https://www.youtube.com/feeds/videos.xml?playlist_id=PLf1QWi3vk_Qg".equals(get(creator217, "playlistRssUrl"))
                        && "https://www.youtube.com/playlist?list=PLf1QWi3vk_Qg".equals(call(creator217, "playlistUrl"))
                        && "https://www.youtube.com/feeds/videos.xml?channel_id=UCJ3CJgGZfWunvRcegqX0Xtg".equals(get(creator217, "channelRssUrl"))
                        && "https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E".equals(get(creator217, "whatsappChannelUrl"))
                        && "https://aitechapp.in".equals(get(creator217, "websiteUrl"))
                        // v2.1.8: the GitHub-native counter and the share link from the same file
                        && "https://github.com/smartapps000-hub/SketchwareAI/releases/download/app-stats/install.bin".equals(get(creator217, "installPingUrl"))
                        && "https://raw.githubusercontent.com/smartapps000-hub/SketchwareAI/gh-pages/stats.json".equals(get(creator217, "statsUrl"))
                        && "https://aitechapp.in".equals(get(creator217, "shareUrl"))
                        && String.valueOf(get(creator217, "shareText")).endsWith("Website: {url}"),
                get(creator217, "playlistId") + " " + get(creator217, "whatsappChannelUrl"));
        // 30 Nov: the owner's short link first; v2.1.8 accepts only aitechapp.in as share_url, so the site stays once
        String shippedShare = (String) call(c("com.sketchware.ai.ui.SettingsActivity"), "shareText",
                get(creator217, "shareText"), get(creator217, "shareUrl"), call(creator217, "channelPage"),
                get(creator217, "whatsappChannelUrl"));
        check("30 Nov: Share with the repository's words: Sketchware AI v2.1.8, the release date, the short link "
                        + "https://is.gd/SketchwareAI as the download line, the site once (Website:), no GitHub file link",
                shippedShare.startsWith("Sketchware AI v2.1.8 (released 29 Nov 2026): ")
                        && shippedShare.contains("\n\nDownload the APK: https://is.gd/SketchwareAI\nWebsite: https://aitechapp.in\n")
                        && shippedShare.indexOf("aitechapp.in") == shippedShare.lastIndexOf("aitechapp.in")
                        && !shippedShare.contains("{url}") && !shippedShare.contains("github.com")
                        && shippedShare.contains("\nTutorials on YouTube: https://www.youtube.com/@aitechapp")
                        && shippedShare.contains("\nWhatsApp channel: https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E"),
                shippedShare);
        Object forced = call(control, "parse", "{\"min_version_code\":300,\"force_update\":true,\"update_sha256\":\""
                + "ABCDEF0123456789abcdef0123456789ABCDEF0123456789abcdef0123456789\",\"latest_version_code\":301,"
                + "\"latest_version_name\":\"v3.0.1\",\"coming_soon\":\"  Wear OS projects  \","
                + "\"update_url\":\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\"}");
        Object forcedNotice = call(control, "decide", forced, 207, true, null);
        check("v2.1.0: a forced update: the notice can't be put off; the SHA-256 kept in lower case; latest and "
                        + "\"coming soon\" read (trimmed)",
                forcedNotice != null && Boolean.TRUE.equals(get(forcedNotice, "force"))
                        && "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789".equals(get(forced, "updateSha256"))
                        && Integer.valueOf(301).equals(get(forced, "latestVersionCode")) && "v3.0.1".equals(get(forced, "latestVersionName"))
                        && "Wear OS projects".equals(get(forced, "comingSoon")), get(forced, "comingSoon"));
        check("v2.1.0: a SHA-256 that isn't 64 hex digits is ignored (the updater then opens the link in the browser)",
                get(call(control, "parse", "{\"update_sha256\":\"abc\"}"), "updateSha256") == null
                        && get(call(control, "parse", "{\"update_sha256\":\"" + new String(new char[64]).replace((char) 0, (char) 103) + "\"}"), "updateSha256") == null,
                null);
        Class<?> updater = c("com.sketchware.ai.github.AppUpdater");
        Object newerRelease = call(control, "parse", "{\"min_version_code\":1,\"latest_version_code\":99999,"
                + "\"update_url\":\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\"}");
        check("v2.1.0: Settings offers an update when a newer release is out (not only below the minimum); none without a "
                        + "link or for this version",
                Boolean.TRUE.equals(call(updater, "newerAvailable", newerRelease))
                        && Boolean.FALSE.equals(call(updater, "newerAvailable", call(control, "parse", "{\"latest_version_code\":99999}")))
                        && Boolean.FALSE.equals(call(updater, "newerAvailable", shipped)), null);
        // --- v2.1.0: the Play Store list kept on the phone, the sound switch, this install's id
        Class<?> storeClass = c("com.sketchware.ai.github.PlayStore");
        Object app1 = neu("com.sketchware.ai.github.PlayStore$App");
        set(app1, "owner", "ann");
        set(app1, "repo", "SketchwareAI-Notes");
        set(app1, "number", 11L);
        set(app1, "title", "Notes Pro");
        set(app1, "video", "https://youtu.be/abc");
        @SuppressWarnings("unchecked")
        List<String> app1Shots = (List<String>) get(app1, "screenshots");
        app1Shots.add("https://raw.githubusercontent.com/ann/SketchwareAI-Notes/main/playstore/screenshots/01.jpg");
        app1Shots.add("https://evil.example/x.jpg");
        Object app2 = neu("com.sketchware.ai.github.PlayStore$App");
        set(app2, "owner", "cy");
        set(app2, "repo", "SketchwareAI-Public-Timer");
        call(storeClass, "save", CTX, java.util.Arrays.asList(app1, app2));
        @SuppressWarnings("unchecked")
        List<Object> storeKept = (List<Object>) call(storeClass, "cached", CTX);
        check("v2.1.0: the Play Store list is kept on the phone for offline use (pictures from GitHub's file host only)",
                storeKept.size() == 2 && "Notes Pro".equals(call(storeKept.get(0), "name")) && Long.valueOf(11).equals(get(storeKept.get(0), "number"))
                        && ((List<?>) get(storeKept.get(0), "screenshots")).size() == 1 && "Timer".equals(call(storeKept.get(1), "name")),
                storeKept.size());
        Object app1b = neu("com.sketchware.ai.github.PlayStore$App");
        set(app1b, "owner", "Ann");
        set(app1b, "repo", "sketchwareai-notes");
        set(app1b, "title", "Notes 2");
        call(storeClass, "remember", CTX, app1b);
        @SuppressWarnings("unchecked")
        List<Object> kept2 = (List<Object>) call(storeClass, "cached", CTX);
        check("v2.1.0: an app's page read later replaces its entry (owner and name in any case), nothing doubled",
                kept2.size() == 2 && "Notes 2".equals(call(kept2.get(0), "name")), kept2.size());
        // --- v2.1.1: app icons, version lines, the publish form kept on the phone, the store's helpers
        Class<?> iconsClass = c("com.sketchware.ai.github.RepoIcons");
        check("v2.1.1: an icon's git blob id is git's own (an unchanged icon isn't uploaded again)",
                "ce013625030ba8dba906f756967f9e9ca394464a".equals(call(iconsClass, "blobSha", (Object) "hello\n".getBytes("UTF-8"))),
                call(iconsClass, "blobSha", (Object) "hello\n".getBytes("UTF-8")));
        File filesDir = (File) call(CTX, "getFilesDir");
        File iconSwb = new File(filesDir, "v211-icon.swb");
        File plainSwb = new File(filesDir, "v211-plain.swb");
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 1, 2, 3};
        try (java.util.zip.ZipOutputStream z = new java.util.zip.ZipOutputStream(new java.io.FileOutputStream(iconSwb))) {
            z.putNextEntry(new java.util.zip.ZipEntry("project"));
            z.write(1);
            z.closeEntry();
            z.putNextEntry(new java.util.zip.ZipEntry("resources/icons/icon.png"));
            z.write(png);
            z.closeEntry();
        }
        try (java.util.zip.ZipOutputStream z = new java.util.zip.ZipOutputStream(new java.io.FileOutputStream(plainSwb))) {
            z.putNextEntry(new java.util.zip.ZipEntry("project"));
            z.write(1);
            z.closeEntry();
        }
        check("v2.1.1: a .swb's own icon is read from resources/icons/icon.png (On this phone cards); none: the letters stay",
                java.util.Arrays.equals(png, (byte[]) call(iconsClass, "fromSwb", iconSwb))
                        && call(iconsClass, "fromSwb", plainSwb) == null, null);
        iconSwb.delete();
        plainSwb.delete();
        check("v2.1.1: the version line: \"Re-published v4.7.6 (84) • Update #3\", \"Updated to v4.7.7 (85)\", \"v1.0 (1)\"; "
                        + "none without a version",
                "Re-published v4.7.6 (84) • Update #3".equals(call(storeClass, "statusOf", "4.7.6", "84", "republished", 3))
                        && "Updated to v4.7.7 (85)".equals(call(storeClass, "statusOf", "4.7.7", "85", "updated", 4))
                        && "v1.0 (1)".equals(call(storeClass, "statusOf", "1.0", "1", "published", 1))
                        && call(storeClass, "statusOf", null, "1", "updated", 2) == null,
                call(storeClass, "statusOf", "4.7.6", "84", "republished", 3));
        Object listing = neu("com.sketchware.ai.github.PlayStore$Listing");
        set(listing, "title", "Notes Pro");
        Object ver1 = neu("com.sketchware.ai.github.ProjectRepo$Version");
        set(ver1, "versionName", "1.0");
        set(ver1, "versionCode", "1");
        set(ver1, "notes", "✨ First version");
        Object page1 = call(storeClass, "page", listing, "SketchwareAI-Notes", ver1, null, 0, 1000L);
        Object page2 = call(storeClass, "page", listing, "SketchwareAI-Notes", ver1, page1, 7, 2000L);
        Object ver2 = neu("com.sketchware.ai.github.ProjectRepo$Version");
        set(ver2, "versionName", "1.1");
        set(ver2, "versionCode", "2");
        set(ver2, "notes", "🛠 Fixed the list");
        Object page3 = call(storeClass, "page", listing, "SketchwareAI-Notes", ver2, page2, 7, 3000L);
        Class<?> flowClass = c("com.sketchware.ai.github.DeviceFlow");
        check("v2.1.1: the store page counts publishes: first \"published\" #1, the same version code again "
                        + "\"republished\" #2, a new code \"updated\" #3 with its changelog; the stats post kept",
                "published".equals(call(flowClass, "string", page1, "action")) && "republished".equals(call(flowClass, "string", page2, "action"))
                        && "updated".equals(call(flowClass, "string", page3, "action"))
                        && Integer.valueOf(3).equals(call(storeClass, "intOf", page3, "publish_number"))
                        && "🛠 Fixed the list".equals(call(flowClass, "string", page3, "changelog"))
                        && Integer.valueOf(7).equals(call(storeClass, "intOf", page3, "stats_discussion")), page3);
        Object readBack = neu("com.sketchware.ai.github.PlayStore$App");
        call(storeClass, "readVersionFields", readBack, page3);
        check("v2.1.1: a card reads its version line from the store page", "Updated to v1.1 (2)".equals(call(readBack, "status"))
                && Integer.valueOf(7).equals(get(readBack, "statsDiscussion")), call(readBack, "status"));
        File staging = (File) call(storeClass, "stagingDir", CTX, 4242L);
        deleteTree(staging);
        Object form = neu("com.sketchware.ai.github.PlayStore$Listing");
        set(form, "title", "Timer");
        set(form, "description", "Counts down.\nTwo lines.");
        set(form, "video", "https://youtu.be/x");
        call(form, "saveForm", staging);
        int accepted = 0;
        for (int i = 1; i <= 9; i++) {
            if (Boolean.TRUE.equals(call(storeClass, "stagePicture", staging, new byte[]{(byte) i}))) accepted++;
        }
        call(storeClass, "unstagePicture", staging, 1);
        Object loaded = call(c("com.sketchware.ai.github.PlayStore$Listing"), "load", staging);
        @SuppressWarnings("unchecked")
        List<byte[]> shots = (List<byte[]>) get(loaded, "screenshots");
        StringBuilder order = new StringBuilder();
        for (byte[] b : shots) order.append(b[0]);
        @SuppressWarnings("unchecked")
        List<File> files = (List<File>) call(storeClass, "stagedPictures", staging);
        check("v2.1.1: the publish form and its pictures are kept on the phone per project (a sign-in or leaving loses "
                        + "nothing): eight pictures at most, one removed, the rest in order as 01-07.jpg",
                staging.getPath().endsWith("publish_staging/4242") && "Timer".equals(get(loaded, "title"))
                        && "Counts down.\nTwo lines.".equals(get(loaded, "description")) && accepted == 8
                        && "1345678".equals(order.toString()) && files.size() == 7 && files.get(6).getName().equals("07.jpg"),
                accepted + " " + order + " " + files);
        deleteTree(staging);
        Object store1 = neu("com.sketchware.ai.github.PlayStore$App");
        set(store1, "owner", "ann");
        set(store1, "repo", "SketchwareAI-Notes");
        set(store1, "title", "Notes Pro");
        set(store1, "description", "Quick notes");
        check("v2.1.1: the search box filters by name, description or creator; \"@an\" by creator only",
                Boolean.TRUE.equals(call(storeClass, "matches", store1, "notes")) && Boolean.TRUE.equals(call(storeClass, "matches", store1, "quick"))
                        && Boolean.TRUE.equals(call(storeClass, "matches", store1, "@an")) && Boolean.FALSE.equals(call(storeClass, "matches", store1, "@notes"))
                        && Boolean.FALSE.equals(call(storeClass, "matches", store1, "timer")), null);
        check("v2.1.1: the counters read 999, 1.2K, 12K, 2.5M; unknown \"–\"",
                "999".equals(call(storeClass, "count", 999L)) && "1.2K".equals(call(storeClass, "count", 1234L))
                        && "12K".equals(call(storeClass, "count", 12000L)) && "2.5M".equals(call(storeClass, "count", 2_500_000L))
                        && "–".equals(call(storeClass, "count", -1L)), call(storeClass, "count", 1234L));
        Object dl = neu("com.sketchware.ai.github.ProjectRepo$Version");
        for (String[] asset : new String[][]{{"Notes.apk", "12"}, {"Notes.swb", "5"}, {"Notes.swb.parts.json", "40"}}) {
            Object a = neu("com.sketchware.ai.github.ProjectRepo$Asset");
            set(a, "name", asset[0]);
            set(a, "downloads", Long.parseLong(asset[1]));
            @SuppressWarnings("unchecked")
            List<Object> assets = (List<Object>) get(dl, "assets");
            assets.add(a);
        }
        check("v2.1.1: Downloads = the APK and .swb download counts of the versions (not the parts list)",
                Long.valueOf(17).equals(call(storeClass, "downloadsOf", java.util.Collections.singletonList(dl))), null);
        Object dlParts = neu("com.sketchware.ai.github.ProjectRepo$Version");
        for (String[] asset : new String[][]{{"Big.apk", "3"}, {"Big.swb.part000", "9"}, {"Big.swb.part001", "9"},
                {"Big.swb.parts.json", "9"}}) {
            Object a = neu("com.sketchware.ai.github.ProjectRepo$Asset");
            set(a, "name", asset[0]);
            set(a, "downloads", Long.parseLong(asset[1]));
            @SuppressWarnings("unchecked")
            List<Object> assets = (List<Object>) get(dlParts, "assets");
            assets.add(a);
        }
        check("v2.1.3: a version in parts (no .swb) counts each import once, by its parts list (not per part)",
                Long.valueOf(12).equals(call(storeClass, "downloadsOf", java.util.Collections.singletonList(dlParts))),
                call(storeClass, "downloadsOf", java.util.Collections.singletonList(dlParts)));
        check("v2.1.1: an app's icon is its repository's playstore/icon.png on GitHub's file host",
                "https://raw.githubusercontent.com/ann/SketchwareAI-Notes/main/playstore/icon.png".equals(call(store1, "iconUrl")),
                call(store1, "iconUrl"));
        Class<?> session211 = c("com.sketchware.ai.github.GitHubSession");
        check("v2.1.1: the refusal note quotes GitHub's answer once (\"HTTP 401 …\", not the whole sentence twice)",
                "HTTP 401, request 1A2B".equals(call(session211, "answerOf",
                        "Uploading failed: GitHub didn't accept the saved sign-in (HTTP 401, request 1A2B)."))
                        && "No connection".equals(call(session211, "answerOf", "No connection.")),
                call(session211, "answerOf", "Uploading failed: GitHub didn't accept the saved sign-in (HTTP 401, request 1A2B)."));
        Class<?> barClass = c("com.sketchware.ai.ui.HoneyDropBar");
        boolean soundDefault = Boolean.TRUE.equals(call(barClass, "soundOn", CTX));
        call(barClass, "setSoundOn", CTX, false);
        boolean soundOff = Boolean.FALSE.equals(call(barClass, "soundOn", CTX));
        call(barClass, "setSoundOn", CTX, true);
        check("v2.1.0: the Honey-Drop sound is on by default and Settings' switch turns it off", soundDefault && soundOff
                && Boolean.TRUE.equals(call(barClass, "soundOn", CTX)), null);
        Class<?> deviceGuard = c("com.sketchware.ai.github.SingleDeviceGuard");
        Object id1 = call(deviceGuard, "installId", CTX);
        Object id2 = call(deviceGuard, "installId", CTX);
        check("v2.1.0: this install's id is made once and kept (a reinstall is a new phone)",
                id1 != null && id1.equals(id2) && String.valueOf(id1).length() == 36, id1);
        Object msg = call(control, "parse", "{\"status_message\":\"Server maintenance tonight\"}");
        Object m1 = call(control, "decide", msg, 199, true, null);
        check("a status message once", m1 != null && "message".equals(get(m1, "kind"))
                && call(control, "decide", msg, 199, true, "Server maintenance tonight") == null, null);
        Object off = call(control, "parse", "{\"app_enabled\":false,\"status_message\":\"Paused\"}");
        Object o1 = call(control, "decide", off, 199, true, "Paused");
        check("app_enabled=false: its message at every start (a notice, nothing locks)", o1 != null && "message".equals(get(o1, "kind")), null);
        Object login = call(control, "parse", "{\"require_login\":true}");
        Object l1 = call(control, "decide", login, 199, false, null);
        check("require_login: a sign-in suggestion when signed out, none when signed in", l1 != null && "login".equals(get(l1, "kind"))
                && call(control, "decide", login, 199, true, null) == null, null);
        check("garbage, http or other-host links: ignored", call(control, "parse", "<html>") == null
                && get(call(control, "parse", "{\"update_url\":\"http://x\"}"), "updateUrl") == null
                && get(call(control, "parse", "{\"update_url\":\"https://evil.example/app.apk\"}"), "updateUrl") == null
                && get(call(control, "parse", "{\"message_url\":\"https://github.com/smartapps000-hub/../x\"}"), "messageUrl") == null, null);
        Object linked = call(control, "parse", "{\"status_message\":\"New guide\",\"message_url\":\"https://github.com/smartapps000-hub/SketchwareAI\","
                + "\"update_url\":\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\"}");
        Object ml = call(control, "decide", linked, 199, true, null);
        check("a message opens message_url, never the update link", ml != null && "https://github.com/smartapps000-hub/SketchwareAI".equals(get(ml, "url")), get(ml, "url"));

        Class<?> cloudClass = c("com.sketchware.ai.github.CloudBackup");
        check("path keeps projects with the default package apart",
                "projects/com.my.newproject/My_App_2.swb".equals(call(cloudClass, "pathFor", "com.my.newproject", "My App 2"))
                        && "projects/no-package/project.swb".equals(call(cloudClass, "pathFor", "../x", "..")),
                call(cloudClass, "pathFor", "../x", ".."));

        // --- the project's .swb (the app's own backup), then restored as a new project with a free id
        Class<?> lC = c("a.a.a.lC"), yB = c("a.a.a.yB"), ids = c("com.sketchware.ai.project.ProjectIds");
        // third review: the project's GitHub record goes into the .swb with its data folder, but not into a restored copy
        File record = new File("/storage/emulated/0/.sketchware/data/" + scId + "/github_backup.json");
        writeText(record, "{\"url\":\"https://github.com/octo/SketchwareAI-Projects/blob/main/p.swb\",\"path\":\"p.swb\","
                + "\"sc_id\":\"" + scId + "\",\"login\":\"octo\",\"visibility\":\"public\",\"public_repo\":\"SketchwareAI-Public-X\"}");
        Object factory = neu("mod.hey.studios.project.backup.BackupFactory", scId);
        call(factory, "setBackupCustomBlocks", true);
        Map<String, Object> project = (Map<String, Object>) call(lC, "b", scId);
        String name = (String) call(yB, "c", project, "my_ws_name");
        call(factory, "backup", name);
        File swb = (File) call(factory, "getOutFile");
        check("project " + scId + " backed up to a .swb", swb != null && swb.isFile() && swb.length() > 1000, swb);

        String next = (String) call(lC, "b");
        File sketchware = new File("/storage/emulated/0/.sketchware");
        File leftover = new File(sketchware, "data/" + next);
        leftover.mkdirs();
        new java.io.FileOutputStream(new File(leftover, "stale")).close();
        String freeId = (String) call(ids, "free", next);
        check("id with leftover folders skipped (" + next + " -> " + freeId + ")", !freeId.equals(next)
                && Integer.parseInt(freeId) > Integer.parseInt(next), freeId);
        Object restorer = neu("mod.hey.studios.project.backup.BackupFactory", freeId);
        call(restorer, "restore", swb);
        Map<String, Object> restored = (Map<String, Object>) call(lC, "b", freeId);
        check("restored as new project #" + freeId, Boolean.TRUE.equals(call(restorer, "isRestoreSuccess")) && restored != null
                && name.equals(call(yB, "c", restored, "my_ws_name")), call(restorer, "getError"));
        check("leftover folder untouched, restore went elsewhere", new File(leftover, "stale").isFile()
                && !new File(sketchware, "data/" + freeId + "/stale").exists(), null);
        check("third review: a restored copy has no GitHub record (share link, public copy) of the project it came from",
                !new File(sketchware, "data/" + freeId + "/github_backup.json").exists()
                        && new File(sketchware, "data/" + freeId + "/logic").exists(), null);
        record.delete();
        String fromList = (String) call(c("mod.hey.studios.project.backup.BackupFactory"), "getNewScId");
        check("getNewScId: numeric maximum + 1, free", Integer.parseInt(fromList) > Integer.parseInt(freeId)
                && !(Boolean) call(ids, "inUse", sketchware, Integer.parseInt(fromList)), fromList);

        // --- v2.0.0: a background (cloud) backup reads the saved project privately: jC (the editor's copy) untouched
        Class<?> jC = c("a.a.a.jC");
        Object beforeA = get(jC, "a"), beforeB = get(jC, "b");
        Object cloudFactory = neu("mod.hey.studios.project.backup.BackupFactory", scId);
        call(cloudFactory, "setBackupCustomBlocks", true);
        call(cloudFactory, "setReadSavedDataOnly", true);
        call(cloudFactory, "backup", name);
        File cloudSwb = (File) call(cloudFactory, "getOutFile");
        check("cloud backup with custom blocks: a .swb, and jC's shared project not loaded or swapped",
                cloudSwb != null && cloudSwb.isFile() && cloudSwb.length() > 1000 && get(jC, "a") == beforeA
                        && get(jC, "b") == beforeB && !new File(BackupFactoryDir(), name + "_cloud_temp").exists(), cloudSwb);
        if (cloudSwb != null) cloudSwb.delete();

        // --- v2.0.1: the Back up sheet's boxes: "Back up to GitHub" uploads the same .swb as "Save on phone"
        Object automatic = get(c("com.sketchware.ai.github.CloudSync$Options"), "AUTOMATIC");
        check("automatic backups (new and waiting projects): custom blocks, no local libraries",
                Boolean.TRUE.equals(get(automatic, "customBlocks")) && Boolean.FALSE.equals(get(automatic, "localLibraries")), null);
        File libsRoot = new File(sketchware, "libs/local_libs");
        File testLib = new File(libsRoot, "ghtest_lib_v201");
        deleteTree(testLib);
        testLib.mkdirs();
        writeText(new File(testLib, "classes.dex"), "dex-original");
        writeText(new File(testLib, "config"), "com.example.ghtest");
        File usedLibs = new File(sketchware, "data/" + scId + "/local_library");
        String usedBefore = usedLibs.isFile() ? new String(java.nio.file.Files.readAllBytes(usedLibs.toPath()), "UTF-8") : null;
        writeText(usedLibs, "[{\"name\":\"ghtest_lib_v201\",\"dexPath\":\"" + new File(testLib, "classes.dex").getAbsolutePath()
                + "\",\"use_yn\":\"Y\"}]");
        Object boxes = neu("mod.hey.studios.project.backup.BackupFactory", scId);
        call(boxes, "setBackupLocalLibs", true);
        call(boxes, "setBackupCustomBlocks", true);
        call(boxes, "setReadSavedDataOnly", true);
        call(boxes, "backup", name);
        File boxesSwb = (File) call(boxes, "getOutFile");
        java.util.List<String> entries = new java.util.ArrayList<>();
        if (boxesSwb != null) {
            try (java.util.zip.ZipFile z = new java.util.zip.ZipFile(boxesSwb)) {
                java.util.Enumeration<? extends java.util.zip.ZipEntry> e = z.entries();
                while (e.hasMoreElements()) entries.add(e.nextElement().getName());
            }
        }
        boolean hasLib = false, hasBlocks = false;
        for (String entry : entries) {
            if (entry.endsWith("local_libs/ghtest_lib_v201/classes.dex")) hasLib = true;
            if (entry.endsWith("data/custom_blocks")) hasBlocks = true;
        }
        check("both boxes ticked: the .swb (as uploaded) carries the used local library and the custom blocks",
                hasLib && hasBlocks, entries.size() + " entries");
        // restored elsewhere: a missing library is copied, one already on the phone is never replaced
        deleteTree(testLib);
        String libId = (String) call(ids, "free", (String) call(lC, "b"));
        Object libRestore = neu("mod.hey.studios.project.backup.BackupFactory", libId);
        call(libRestore, "setBackupLocalLibs", true);
        call(libRestore, "restore", boxesSwb);
        boolean copied = new File(testLib, "classes.dex").isFile();
        writeText(new File(testLib, "classes.dex"), "dex-kept-on-phone");
        String libId2 = (String) call(ids, "free", String.valueOf(Integer.parseInt(libId) + 1));
        Object libRestore2 = neu("mod.hey.studios.project.backup.BackupFactory", libId2);
        call(libRestore2, "setBackupLocalLibs", true);
        call(libRestore2, "restore", boxesSwb);
        String keptText = new String(java.nio.file.Files.readAllBytes(new File(testLib, "classes.dex").toPath()), "UTF-8");
        check("restore with libraries: a missing one is copied, one already here is kept as it is",
                copied && "dex-kept-on-phone".equals(keptText) && Boolean.TRUE.equals(call(libRestore2, "isRestoreSuccess")), keptText);
        check("the restored project brings its custom blocks file",
                new File(sketchware, "data/" + libId + "/custom_blocks").isFile(), null);
        // v2.0.1 (review): libraries copied from someone else's backup are marked, and the build's automatic repair
        // never switches a marked library on in another project
        deleteTree(testLib);
        String linkId = (String) call(ids, "free", String.valueOf(Integer.parseInt(libId2) + 1));
        Object linkRestore = neu("mod.hey.studios.project.backup.BackupFactory", linkId);
        call(linkRestore, "setBackupLocalLibs", true);
        call(linkRestore, "setLibrariesFrom", "someone/repo");
        call(linkRestore, "restore", boxesSwb);
        File mark = new File(testLib, "imported_from_link.txt");
        check("a library copied from a link's backup is marked with where it came from", mark.isFile()
                && new String(java.nio.file.Files.readAllBytes(mark.toPath()), "UTF-8").contains("someone/repo"), null);
        try (java.util.zip.ZipOutputStream z = new java.util.zip.ZipOutputStream(
                new java.io.FileOutputStream(new File(testLib, "classes.jar")))) {
            z.putNextEntry(new java.util.zip.ZipEntry("com/example/ghtest/Printer.class"));
            z.write(new byte[]{(byte) 0xCA, (byte) 0xFE, (byte) 0xBA, (byte) 0xBE});
            z.closeEntry();
        }
        String ecjLog = "----------\n1. ERROR in /storage/emulated/0/.sketchware/mysc/" + linkId
                + "/app/src/main/java/com/my/app/MainActivity.java (at line 5)\n\timport com.example.ghtest.Printer;\n"
                + "\t       ^^^^^^^^^^^\nThe import com.example.ghtest cannot be resolved\n----------\n1 problem (1 error)\n";
        Class<?> autoResolve = c("com.sketchware.ai.project.LibraryAutoResolve");
        java.lang.reflect.Method resolve = autoResolve.getMethod("resolve", String.class, java.util.List.class, File[].class);
        Object marked = resolve.invoke(null, ecjLog, new java.util.ArrayList<java.util.HashMap<String, Object>>(), new File[]{libsRoot});
        mark.delete();
        Object unmarked = resolve.invoke(null, ecjLog, new java.util.ArrayList<java.util.HashMap<String, Object>>(), new File[]{libsRoot});
        check("the automatic repair skips a marked library and would take it unmarked",
                ((java.util.List<?>) get(marked, "enabled")).isEmpty()
                        && ((java.util.List<?>) get(unmarked, "enabled")).contains("ghtest_lib_v201"),
                get(marked, "enabled") + " / " + get(unmarked, "enabled"));
        Class<?> installer = c("com.sketchware.ai.library.LibraryInstaller");
        boolean usableUnmarked = Boolean.TRUE.equals(call(installer, "usable", testLib));
        writeText(mark, "Copied from someone/repo by Import from GitHub.\n");
        boolean usableMarked = Boolean.TRUE.equals(call(installer, "usable", testLib));
        check("the Library Resolver never reuses a marked folder as the Maven library of that name",
                usableUnmarked && !usableMarked, usableUnmarked + " / " + usableMarked);
        for (String folder : new String[]{"data", "bak", "mysc", "mysc/list", "resources/images", "resources/icons",
                "resources/fonts", "resources/sounds"}) {
            deleteTree(new File(sketchware, folder + "/" + linkId));
        }
        for (String id : new String[]{libId, libId2}) {
            for (String folder : new String[]{"data", "bak", "mysc", "mysc/list", "resources/images", "resources/icons",
                    "resources/fonts", "resources/sounds"}) {
                deleteTree(new File(sketchware, folder + "/" + id));
            }
        }
        deleteTree(testLib);
        if (usedBefore == null) usedLibs.delete();
        else writeText(usedLibs, usedBefore);
        if (boxesSwb != null) boxesSwb.delete();

        // --- v2.0.2: the backup link kept with the project (share button on its card)
        Class<?> links = c("com.sketchware.ai.github.ProjectLinks");
        File linkFile = new File(sketchware, "data/" + scId + "/github_backup.json");
        linkFile.delete();
        boolean none = call(links, "get", scId) == null;
        String url = "https://github.com/octo/SketchwareAI-Projects/blob/main/projects/com.my.app/My_App.swb";
        call(links, "save", scId, url, "projects/com.my.app/My_App.swb", "Octo");
        Object saved = call(links, "get", scId);
        Object sameAccount = call(links, "get", scId, "octo");
        Object otherAccount = call(links, "get", scId, "someone");
        writeText(linkFile, "{\"url\":\"https://evil.example/x\",\"path\":\"p\",\"sc_id\":\"" + scId + "\"}");
        Object foreign = call(links, "get", scId);
        // a link written for another project (a restored or duplicated copy carries the file): not shown
        writeText(linkFile, "{\"url\":\"" + url + "\",\"path\":\"p\",\"sc_id\":\"601\",\"login\":\"octo\"}");
        Object otherProject = call(links, "get", scId);
        call(links, "save", "999999", "https://github.com/x/y", "p", "octo");
        boolean noFolder = !new File(sketchware, "data/999999/github_backup.json").exists();
        check("v2.0.2: share link: none before a backup, kept after (same account too), not under another account, only "
                        + "github.com links, not for a copy made for another project id, never for a missing project",
                none && url.equals(saved) && url.equals(sameAccount) && otherAccount == null && foreign == null
                        && otherProject == null && noFolder && call(links, "get", "../1") == null, saved);
        linkFile.delete();

        // --- v2.0.4: the project's record: its own repository (number, visibility), Standard tag, boxes, fingerprint
        Object autoOptions = get(c("com.sketchware.ai.github.CloudSync$Options"), "AUTOMATIC");
        Object libsOnly = neu("com.sketchware.ai.github.CloudSync$Options", true, false);
        String repoPage = "https://github.com/octo/SketchwareAI-My_App";
        call(links, "saved", scId, "octo", "v1.0-1", libsOnly, "fp-0", 0L);
        boolean noRepoNoRecord = !linkFile.exists();
        call(links, "repoFound", scId, "octo", "SketchwareAI-My_App", 4242L, true);
        call(links, "saved", scId, "octo", "v1.0-1", libsOnly, "fp-1", 1234L);
        Object lastOpts = call(links, "lastOptions", scId);
        check("v2.0.4: a backup's record starts when its repository is known: the repository page is the share link, "
                        + "private, its number, the boxes, fingerprint and APK time",
                noRepoNoRecord && "private".equals(call(links, "visibility", scId, "octo")) && repoPage.equals(call(links, "get", scId, "octo"))
                        && Long.valueOf(4242L).equals(call(links, "repoNumber", scId, "octo"))
                        && "SketchwareAI-My_App".equals(call(links, "repoName", scId, "octo"))
                        && Boolean.TRUE.equals(get(lastOpts, "localLibraries")) && Boolean.FALSE.equals(get(lastOpts, "customBlocks"))
                        && "fp-1".equals(call(links, "lastFingerprint", scId, "octo")) && Long.valueOf(1234L).equals(call(links, "lastApkTime", scId, "octo"))
                        && (Long) call(links, "lastBackup", scId) > 0, readText(linkFile));
        call(links, "visibilityNow", scId, "octo", false);
        call(links, "standardNow", scId, "octo", "v1.0-1");
        check("v2.0.4: Public (one PATCH) and the Standard pin as the card shows them; nothing under another account",
                "public".equals(call(links, "visibility", scId, "octo")) && Boolean.TRUE.equals(call(links, "isPublic", scId, "octo"))
                        && "v1.0-1".equals(call(links, "standardTag", scId, "octo")) && call(links, "visibility", scId, "someone") == null
                        && call(links, "repoNumber", scId, "someone").equals(0L) && call(links, "lastFingerprint", scId, "someone") == null, null);
        call(links, "saved", scId, "octo", "v1.1-2", autoOptions, "fp-2", 0L);
        call(links, "standardNow", scId, "octo", null);
        check("v2.0.4: a later backup keeps the repository and its visibility", "public".equals(call(links, "visibility", scId, "octo"))
                && repoPage.equals(call(links, "get", scId, "octo")) && "fp-2".equals(call(links, "lastFingerprint", scId, "octo"))
                && call(links, "standardTag", scId, "octo") == null, null);
        // a record without its account (carried in by a .swb) never names a repository; the backup repository never is one
        writeText(linkFile, "{\"url\":\"https://github.com/octo/SketchwareAI-Victim\",\"sc_id\":\"" + scId + "\",\"visibility\":\"public\","
                + "\"repo\":\"SketchwareAI-Victim\",\"repo_number\":77}");
        boolean noAccount = Long.valueOf(0L).equals(call(links, "repoNumber", scId, "octo")) && call(links, "repoName", scId, "octo") == null
                && !Boolean.TRUE.equals(call(links, "isPublic", scId, "octo")) && "private".equals(call(links, "visibility", scId, "octo"));
        call(links, "saved", scId, "octo", "v9-9", autoOptions, "fp-x", 0L);
        boolean notAdopted = readText(linkFile).contains("SketchwareAI-Victim") && !readText(linkFile).contains("fp-x");
        writeText(linkFile, "{\"url\":\"" + repoPage + "\",\"sc_id\":\"" + scId + "\",\"login\":\"octo\",\"repo\":\"sketchwareai-projects\","
                + "\"repo_number\":5}");
        check("v2.0.4 (v2.0.3 review L6/H1): a record without its account steers nothing; the backup repository is never "
                + "a project's repository", noAccount && notAdopted && call(links, "repoName", scId, "octo") == null, null);
        // a v2.0.3 public copy is adopted as the project's repository
        writeText(linkFile, "{\"url\":\"https://github.com/octo/SketchwareAI-Projects/blob/main/p.swb\",\"sc_id\":\"" + scId
                + "\",\"login\":\"octo\",\"visibility\":\"public\",\"public_repo\":\"SketchwareAI-Public-My_App\",\"public_number\":4343}");
        check("v2.0.4: a v2.0.3 project's public copy becomes its repository (versions are added there)",
                Long.valueOf(4343L).equals(call(links, "repoNumber", scId, "octo"))
                        && "SketchwareAI-Public-My_App".equals(call(links, "repoName", scId, "octo")), null);
        // restore: linked to the repository it came from, never while another project on this phone is
        linkFile.delete();
        String otherId = "999998";
        File otherData = new File(sketchware, "data/" + otherId);
        otherData.mkdirs();
        writeText(new File(otherData, "github_backup.json"), "{\"sc_id\":\"" + otherId + "\",\"login\":\"octo\","
                + "\"repo\":\"SketchwareAI-My_App\",\"repo_number\":4242,\"url\":\"" + repoPage + "\"}");
        Object restoreRefused = call(links, "linkRestored", scId, "octo", "SketchwareAI-My_App", 4242L, false, "v1.0-1");
        deleteTree(otherData);
        Object linkedNow = call(links, "linkRestored", scId, "octo", "SketchwareAI-My_App", 4242L, false, "v1.0-1");
        check("v2.0.4: a restored project is linked to its repository (public, Standard v1.0-1); refused while another "
                        + "project here is linked to it", Boolean.FALSE.equals(restoreRefused) && Boolean.TRUE.equals(linkedNow)
                        && "public".equals(call(links, "visibility", scId, "octo")) && "v1.0-1".equals(call(links, "standardTag", scId, "octo"))
                        && Long.valueOf(4242L).equals(call(links, "repoNumber", scId, "octo")), restoreRefused + " " + linkedNow);
        linkFile.delete();
        call(links, "repoFound", scId, "octo", "SketchwareAI-My_App", 4242L, true);
        call(links, "saved", scId, "octo", null, libsOnly, "fp-1", 0L);

        // --- v2.0.4: the change analyzer on this project: snapshot, comparison, notes, CHANGELOG, README, topics
        Class<?> an = c("com.sketchware.ai.project.ProjectDiffAnalyzer");
        Class<?> jsonParser = c("com.google.gson.JsonParser");
        Object snap = call(an, "snapshot", scId);
        Object snapScreens = call(snap, "getAsJsonObject", "screens");
        java.util.Set<?> screenNames = (java.util.Set<?>) call(snapScreens, "keySet");
        String firstScreen = screenNames.isEmpty() ? null : (String) screenNames.iterator().next();
        Object unchanged = call(an, "compare", call(an, "snapshot", scId), snap);
        check("v2.0.4: the analyzer reads the saved project (name, screens, widgets, events) and finds no change in it twice",
                firstScreen != null && !String.valueOf(call(snap, "toString")).contains("readError")
                        && (Integer) call(call(call(snapScreens, "getAsJsonObject", firstScreen), "getAsJsonObject", "views"), "size") > 0
                        && Boolean.TRUE.equals(call(unchanged, "isEmpty")), snap);
        Object later = call(call(jsonParser, "parseString", String.valueOf(snap)), "getAsJsonObject");
        call(later, "addProperty", "versionName", "9.1");
        call(later, "addProperty", "versionCode", "91");
        Object laterMain = call(call(later, "getAsJsonObject", "screens"), "getAsJsonObject", firstScreen);
        call(call(laterMain, "getAsJsonObject", "views"), "addProperty", "button99", "Button");
        call(call(laterMain, "getAsJsonObject", "events"), "add", "button99_onClick",
                call(call(jsonParser, "parseString", "[12345, 678]"), "getAsJsonArray"));
        call(call(later, "getAsJsonObject", "screens"), "add", "SecondActivity", call(call(jsonParser, "parseString",
                "{\"xml\":\"second.xml\",\"views\":{\"text1\":\"TextView\"},\"components\":{},\"events\":{},\"blocks\":0}"), "getAsJsonObject"));
        call(call(later, "getAsJsonArray", "permissions"), "add", "CAMERA");
        Object changes = call(an, "compare", snap, later);
        String notes = (String) call(an, "releaseNotes", later, changes);
        String commitLine = (String) call(an, "commitMessage", later, changes);
        String entry = (String) call(an, "changelogEntry", later, changes, 1763208000000L);
        check("v2.0.4: release notes from the difference: ✨ New Features (screen, widget, logic, permission), ⬆️ Upgrades "
                        + "(version); a commit line and a CHANGELOG entry", notes.startsWith("## What's New & Fixed in v9.1 (91)")
                        && notes.contains("### ✨ New Features") && notes.contains("New screen **SecondActivity** (1 widgets, 0 blocks)")
                        && notes.contains("Added to " + firstScreen + ": button99") && notes.contains("New logic in " + firstScreen)
                        && notes.contains("Permission: CAMERA") && notes.contains("### ⬆️ Upgrades") && notes.contains("→ 9.1 (91)")
                        && commitLine.startsWith("v9.1 (91): +1 screen, +1 widget, 2 blocks changed")
                        && entry.startsWith("## v9.1 (91) (2025-11-15)") && !entry.contains("What's New"), notes + "\n" + commitLine);
        Object changedLogic = call(call(jsonParser, "parseString", String.valueOf(later)), "getAsJsonObject");
        call(call(call(call(changedLogic, "getAsJsonObject", "screens"), "getAsJsonObject", firstScreen), "getAsJsonObject", "events"),
                "add", "button99_onClick", call(call(jsonParser, "parseString", "[12345, 999]"), "getAsJsonArray"));
        String fixNotes = (String) call(an, "releaseNotes", changedLogic, call(an, "compare", later, changedLogic));
        check("v2.0.4: a changed block in an event = 🛠 Logic & Bug Fixes with the count of blocks modified",
                fixNotes.contains("### 🛠 Logic & Bug Fixes") && fixNotes.contains("(1 block modified)")
                        && !fixNotes.contains("✨"), fixNotes);
        String firstNotes = (String) call(an, "releaseNotes", snap, call(an, "compare", null, snap));
        String readme = (String) call(an, "readme", later, null, null, "https://github.com/octo/SketchwareAI-My_App");
        String description = (String) call(an, "description", later);
        List<?> topics = (List<?>) call(an, "topics", later);
        check("v2.0.4: the first version gets a summary; README, description (≤ 350) and topics come from the snapshot",
                firstNotes.contains(": first release") && readme.startsWith("# ") && readme.contains("SecondActivity")
                        && readme.contains("https://github.com/octo/SketchwareAI-My_App") && description.contains("made with Sketchware AI")
                        && description.length() <= 350 && topics.contains("sketchware-ai") && topics.size() <= 20, readme);
        File snapDir = new File(sketchware, "data/" + scId + "/snapshots");
        deleteTree(snapDir);
        File saved1 = (File) call(an, "save", scId, snap);
        Object prevForLater = call(an, "previous", scId, later);
        Object prevForSame = call(an, "previous", scId, snap);
        check("v2.0.4: a version's snapshot is kept offline (snapshots/v<name>_<code>_snapshot.json) and is the previous "
                        + "one for the next version only", saved1 != null && saved1.getName().matches("v.+_.+_snapshot\\.json")
                        && prevForLater != null && String.valueOf(prevForLater).equals(String.valueOf(snap)) && prevForSame == null,
                saved1);
        deleteTree(snapDir);

        // --- v2.0.5: snapshot format 2: MoreBlocks, variables, lists, screen parts, custom views, own files
        Object mainSnap = call(snapScreens, "getAsJsonObject", firstScreen);
        check("v2.0.5: the snapshot is format 2: each screen with its MoreBlocks, variables, lists and parts; the project "
                        + "with its custom views and own files", Integer.valueOf(2).equals(call(call(snap, "get", "format"), "getAsInt"))
                        && Boolean.TRUE.equals(call(mainSnap, "has", "moreBlocks")) && Boolean.TRUE.equals(call(mainSnap, "has", "variables"))
                        && Boolean.TRUE.equals(call(mainSnap, "has", "lists")) && Boolean.TRUE.equals(call(mainSnap, "has", "parts"))
                        && Boolean.TRUE.equals(call(snap, "has", "customViewNames")) && Boolean.TRUE.equals(call(snap, "has", "files")),
                mainSnap);
        Object rich = call(call(jsonParser, "parseString", String.valueOf(later)), "getAsJsonObject");
        call(rich, "addProperty", "versionName", "9.2");
        call(rich, "addProperty", "versionCode", "92");
        Object richMain = call(call(rich, "getAsJsonObject", "screens"), "getAsJsonObject", firstScreen);
        call(call(richMain, "getAsJsonArray", "moreBlocks"), "add", "loadData");
        call(call(richMain, "getAsJsonObject", "variables"), "addProperty", "score", "Number");
        call(call(richMain, "getAsJsonArray", "parts"), "add", "landscape");
        call(call(rich, "getAsJsonArray", "customViewNames"), "add", "item_row");
        call(call(rich, "getAsJsonObject", "files"), "addProperty", "java", 2);
        Object richChanges = call(an, "compare", later, rich);
        String richNotes = (String) call(an, "releaseNotes", rich, richChanges);
        String richCommit = (String) call(an, "commitMessage", rich, richChanges);
        check("v2.0.5: release notes name new MoreBlocks, variables, screen parts, custom views and Java files",
                richNotes.contains("New MoreBlock in " + firstScreen + ": loadData")
                        && richNotes.contains("New variables in " + firstScreen + ": score (Number)")
                        && richNotes.contains("Screen parts added in " + firstScreen + ": landscape")
                        && richNotes.contains("New custom view: item_row") && richNotes.contains("2 new Java files")
                        && richCommit.contains("+1 MoreBlock"), richNotes + "\n" + richCommit);
        Object asOld = call(call(jsonParser, "parseString", String.valueOf(later)), "getAsJsonObject");
        call(asOld, "addProperty", "format", 1);
        String fromOld = (String) call(an, "releaseNotes", rich, call(an, "compare", asOld, rich));
        check("v2.0.5: a v2.0.4 (format 1) snapshot is still compared, without the new parts (nothing reported as new "
                        + "only because the older snapshot didn't record it)", fromOld.contains("→ 9.2 (92)")
                        && !fromOld.contains("MoreBlock") && !fromOld.contains("custom view") && !fromOld.contains("Java file"),
                fromOld);
        String richReadme = (String) call(an, "readme", rich, null, null, null);
        String richDescription = (String) call(an, "description", rich);
        check("v2.0.5: README with a screen table and the MoreBlocks; the description names the screens",
                richReadme.contains("## Screens") && richReadme.contains("| Screen | Widgets | Logic blocks | Components | Parts |")
                        && richReadme.contains("| " + firstScreen + " | ") && richReadme.contains("### MoreBlocks")
                        && richReadme.contains("- loadData (" + firstScreen + ")") && richDescription.contains("with 2 screens (")
                        && richDescription.length() <= 350, richDescription + "\n" + richReadme);

        // --- v2.0.5: project names up to 64 characters (the owner's 20-letter report), the Demo row, the carousel
        Class<?> names = c("com.sketchware.ai.project.ProjectNameValidator");
        String sixtyFour = "Sri_D_Varahi_Parking_Stand_abcdefghijabcdefghijabcdefghijabcdefg";
        check("v2.0.5: a project name may have 64 characters (letters, digits, _; a letter first); 65, a digit first, a "
                        + "space or a hyphen are refused", sixtyFour.length() == 64
                        && Boolean.TRUE.equals(call(names, "valid", "Sri_D_Varahi_Parking_Stand"))
                        && Boolean.TRUE.equals(call(names, "valid", sixtyFour))
                        && Boolean.FALSE.equals(call(names, "valid", sixtyFour + "x"))
                        && Boolean.FALSE.equals(call(names, "valid", "1Parking")) && Boolean.FALSE.equals(call(names, "valid", "My App"))
                        && Boolean.FALSE.equals(call(names, "valid", "My-App")), null);
        Class<?> demos = c("com.sketchware.ai.project.Demos");
        java.util.HashMap<String, Object> plain = new java.util.HashMap<>();
        plain.put("sc_id", scId);
        plain.put("my_sc_pkg_name", "com.my.app");
        boolean plainIsDemo = Boolean.TRUE.equals(call(demos, "isDemo", plain));
        java.util.HashMap<String, Object> oldDemo = new java.util.HashMap<>();
        oldDemo.put("sc_id", "9050");
        oldDemo.put("my_sc_pkg_name", "com.my.githubdemo");
        oldDemo.put("my_ws_name", "GitHub_API_Demo");
        // review: a project of the sample's package with another name, and a copy carrying another project's mark, are
        // the user's own projects
        java.util.HashMap<String, Object> ownApp = new java.util.HashMap<>();
        ownApp.put("sc_id", "9052");
        ownApp.put("my_sc_pkg_name", "com.my.githubdemo");
        ownApp.put("my_ws_name", "My_Own_App");
        File copiedMark = new File(sketchware, "data/9053/demo.json");
        copiedMark.getParentFile().mkdirs();
        writeText(copiedMark, "{\"demo\":\"github\",\"version\":3,\"sc_id\":\"9051\"}");
        java.util.HashMap<String, Object> copiedDemo = new java.util.HashMap<>();
        copiedDemo.put("sc_id", "9053");
        copiedDemo.put("my_sc_pkg_name", "com.my.githubdemo");
        copiedDemo.put("my_ws_name", "GitHub_API_Demo");
        boolean ownStays = Boolean.FALSE.equals(call(demos, "isDemo", ownApp)) && Boolean.FALSE.equals(call(demos, "isDemo", copiedDemo));
        deleteTree(new File(sketchware, "data/9053"));
        // second review (MEDIUM): a malformed mark from someone else's backup never throws (the projects screen); an
        // unreadable one counts as no mark (then only the v2.0.3 / v2.0.4 sample's package and name make a demo)
        java.util.HashMap<String, Object> markedOwn = new java.util.HashMap<>();
        markedOwn.put("sc_id", "9053");
        markedOwn.put("my_sc_pkg_name", "com.my.githubdemo");
        markedOwn.put("my_ws_name", "My_Own_App");
        for (String bad : new String[]{"{\"sc_id\":null}", "{\"sc_id\":{}}", "{\"sc_id\":[]}", "{\"version\":{}}", "[1,2]", "not json"}) {
            writeText(copiedMark, bad);
            try {
                ownStays &= Boolean.FALSE.equals(call(demos, "isDemo", markedOwn));
                ownStays &= Integer.valueOf(1).equals(call(demos, "version", "9053"));
            } catch (Throwable t) {
                ownStays = false;
                OUT.println("demo mark " + bad + ": " + t);
            }
        }
        deleteTree(new File(sketchware, "data/9053"));
        call(demos, "mark", "9051", "github", 3);
        java.util.HashMap<String, Object> newDemo = new java.util.HashMap<>();
        newDemo.put("sc_id", "9051");
        newDemo.put("my_sc_pkg_name", "com.my.githubdemo");
        List<java.util.HashMap<String, Object>> demoList = new ArrayList<>(java.util.Arrays.asList(oldDemo, newDemo));
        call(demos, "sort", demoList);
        check("v2.0.5: demo projects (the GitHub API Demo's package or a demo mark) go to the Demo row, the newest demo "
                        + "version first; an ordinary project doesn't", !plainIsDemo && Boolean.TRUE.equals(call(demos, "isDemo", oldDemo))
                        && Integer.valueOf(3).equals(call(demos, "version", "9051")) && Integer.valueOf(1).equals(call(demos, "version", "9050"))
                        && "9051".equals(demoList.get(0).get("sc_id")) && ownStays
                        && Boolean.TRUE.equals(call(demos, "isDemo", newDemo)), demoList + " " + ownStays);
        deleteTree(new File(sketchware, "data/9051"));
        Class<?> backupsScreen = c("com.sketchware.ai.github.GitHubBackupsActivity");
        List<Object> carousel = new ArrayList<>();
        for (int i = 1; i <= 7; i++) {
            Object ver = neu("com.sketchware.ai.github.ProjectRepo$Version");
            set(ver, "tag", "v" + i + ".0-" + i);
            set(ver, "time", 1000L * i);
            set(ver, "standard", i == 2);
            carousel.add(ver);
        }
        List<?> front = (List<?>) call(backupsScreen, "ordered", carousel);
        long newest = (Long) call(backupsScreen, "newestTime", carousel);
        List<?> noPin = (List<?>) call(backupsScreen, "ordered", carousel.subList(2, 7));
        check("v2.0.5: the carousel: the pinned version in the front slot (\"★ Pinned\"), then the newest (\"New\") and the "
                        + "rest newest first, five at most; without a pin the newest is in front",
                front.size() == 5 && "v2.0-2".equals(get(front.get(0), "tag")) && "v7.0-7".equals(get(front.get(1), "tag"))
                        && "v4.0-4".equals(get(front.get(4), "tag")) && "v7.0-7".equals(get(noPin.get(0), "tag"))
                        && "★ Pinned".equals(call(backupsScreen, "badgeOf", front.get(0), false))
                        && "New".equals(call(backupsScreen, "badgeOf", front.get(1), (Long) get(front.get(1), "time") == newest))
                        && "".equals(call(backupsScreen, "badgeOf", front.get(2), false)), front.size());
        // review (MEDIUM): a cancel is kept for the thread even when the HTTP stack clears its interrupt flag
        Class<?> http = c("com.sketchware.ai.github.GitHubHttp");
        boolean[] seen = new boolean[3];
        java.util.concurrent.CountDownLatch cancelLatch = new java.util.concurrent.CountDownLatch(1);
        Thread transfer = new Thread(() -> {
            try {
                cancelLatch.await(10, java.util.concurrent.TimeUnit.SECONDS);
            } catch (InterruptedException ignored) {
                // the flag is cleared here, as okio's timeout check does
            }
            try {
                while (!Thread.interrupted() && cancelLatch.getCount() > 0) Thread.sleep(5);
                seen[0] = Boolean.TRUE.equals(call(http, "isCancelled"));
                seen[1] = !Boolean.TRUE.equals(call(http, "worthRetry", new java.io.IOException("dropped")));
                call(http, "endJob");
                seen[2] = !Boolean.TRUE.equals(call(http, "isCancelled"));
            } catch (Throwable t) {
                OUT.println("cancel thread: " + t);
            }
        });
        transfer.start();
        Thread.sleep(100);
        call(http, "cancel", transfer);
        cancelLatch.countDown();
        transfer.join(10_000);
        check("v2.0.5 review: a cancelled transfer stays cancelled after its interrupt flag is cleared (no retry), "
                + "until its job ends", seen[0] && seen[1] && seen[2], seen[0] + " " + seen[1] + " " + seen[2]);
        // review (MEDIUM): the resume key changes with the project's images (not only data/<id>)
        Object automaticOptions = get(c("com.sketchware.ai.github.CloudSync$Options"), "AUTOMATIC");
        String keyBefore = (String) call(c("com.sketchware.ai.github.CloudSync"), "resumeInputs", scId, automaticOptions);
        File image = new File(sketchware, "resources/images/" + scId + "/v205_review.png");
        image.getParentFile().mkdirs();
        writeText(image, "not really a png");
        String keyAfter = (String) call(c("com.sketchware.ai.github.CloudSync"), "resumeInputs", scId, automaticOptions);
        image.delete();
        check("v2.0.5 review: a kept backup isn't resumed after an image (icon, sound, font, the project's list entry, "
                + "libraries) changed", !keyBefore.equals(keyAfter), keyBefore + " / " + keyAfter);
        Class<?> doctor = c("com.sketchware.ai.github.SyncDoctor");
        String advised401 = (String) call(doctor, "withAdvice", "http_401", "GitHub refused the upload (HTTP 401).");
        String advised5xx = (String) call(doctor, "withAdvice", "http_502", "Uploading the backup failed (HTTP 502).");
        String alreadySaid = (String) call(doctor, "withAdvice", "http_401", "GitHub didn't accept it: tap Sign in again.");
        check("v2.0.5: sync failures say what to do (Sign in again after a 401, Retry after a server error, nothing twice)",
                advised401.contains("What to do: tap Sign in again") && advised5xx.contains("What to do: Retry in a minute")
                        && alreadySaid.equals("GitHub didn't accept it: tap Sign in again.")
                        && call(doctor, "withAdvice", "no_such_code", "x").equals("x"), advised401 + " | " + advised5xx);

        // --- v2.0.4: deep links into the restore screen
        Class<?> linkActivity = c("com.sketchware.ai.github.GitHubLinkActivity");
        String direct = (String) call(linkActivity, "linkOf", call(uriClass, "parse", "https://github.com/octo/SketchwareAI-My_App"));
        String viaScheme = (String) call(linkActivity, "linkOf", call(uriClass, "parse",
                "sketchwareai://import?url=https%3A%2F%2Fgithub.com%2Focto%2FSketchwareAI-My_App"));
        String viaPath = (String) call(linkActivity, "linkOf", call(uriClass, "parse", "sketchwareai://import/octo/SketchwareAI-My_App"));
        Object elsewhere = call(linkActivity, "linkOf", call(uriClass, "parse", "https://evil.example/octo/SketchwareAI-My_App"));
        Object badScheme = call(linkActivity, "linkOf", call(uriClass, "parse", "sketchwareai://import?url=https%3A%2F%2Fevil.example%2Fx"));
        Object plainHttp = call(linkActivity, "linkOf", call(uriClass, "parse", "http://github.com/octo/SketchwareAI-My_App"));
        String repoLink = "https://github.com/octo/SketchwareAI-My_App";
        check("v2.0.4: deep links: github.com project pages and sketchwareai://import (url= or /owner/repo) open the "
                        + "restore screen; other hosts, plain http and non-GitHub addresses don't",
                repoLink.equals(direct) && repoLink.equals(viaScheme) && repoLink.equals(viaPath) && elsewhere == null
                        && badScheme == null && plainHttp == null, direct + " " + viaScheme + " " + viaPath);

        // --- v2.0.3: "never auto-logout": GitHub's refusal is a mark with a note; the session stays
        Class<?> session = c("com.sketchware.ai.github.GitHubSession");
        Object githubPrefs = call(CTX, "getSharedPreferences", "sketchware_ai_github", 0);
        Object pe = call(githubPrefs, "edit");
        call(pe, "putString", "token", "v2:AAAA:AAAA");
        call(pe, "putString", "login", "octo");
        call(pe, "putString", "user_id", "583231");
        call(pe, "commit");
        Object sealedNow = call(call(c("com.sketchware.ai.github.TokenStore"), "get", CTX), "sealedKey");
        call(session, "markRefused", CTX, "GitHub didn't accept the other sign-in.", "0000");
        Object notMarked = call(session, "profile", CTX);
        check("v2.0.3 review: a refusal of another sign-in (one replaced meanwhile) doesn't mark this one",
                !String.valueOf(get(notMarked, "problem")).contains("other sign-in"), get(notMarked, "problem"));
        call(session, "markRefused", CTX, "GitHub didn't accept the saved sign-in at 22:17. You're still signed in here.", sealedNow);
        Object refusedProfile = call(session, "profile", CTX);
        check("v2.0.3: a 401 marks the sign-in (the card says so), the login stays", refusedProfile != null
                && "octo".equals(get(refusedProfile, "login")) && String.valueOf(get(refusedProfile, "problem")).contains("didn't accept"),
                refusedProfile == null ? null : get(refusedProfile, "problem"));
        Object account = neu("com.sketchware.ai.github.CloudBackup$Account");
        set(account, "login", "octo");
        set(account, "id", "583231");
        set(account, "repositories", 12);
        call(session, "saveProfile", CTX, account, null);
        Object checkedProfile = call(session, "profile", CTX);
        check("v2.0.3: GitHub accepting the sign-in again clears the mark; the card's line counts 12 repositories "
                        + "(this harness can't read the stand-in token: its reason shows instead of the mark)",
                Integer.valueOf(12).equals(get(checkedProfile, "repositories"))
                        && !String.valueOf(get(checkedProfile, "problem")).contains("didn't accept")
                        && String.valueOf(get(checkedProfile, "problem")).contains("can't read"), get(checkedProfile, "problem"));
        check("v2.0.3: still signed in after all of it (only Sign out removes the sign-in)",
                "octo".equals(call(githubPrefs, "getString", "login", null)) && call(githubPrefs, "getString", "token", null) != null, null);

        // --- v2.0.3: the backup queue: a tap goes first, a second tap joins, a job's Error ends only that job
        Class<?> syncClass = c("com.sketchware.ai.github.CloudSync");
        Object cloudSync = call(syncClass, "get", CTX);
        List<String> ran = java.util.Collections.synchronizedList(new ArrayList<>());
        java.util.concurrent.CountDownLatch release = new java.util.concurrent.CountDownLatch(1);
        java.util.concurrent.CountDownLatch release2 = new java.util.concurrent.CountDownLatch(1);
        Object runner = proxy("com.sketchware.ai.github.CloudSync$Runner", (m, a) -> {
            if (!m.equals("run")) return null;
            String id;
            try {
                id = (String) get(a[0], "scId");
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
            ran.add(id);
            try {
                if (id.equals("9001") || id.equals("9002")) release.await(20, java.util.concurrent.TimeUnit.SECONDS);
                if (id.equals("9006")) release2.await(20, java.util.concurrent.TimeUnit.SECONDS);
            } catch (InterruptedException ignored) {
            }
            if (id.equals("9004")) throw new OutOfMemoryError("test: a backup too large for memory");
            return "done " + id;
        });
        set(syncClass, "runnerForTests", runner);
        set(syncClass, "mainForTests", (java.util.concurrent.Executor) Runnable::run);
        List<String> results = java.util.Collections.synchronizedList(new ArrayList<>());
        List<String> steps = java.util.Collections.synchronizedList(new ArrayList<>());
        java.util.function.Function<String, Object> result = tag -> proxy("com.sketchware.ai.github.CloudSync$Result", (m, a) -> {
            if (m.equals("done")) results.add(tag + ":" + a[0] + ":" + a[1]);
            return null;
        });
        Object watcher = proxy("com.sketchware.ai.github.CloudSync$Progress", (m, a) -> {
            if (m.equals("step")) steps.add(a[0] + " " + a[1]);
            return null;
        });
        String jobClass = "com.sketchware.ai.github.CloudSync$Job";
        // v2.1.0 (owner's 16 Nov directive "2-3 simultaneous backups"): two lanes for taps, one for automatic backups
        call(cloudSync, "enqueue", neu(jobClass, "9001", "backup", "First", autoOptions, true), null, result.apply("A"));
        waitFor(() -> ran.contains("9001"), 5000);
        call(cloudSync, "enqueue", neu(jobClass, "9002", "backup", "Second", autoOptions, true), watcher, result.apply("B1"));
        call(cloudSync, "enqueue", neu(jobClass, "9002", "backup", "Second", autoOptions, true), null, result.apply("B2"));
        boolean secondAtOnce = waitFor(() -> ran.contains("9002"), 5000);
        call(cloudSync, "enqueue", neu(jobClass, "9003", "backup", null, autoOptions, false), null, result.apply("C"));
        boolean autoBeside = waitFor(() -> results.contains("C:true:done 9003"), 5000);
        List<String> steps3 = java.util.Collections.synchronizedList(new ArrayList<>());
        Object watcher3 = proxy("com.sketchware.ai.github.CloudSync$Progress", (m, a) -> {
            if (m.equals("step")) steps3.add(a[0] + " " + a[1]);
            return null;
        });
        call(cloudSync, "enqueue", neu(jobClass, "9009", "backup", "Third", autoOptions, true), watcher3, result.apply("D"));
        Thread.sleep(400);
        boolean thirdWaits = !ran.contains("9009") && steps3.size() > 0 && steps3.get(0).contains("Waiting: Backing up ")
                && steps3.get(0).contains("goes first");
        boolean busy = Boolean.TRUE.equals(call(cloudSync, "isRunning", "9002"));
        boolean bothRunning = !results.stream().anyMatch(r -> r.startsWith("A:") || r.startsWith("B1:"));
        release.countDown();
        waitFor(() -> ran.contains("9009") && results.contains("D:true:done 9009") && results.contains("B2:true:done 9002"),
                10000);
        check("v2.1.0: two taps' backups run at once (two lanes) and an automatic backup runs beside them in its own lane",
                secondAtOnce && autoBeside && bothRunning && busy, ran + " " + results);
        check("v2.1.0: a third tap waits visibly (the running job's name and percent) while both lanes are busy, then runs",
                thirdWaits && results.contains("D:true:done 9009"), ran + " " + steps3);
        check("v2.0.3: a second tap on the same project joins its backup (one upload, both hear the end)",
                results.contains("B1:true:done 9002") && results.contains("B2:true:done 9002")
                        && java.util.Collections.frequency(ran, "9002") == 1, results);
        // v2.1.0: one notification for several running jobs
        Object nj1 = neu(jobClass, "9091", "backup", "Alpha", autoOptions, true);
        set(nj1, "percent", 40);
        Object nj2 = neu(jobClass, "9092", "publish", "Beta", autoOptions, true);
        set(nj2, "percent", 75);
        String[] combined = (String[]) call(syncClass, "combined", java.util.Arrays.asList(nj1, nj2));
        check("v2.1.0: several running jobs share one notification: \"2 GitHub jobs\", a line each, the least percent",
                "2 GitHub jobs".equals(combined[0]) && combined[1].equals("Backing up Alpha · 40%\nPublishing Beta · 75%")
                        && "40".equals(combined[2]), java.util.Arrays.toString(combined));
        call(cloudSync, "enqueue", neu(jobClass, "9004", "backup", null, autoOptions, false), null, result.apply("E"));
        call(cloudSync, "enqueue", neu(jobClass, "9005", "backup", null, autoOptions, false), null, result.apply("F"));
        waitFor(() -> ran.contains("9005") && results.size() >= 6, 10000);
        String eResult = null;
        for (String r : results) if (r.startsWith("E:")) eResult = r;
        check("v2.0.3: an Error in a backup (out of memory) ends that job with its message, frees the project, and the "
                        + "next job runs (no second-tap \"is being backed up\" forever)",
                eResult != null && eResult.startsWith("E:false:") && eResult.contains("OutOfMemoryError")
                        && results.contains("F:true:done 9005") && Boolean.FALSE.equals(call(cloudSync, "isRunning", "9004")),
                eResult);
        call(cloudSync, "enqueue", neu(jobClass, "9006", "backup", "Busy", autoOptions, false), null, result.apply("G"));
        waitFor(() -> ran.contains("9006"), 5000);
        call(cloudSync, "enqueue", neu(jobClass, "9007", "backup", null, autoOptions, false), null, result.apply("H"));
        call(cloudSync, "enqueue", neu(jobClass, "9008", "backup", null, autoOptions, false), null, result.apply("I"));
        call(cloudSync, "enqueue", neu(jobClass, "9008", "backup", "Tapped", libsOnly, true), null, result.apply("J"));
        release2.countDown();
        waitFor(() -> ran.contains("9007") && ran.contains("9008"), 10000);
        check("v2.0.3: a tap on a project whose automatic backup waits moves it forward", ran.indexOf("9008") < ran.indexOf("9007"),
                ran);
        // review M3: a backup after a save while that project's backup is already uploading waits as a job of its own
        java.util.concurrent.CountDownLatch release3 = new java.util.concurrent.CountDownLatch(1);
        Object runner3 = proxy("com.sketchware.ai.github.CloudSync$Runner", (m, a) -> {
            if (!m.equals("run")) return null;
            String id;
            try {
                id = (String) get(a[0], "scId");
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
            ran.add(id);
            if (ran.size() == 1) {
                try {
                    release3.await(20, java.util.concurrent.TimeUnit.SECONDS);
                } catch (InterruptedException ignored) {
                }
            }
            return "done " + id;
        });
        set(syncClass, "runnerForTests", runner3);
        ran.clear();
        call(cloudSync, "enqueue", neu(jobClass, "9010", "backup", "Saved", autoOptions, false), null, result.apply("K"));
        waitFor(() -> ran.contains("9010"), 5000);
        Object followUp = neu(jobClass, "9010", "backup", null, autoOptions, false);
        set(followUp, "afterRunning", true);
        call(cloudSync, "enqueue", followUp, null, result.apply("L"));
        Object followUp2 = neu(jobClass, "9010", "backup", null, autoOptions, false);
        set(followUp2, "afterRunning", true);
        call(cloudSync, "enqueue", followUp2, null, result.apply("M"));
        release3.countDown();
        waitFor(() -> java.util.Collections.frequency(ran, "9010") >= 2 && results.contains("M:true:done 9010"), 10000);
        check("v2.0.3 review: a save during a running backup of that project: one more backup after it (two saves "
                + "meanwhile: still one)", java.util.Collections.frequency(ran, "9010") == 2
                && results.contains("L:true:done 9010") && results.contains("M:true:done 9010"), ran);
        set(syncClass, "runnerForTests", runner);

        // --- v2.0.3: a save in the editor: a background backup only when signed in, the switch on, and the project changed
        ran.clear();
        call(cloudSync, "projectSaved", scId, true);
        boolean firstSave = waitFor(() -> ran.contains(scId), 5000);
        Object fingerprint = call(syncClass, "fingerprint", scId);
        call(links, "saved", scId, "octo", null, autoOptions, fingerprint, 0L);
        ran.clear();
        call(cloudSync, "projectSaved", scId, true);
        boolean unchangedSkipped = !waitFor(() -> ran.contains(scId), 1500);
        // review M4: every save rewrites every file: the same content written again is no change
        File logicFile = new File(sketchware, "data/" + scId + "/logic");
        boolean sameContent = true;
        if (logicFile.isFile()) {
            byte[] bytes = java.nio.file.Files.readAllBytes(logicFile.toPath());
            Thread.sleep(1100);
            java.nio.file.Files.write(logicFile.toPath(), bytes);
            sameContent = fingerprint.equals(call(syncClass, "fingerprint", scId));
        }
        check("v2.0.3 review: the change check reads contents (a save that writes the same bytes is no change)", sameContent, null);
        File touched = new File(sketchware, "data/" + scId + "/v203_test_change.txt");
        writeText(touched, "a change");
        call(cloudSync, "projectSaved", scId, false);
        boolean saveWithinFive = !waitFor(() -> ran.contains(scId), 1500);
        call(cloudSync, "projectSaved", scId, true);
        boolean leaving = waitFor(() -> ran.contains(scId), 5000);
        ran.clear();
        Object p12 = call(CTX, "getSharedPreferences", "P12", 0);
        Object p12e = call(p12, "edit");
        call(p12e, "putBoolean", "P12I_github_backup", false);
        call(p12e, "commit");
        call(cloudSync, "projectSaved", scId, true);
        boolean switchedOff = !waitFor(() -> ran.contains(scId), 1500);
        Object p12f = call(p12, "edit");
        call(p12f, "remove", "P12I_github_backup");
        call(p12f, "commit");
        check("v2.0.3: Save & exit backs the project up in the background; an unchanged project isn't sent again; a plain "
                        + "Save waits five minutes after the last backup; System Settings' switch turns it off",
                firstSave && unchangedSkipped && saveWithinFive && leaving && switchedOff,
                firstSave + " " + unchangedSkipped + " " + saveWithinFive + " " + leaving + " " + switchedOff);
        touched.delete();
        // --- v2.0.5: a tap pauses a running automatic backup (it goes on after the tap's job); the watchdog stops a
        // job with no progress and leaves a hung one behind so the queue goes on
        ran.clear();
        java.util.concurrent.atomic.AtomicInteger autoRuns = new java.util.concurrent.atomic.AtomicInteger();
        java.util.concurrent.CountDownLatch hang = new java.util.concurrent.CountDownLatch(1);
        java.util.concurrent.CountDownLatch autoHold = new java.util.concurrent.CountDownLatch(1);
        Object runner5 = proxy("com.sketchware.ai.github.CloudSync$Runner", (m, a) -> {
            if (!m.equals("run")) return null;
            String id;
            try {
                id = (String) get(a[0], "scId");
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
            String kind;
            try {
                kind = (String) get(a[0], "kind");
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
            ran.add("publish".equals(kind) ? id + "p" : id);
            try {
                if (id.equals("9022")) autoHold.await(20, java.util.concurrent.TimeUnit.SECONDS);
                if (id.equals("9020") && "backup".equals(kind) && autoRuns.incrementAndGet() == 1) {
                    Thread.sleep(20_000);
                }
                if (id.equals("9030")) Thread.sleep(20_000);
                if (id.equals("9031") && "backup".equals(kind)) {
                    // hung: ignores the interrupt
                    while (hang.getCount() > 0) {
                        try {
                            hang.await(20, java.util.concurrent.TimeUnit.SECONDS);
                        } catch (InterruptedException ignored) {
                        }
                    }
                }
            } catch (InterruptedException e) {
                Object cancelled;
                try {
                    cancelled = neu("com.sketchware.ai.github.GitHubHttp$Cancelled");
                } catch (Throwable ex) {
                    throw new RuntimeException(ex);
                }
                GitHubTest.<RuntimeException>sneaky((Throwable) cancelled);
            }
            return "done " + id;
        });
        set(syncClass, "runnerForTests", runner5);
        steps.clear();
        results.clear();
        // v2.1.0: a tap on another project runs at once beside a running automatic backup (its own lane)
        call(cloudSync, "enqueue", neu(jobClass, "9022", "backup", "Long", autoOptions, false), null, result.apply("O1"));
        waitFor(() -> ran.contains("9022"), 5000);
        call(cloudSync, "enqueue", neu(jobClass, "9023", "backup", "Quick", autoOptions, true), null, result.apply("O2"));
        boolean besideAuto = waitFor(() -> results.contains("O2:true:done 9023"), 5000)
                && !results.stream().anyMatch(r -> r.startsWith("O1:"));
        autoHold.countDown();
        waitFor(() -> results.contains("O1:true:done 9022"), 5000);
        check("v2.1.0: a tap on another project neither waits for nor pauses a running automatic backup", besideAuto
                && results.contains("O1:true:done 9022") && java.util.Collections.frequency(ran, "9022") == 1, ran + " " + results);
        ran.clear();
        results.clear();
        steps.clear();
        // v2.0.5 (kept in v2.1.0): a tap's job of the project whose automatic backup runs pauses that backup
        call(cloudSync, "enqueue", neu(jobClass, "9020", "backup", "Auto", autoOptions, false), null, result.apply("P"));
        waitFor(() -> ran.contains("9020"), 5000);
        call(cloudSync, "enqueue", neu(jobClass, "9020", "publish", "Auto", autoOptions, true), watcher, result.apply("Q"));
        boolean pausedText = waitFor(() -> steps.stream().anyMatch(t -> t.contains("Auto (") && t.contains("pauses for this one")), 3000);
        boolean bothDone = waitFor(() -> results.contains("Q:true:done 9020") && results.contains("P:true:done 9020"), 15000);
        check("v2.0.5: a tap pauses the running automatic backup of its project (\"Auto (0%) pauses for this one\"), runs "
                        + "at once, and the paused backup runs again after it (one result each)",
                pausedText && bothDone && ran.equals(java.util.Arrays.asList("9020", "9020p", "9020"))
                        && java.util.Collections.frequency(results, "P:true:done 9020") == 1, ran + " " + results + " " + steps);
        long stallBefore = (Long) get(syncClass, "STALL_MS");
        long abandonBefore = (Long) get(syncClass, "ABANDON_MS");
        set(syncClass, "STALL_MS", 600L);
        set(syncClass, "ABANDON_MS", 800L);
        ran.clear();
        results.clear();
        call(cloudSync, "enqueue", neu(jobClass, "9030", "backup", "Stuck", autoOptions, true), null, result.apply("S"));
        boolean stalled = waitFor(() -> results.stream().anyMatch(r -> r.startsWith("S:false:Stopped: nothing moved")), 10000);
        call(cloudSync, "enqueue", neu(jobClass, "9031", "backup", "Hung", autoOptions, true), null, result.apply("T"));
        waitFor(() -> ran.contains("9031"), 5000);
        // v2.1.0: the next job of the same project (so in the same lane as the hung one)
        call(cloudSync, "enqueue", neu(jobClass, "9031", "publish", "Next", autoOptions, true), null, result.apply("U"));
        boolean wentOn = waitFor(() -> results.contains("U:true:done 9031")
                && results.stream().anyMatch(r -> r.startsWith("T:false:")), 15000);
        hang.countDown();
        set(syncClass, "STALL_MS", stallBefore);
        set(syncClass, "ABANDON_MS", abandonBefore);
        Thread.sleep(300);
        check("v2.0.5: the watchdog stops a job with no progress (\"Stopped: nothing moved\", it can be retried) and a "
                        + "thread that doesn't stop is left behind: the next job runs (never \"Waiting\" forever)",
                stalled && wentOn && Boolean.TRUE.equals(call(cloudSync, "canRetry", call(neu(jobClass, "9030", "backup",
                        "Stuck", autoOptions, true), "key"))), results);
        Class<?> sessionClass = c("com.sketchware.ai.github.GitHubSession");
        call(sessionClass, "markRefused", CTX, "GitHub didn't accept the saved sign-in.", sealedNow);
        boolean refusedNow = Boolean.TRUE.equals(call(sessionClass, "isRefused", CTX));
        call(sessionClass, "saveProfile", CTX, account, null);
        boolean acceptedAgain = Boolean.FALSE.equals(call(sessionClass, "isRefused", CTX));
        check("v2.0.5: a refused sign-in is known at once (backups wait without sending more requests); GitHub accepting "
                + "it again clears that", refusedNow && acceptedAgain, refusedNow + " " + acceptedAgain);
        // --- v2.1.2: e-mail code helper, the one-phone rule per phone, the update card's words, one asset up to 25 MiB
        Class<?> otp = c("com.sketchware.ai.github.OtpAssist");
        check("v2.1.2: a code is read from what was copied: a code alone, GitHub's e-mail text, \"123 456\"; nothing else",
                "123456".equals(call(otp, "codeFrom", "123456"))
                        && "482913".equals(call(otp, "codeFrom", "Hey @x! Your GitHub verification code is: 482913 It expires"))
                        && "12345678".equals(call(otp, "codeFrom", "code 12345678."))
                        && "123456".equals(call(otp, "codeFrom", "123 456"))
                        && call(otp, "codeFrom", "1234567") == null && call(otp, "codeFrom", "phone 98765432101") == null
                        && call(otp, "codeFrom", (Object) null) == null,
                call(otp, "codeFrom", "Hey @x! Your GitHub verification code is: 482913 It expires"));
        check("v2.1.2: the code bar only on GitHub's own verification pages (https github.com)",
                "email".equals(call(otp, "pageKind", "https", "github.com", "/sessions/verified-device"))
                        && "two-factor".equals(call(otp, "pageKind", "https", "github.com", "/sessions/two-factor/app"))
                        && call(otp, "pageKind", "https", "github.com", "/sessions/two-factor/webauthn") == null
                        && call(otp, "pageKind", "http", "github.com", "/sessions/verified-device") == null
                        && call(otp, "pageKind", "https", "evil.example", "/sessions/verified-device") == null
                        && call(otp, "pageKind", "https", "github.com", "/login/device") == null
                        // v2.1.3: also GitHub's sign-in pages (the code GitHub may e-mail after the password)
                        && "login".equals(call(otp, "pageKind", "https", "github.com", "/login"))
                        && "login".equals(call(otp, "pageKind", "https", "github.com", "/session"))
                        && "login".equals(call(otp, "pageKind", "https", "github.com", "/sessions/sudo"))
                        && call(otp, "pageKind", "https", "github.com", "/login/oauth/authorize") == null
                        && call(otp, "pageKind", "https", "github.com", "/sessions/recovery") == null
                        && call(otp, "pageKind", "https", "github.com", "/settings") == null, null);
        boolean otpRefused = false;
        try {
            call(otp, "fillScript", "1');alert(1);//");
        } catch (RuntimeException e) {
            otpRefused = true;
        }
        check("v2.1.2: the fill script takes 6 or 8 digits only", otpRefused
                && String.valueOf(call(otp, "fillScript", "123456")).endsWith("('123456')"), null);
        Class<?> guard2 = c("com.sketchware.ai.github.SingleDeviceGuard");
        String mineMark = (String) call(guard2, "hash", "install-a", "Owner");
        String otherInstall = (String) call(guard2, "hash", "install-b", "owner");
        String phoneKey = (String) call(guard2, "hash", "device:abc", "owner");
        check("v2.1.2: another install of the app on this same phone (its device phoneKey) never signs this phone out; "
                        + "another phone still does",
                "keep".equals(call(guard2, "decide", new String[]{otherInstall, "s", "500", phoneKey, "Xiaomi X", "v2.1.1"}, mineMark,
                        false, 100L, phoneKey, "Xiaomi X"))
                        && "claim".equals(call(guard2, "decide", new String[]{otherInstall, "s", "500", phoneKey, "Xiaomi X", "v2.1.1"},
                        mineMark, true, 100L, phoneKey, "Xiaomi X"))
                        && "signout".equals(call(guard2, "decide", new String[]{otherInstall, "s", "500", "otherkey", "Pixel 9",
                        "v2.1.2"}, mineMark, false, 100L, phoneKey, "Xiaomi X"))
                        && "keep".equals(call(guard2, "decide", new String[]{otherInstall, "s", "500", null, "Xiaomi X", "v2.1.0"},
                        mineMark, false, 100L, phoneKey, "Xiaomi X"))
                        && "signout".equals(call(guard2, "decide", new String[]{otherInstall, "s", "500"}, mineMark, false, 100L,
                        phoneKey, "Xiaomi X")), null);
        Object cardCfg = call(control, "parse", "{\"update_reason\":\"  Why  \",\"update_notes\":[\"a\",\" \",5,\"b\",\"c\",\"d\"],"
                + "\"status_message\":\"For old ones\",\"status_message_max_version_code\":208,\"min_version_code\":1}");
        check("v2.1.2: the update card's words: the reason trimmed, at most three non-empty notes; the status message only "
                        + "up to its version",
                "Why".equals(get(cardCfg, "updateReason")) && java.util.Arrays.asList("a", "5", "b").equals(get(cardCfg, "updateNotes"))
                        && "For old ones".equals(call(cardCfg, "statusMessageFor", 208))
                        && "".equals(call(cardCfg, "statusMessageFor", 209)), get(cardCfg, "updateNotes"));
        Class<?> card = c("com.sketchware.ai.github.UpdateCard");
        check("v2.1.2: the card's version step reads \"v2.1.2\" of \"v2.1.2-491ab6c-minApi26\"",
                "v2.1.2".equals(call(card, "shortVersion", "v2.1.2-491ab6c-minApi26")) && "v3.0".equals(call(card, "shortVersion", "3.0"))
                        && "".equals(call(card, "shortVersion", (Object) null)), null);
        Class<?> repoClass = c("com.sketchware.ai.github.ProjectRepo");
        check("v2.1.3: a backup under 3 MiB goes up as one file, from 3 MiB in 2 MiB parts (sent 4 at a time)",
                Integer.valueOf(1).equals(call(repoClass, "partsFor", 3L * 1024 * 1024 - 1))
                        && Integer.valueOf(2).equals(call(repoClass, "partsFor", 3L * 1024 * 1024))
                        && Integer.valueOf(4).equals(call(repoClass, "partsFor", 6_500_000L))
                        && Integer.valueOf(13).equals(call(repoClass, "partsFor", 25L * 1024 * 1024 + 1)), null);
        check("v2.1.3 review: larger backups take larger parts (about 48 at most; GitHub limits writes per minute): "
                        + "200 MiB in 5 MiB parts, 1 GiB in 16 MiB parts",
                Long.valueOf(2L * 1024 * 1024).equals(call(repoClass, "partBytesFor", 96L * 1024 * 1024))
                        && Long.valueOf(5L * 1024 * 1024).equals(call(repoClass, "partBytesFor", 200L * 1024 * 1024))
                        && Integer.valueOf(40).equals(call(repoClass, "partsFor", 200L * 1024 * 1024))
                        && Long.valueOf(16L * 1024 * 1024).equals(call(repoClass, "partBytesFor", 1024L * 1024 * 1024))
                        && Integer.valueOf(64).equals(call(repoClass, "partsFor", 1024L * 1024 * 1024)),
                call(repoClass, "partBytesFor", 200L * 1024 * 1024));
        Object speed = neu("com.sketchware.ai.github.CloudSync$UploadSpeed");
        call(speed, "add", 1_000L, 0L);
        call(speed, "add", 5_000L, 400L * 1024);
        call(speed, "add", 9_000L, 800L * 1024);
        call(speed, "add", 13_000L, 1200L * 1024);
        check("v2.1.2: the upload's speed is the last ~8 seconds' (100 KB/s here), not since the job began",
                Long.valueOf(100L * 1024).equals(call(speed, "bytesPerSecond", 13_000L)), call(speed, "bytesPerSecond", 13_000L));

        // --- v2.1.3 (owner's 22 Nov phone review)
        Object fixesCfg = call(control, "parse", "{\"update_notes\":[\"One\",\"Two\"],\"update_fixes\":[\" Fix A \",\"\","
                + "\"Fix B\",\"Fix C\",\"Fix D\"]}");
        check("v2.1.3: the update card's \"Bugs fixed\" lines: update_fixes trimmed, empty ones left out, at most three",
                java.util.Arrays.asList("Fix A", "Fix B", "Fix C").equals(get(fixesCfg, "updateFixes"))
                        && java.util.Arrays.asList("One", "Two").equals(get(fixesCfg, "updateNotes")), get(fixesCfg, "updateFixes"));
        check("v2.1.3: sizes in decimal units as Android's screens show them (142,824,153 bytes = 142.8 MB)",
                "142.8 MB".equals(call(syncClass, "megabytes", 142_824_153L)) && "999 KB".equals(call(syncClass, "megabytes", 999_999L))
                        && "6.2 MB".equals(call(syncClass, "megabytes", 6_200_000L)), call(syncClass, "megabytes", 142_824_153L));
        Class<?> store213 = c("com.sketchware.ai.github.PlayStore");
        Class<?> responseClass = c("com.sketchware.ai.github.GitHubHttp$Response");
        java.lang.reflect.Constructor<?> responseMake = responseClass.getDeclaredConstructor(int.class, String.class);
        responseMake.setAccessible(true);
        Object noScope = responseMake.newInstance(404, "{}");
        set(noScope, "scopes", "repo, user:email");
        Object withScope = responseMake.newInstance(404, "{}");
        set(withScope, "scopes", "repo, user:email, user:follow");
        Object unknownScope = responseMake.newInstance(403, "{}");
        check("v2.1.3: Follow refused for a sign-in without user:follow (from before v2.1.3) asks for Sign in again; "
                        + "with it, a 404 is a real error", Boolean.TRUE.equals(call(store213, "lacksFollowScope", noScope))
                        && Boolean.FALSE.equals(call(store213, "lacksFollowScope", withScope))
                        && Boolean.FALSE.equals(call(store213, "lacksFollowScope", unknownScope)), null);
        check("v2.1.3: new sign-ins ask GitHub for repo, user:email and user:follow",
                "repo user:email user:follow".equals(get(c("com.sketchware.ai.github.DeviceFlow"), "SCOPE")), null);
        // grouped Restore cards: pinned in front, else the newest; the marks
        Class<?> backups = c("com.sketchware.ai.github.GitHubBackupsActivity");
        Object i1 = neu("com.sketchware.ai.github.GitHubBackupsActivity$Item");
        set(i1, "key", "a");
        set(i1, "time", 100L);
        Object i2 = neu("com.sketchware.ai.github.GitHubBackupsActivity$Item");
        set(i2, "key", "b");
        set(i2, "time", 300L);
        Object i3 = neu("com.sketchware.ai.github.GitHubBackupsActivity$Item");
        set(i3, "key", "c");
        set(i3, "time", 200L);
        @SuppressWarnings("unchecked")
        List<Object> plain213 = (List<Object>) call(backups, "orderedItems", java.util.Arrays.asList(i1, i2, i3), null);
        @SuppressWarnings("unchecked")
        List<Object> pinnedOrder = (List<Object>) call(backups, "orderedItems", java.util.Arrays.asList(i1, i2, i3), "a");
        check("v2.1.3: a group's versions: newest first; a pinned one in front, then the rest newest first; marks",
                plain213.get(0) == i2 && plain213.get(1) == i3 && plain213.get(2) == i1
                        && pinnedOrder.get(0) == i1 && pinnedOrder.get(1) == i2 && pinnedOrder.get(2) == i3
                        && "★ Pinned".equals(call(backups, "markOf", i1, "a", 300L, 3))
                        && "New".equals(call(backups, "markOf", i2, "a", 300L, 3))
                        && "★ Pinned · New".equals(call(backups, "markOf", i2, "b", 300L, 3))
                        && "".equals(call(backups, "markOf", i2, null, 300L, 1)), null);
        check("v2.1.3: a phone backup's name gives its project and version (Back up's own naming; other names as they are)",
                "My App".equals(call(backups, "projectPart", "My App v1.0 (com.my.app, 3) 2026-11-22T101500"))
                        && "v1.0 (3)".equals(call(backups, "versionPart", "My App v1.0 (com.my.app, 3) 2026-11-22T101500"))
                        && "Vehicle_Parking".equals(call(backups, "projectPart", "Vehicle_Parking_v2.4"))
                        && "v2.4".equals(call(backups, "versionPart", "Vehicle_Parking_v2.4"))
                        && "notes".equals(call(backups, "versionPart", "notes")), call(backups, "versionPart",
                "My App v1.0 (com.my.app, 3) 2026-11-22T101500"));
        // a cancel reaches the job's helper threads (parts sent side by side)
        Class<?> http213 = c("com.sketchware.ai.github.GitHubHttp");
        java.util.concurrent.CountDownLatch adopted = new java.util.concurrent.CountDownLatch(1);
        java.util.concurrent.CountDownLatch cancelledSeen = new java.util.concurrent.CountDownLatch(1);
        boolean[] helperSaw = {false, false};
        Throwable[] helperError = {null};
        Thread jobThread = new Thread(() -> {
            Thread parent = Thread.currentThread();
            Thread helper = new Thread(() -> {
                try {
                    call(http213, "adopt", parent);
                    helperSaw[0] = (Boolean) call(http213, "isCancelled");
                    adopted.countDown();
                    // the cancel interrupts the helper (its sleep here, its connection in a real upload)
                    for (int i = 0; i < 200 && !(Boolean) call(http213, "isCancelled"); i++) {
                        try {
                            Thread.sleep(10);
                        } catch (InterruptedException interrupted) {
                            // the interrupt flag is cleared; the cancel record stays
                        }
                    }
                    helperSaw[1] = (Boolean) call(http213, "isCancelled");
                    call(http213, "disown");
                    cancelledSeen.countDown();
                } catch (Throwable t) {
                    helperError[0] = t;
                    adopted.countDown();
                    cancelledSeen.countDown();
                }
            }, "BackupPartTest");
            helper.start();
            try {
                helper.join(5000);
            } catch (InterruptedException ignored) {
            }
        }, "JobThreadTest");
        jobThread.start();
        adopted.await(5, java.util.concurrent.TimeUnit.SECONDS);
        call(http213, "cancel", jobThread);
        cancelledSeen.await(5, java.util.concurrent.TimeUnit.SECONDS);
        jobThread.join(5000);
        check("v2.1.3: a helper thread of a job counts as cancelled once its job is (Cancel reaches every part)",
                !helperSaw[0] && helperSaw[1], helperSaw[0] + " " + helperSaw[1] + " " + helperError[0]);
        check("v2.1.3 review: only a network failure is tried again by itself (not a local file error)",
                Boolean.TRUE.equals(call(syncClass, "isNetwork", new java.net.UnknownHostException("uploads.github.com")))
                        && Boolean.TRUE.equals(call(syncClass, "isNetwork", new java.io.IOException("x",
                        new java.net.SocketTimeoutException("read timed out"))))
                        && Boolean.FALSE.equals(call(syncClass, "isNetwork", new java.io.FileNotFoundException("/x/y.swb")))
                        && Boolean.FALSE.equals(call(syncClass, "isNetwork", new java.io.IOException("Can't create staging"))),
                null);
        // a lost connection: the job runs again by itself (a backup from where it stopped), then ends well
        java.util.concurrent.atomic.AtomicInteger tries = new java.util.concurrent.atomic.AtomicInteger();
        Object retryRunner = proxy("com.sketchware.ai.github.CloudSync$Runner", (m, a) -> {
            if (!m.equals("run")) return null;
            if (tries.incrementAndGet() <= 2) sneaky(new java.net.UnknownHostException("uploads.github.com"));
            return "done after " + tries.get();
        });
        Object savedRunner = get(syncClass, "runnerForTests");
        Object savedPauses = get(syncClass, "AUTO_RETRY_MS");
        set(syncClass, "runnerForTests", retryRunner);
        set(syncClass, "autoRetryInTests", true);
        set(syncClass, "AUTO_RETRY_MS", new long[]{20L, 20L, 20L});
        List<String> retrySteps = java.util.Collections.synchronizedList(new ArrayList<>());
        List<String> retryResults = java.util.Collections.synchronizedList(new ArrayList<>());
        Object retryWatcher = proxy("com.sketchware.ai.github.CloudSync$Progress", (m, a) -> {
            if (m.equals("step")) retrySteps.add(a[0] + " " + a[1]);
            return null;
        });
        Object retryResult = proxy("com.sketchware.ai.github.CloudSync$Result", (m, a) -> {
            if (m.equals("done")) retryResults.add(a[0] + ":" + a[1]);
            return null;
        });
        call(cloudSync, "enqueue", neu("com.sketchware.ai.github.CloudSync$Job", "9301", "backup", "Retry me", autoOptions,
                true), retryWatcher, retryResult);
        boolean retried = waitFor(() -> !retryResults.isEmpty(), 10_000);
        boolean toldRetry = false;
        synchronized (retrySteps) {
            for (String st : retrySteps) if (st.contains("Connection lost (UnknownHostException: uploads.github.com)")) toldRetry = true;
        }
        check("v2.1.3: UnknownHostException \"uploads.github.com\": tried again by itself (twice here), then done, without "
                + "a Retry tap", retried && retryResults.get(0).equals("true:done after 3") && toldRetry && tries.get() == 3,
                retryResults + " " + tries.get());
        tries.set(-10);
        retryResults.clear();
        call(cloudSync, "enqueue", neu("com.sketchware.ai.github.CloudSync$Job", "9302", "backup", "Never online",
                autoOptions, true), null, retryResult);
        boolean ended = waitFor(() -> !retryResults.isEmpty(), 10_000);
        check("v2.1.3: still no connection after three more tries: the job ends with the error and Retry",
                ended && retryResults.get(0).startsWith("false:No connection to GitHub (UnknownHostException")
                        && Boolean.TRUE.equals(call(cloudSync, "canRetry", "backup:9302")) && tries.get() == -6,
                retryResults + " " + tries.get());
        set(syncClass, "autoRetryInTests", false);
        set(syncClass, "AUTO_RETRY_MS", savedPauses);
        set(syncClass, "runnerForTests", savedRunner);

        // --- v2.1.1: a Play Store publish is a job of the queue: a 401 makes it wait for Sign in again, the sign-in runs
        // it again by itself (from its staged files) and the progress sheet follows that run
        java.util.concurrent.atomic.AtomicInteger storeRuns = new java.util.concurrent.atomic.AtomicInteger();
        Object runner6 = proxy("com.sketchware.ai.github.CloudSync$Runner", (m, a) -> {
            if (!m.equals("run")) return null;
            String kind;
            try {
                kind = (String) get(a[0], "kind");
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
            if (!"store".equals(kind)) return "done";
            int n = storeRuns.incrementAndGet();
            if (n == 1) {
                Object refusal;
                try {
                    refusal = neu("com.sketchware.ai.github.GitHubException", "http_401",
                            "GitHub didn't accept the saved sign-in (HTTP 401).");
                } catch (Throwable e) {
                    throw new RuntimeException(e);
                }
                GitHubTest.<RuntimeException>sneaky((Throwable) refusal);
            }
            try {
                Thread.sleep(n == 2 ? 1500 : 0);
            } catch (InterruptedException ignored) {
            }
            return "published " + n;
        });
        set(syncClass, "runnerForTests", runner6);
        results.clear();
        Object storeJob = neu(jobClass, "store-4242", "store", "Timer", autoOptions, true);
        Object storeSpec = neu("com.sketchware.ai.github.CloudSync$Store");
        set(storeSpec, "number", 4242L);
        set(storeSpec, "repo", "SketchwareAI-Timer");
        set(storeSpec, "title", "Timer");
        set(storeJob, "store", storeSpec);
        String storeKey = (String) call(storeJob, "key");
        String storeTitle = (String) call(storeJob, "title");
        call(cloudSync, "enqueue", storeJob, null, result.apply("ST"));
        boolean storeRefused = waitFor(() -> results.stream().anyMatch(r -> r.startsWith("ST:false:")), 5000);
        boolean storeWaits = Boolean.TRUE.equals(call(cloudSync, "needsSignIn", storeKey))
                && Boolean.TRUE.equals(call(cloudSync, "canRetry", storeKey));
        call(cloudSync, "resumeAfterSignIn");
        boolean storeResumed = waitFor(() -> storeRuns.get() >= 2, 5000);
        Object storeFollower = result.apply("SJ");
        boolean storeJoined = Boolean.TRUE.equals(call(cloudSync, "join", storeKey, null, storeFollower));
        boolean storeEnded = waitFor(() -> results.contains("SJ:true:published 2"), 6000);
        boolean noJoinAfter = Boolean.FALSE.equals(call(cloudSync, "join", storeKey, null, storeFollower));
        check("v2.1.1: a Play Store publish (\"Publishing Timer to the Play Store\", key store:4242) refused with 401 waits "
                        + "for Sign in again; the sign-in runs it again by itself and its sheet follows that run to the end",
                "store:4242".equals(storeKey) && "Publishing Timer to the Play Store".equals(storeTitle) && storeRefused
                        && storeWaits && storeResumed && storeJoined && storeEnded && noJoinAfter
                        && Boolean.FALSE.equals(call(cloudSync, "needsSignIn", storeKey)),
                storeKey + " " + storeRefused + " " + storeWaits + " " + storeResumed + " " + storeJoined + " " + storeEnded
                        + " " + noJoinAfter + " " + results);
        // --- v2.1.1 review (HIGH): a job refused for one account never runs under another; Sign out forgets them
        int runsBefore = storeRuns.get();
        storeRuns.set(0);
        results.clear();
        Object otherJob = neu(jobClass, "store-4343", "store", "Notes", autoOptions, true);
        Object otherSpec = neu("com.sketchware.ai.github.CloudSync$Store");
        set(otherSpec, "number", 4343L);
        set(otherSpec, "repo", "SketchwareAI-Notes");
        set(otherSpec, "title", "Notes");
        set(otherJob, "store", otherSpec);
        String otherKey = (String) call(otherJob, "key");
        call(cloudSync, "enqueue", otherJob, null, result.apply("SO"));
        boolean otherRefused = waitFor(() -> results.stream().anyMatch(r -> r.startsWith("SO:false:")), 5000);
        String jobLogin = (String) get(otherJob, "login");
        Object switchEdit = call(githubPrefs, "edit");
        call(switchEdit, "putString", "login", "mallory");
        call(switchEdit, "commit");
        call(cloudSync, "resumeAfterSignIn");
        boolean notResumed = !waitFor(() -> storeRuns.get() >= 2, 1500);
        Object backEdit = call(githubPrefs, "edit");
        call(backEdit, "putString", "login", "octo");
        call(backEdit, "commit");
        Object thirdJob = neu(jobClass, "store-4444", "store", "Timer", autoOptions, true);
        Object thirdSpec = neu("com.sketchware.ai.github.CloudSync$Store");
        set(thirdSpec, "number", 4444L);
        set(thirdSpec, "repo", "SketchwareAI-Timer");
        set(thirdSpec, "title", "Timer");
        set(thirdJob, "store", thirdSpec);
        storeRuns.set(0);
        call(cloudSync, "enqueue", thirdJob, null, result.apply("S3"));
        waitFor(() -> results.stream().anyMatch(r -> r.startsWith("S3:false:")), 5000);
        String thirdKey = (String) call(thirdJob, "key");
        boolean waitingBefore = Boolean.TRUE.equals(call(cloudSync, "needsSignIn", thirdKey));
        call(cloudSync, "signedOut");
        Object foreignJob = neu(jobClass, "store-4545", "store", "Foreign", autoOptions, true);
        Object foreignSpec = neu("com.sketchware.ai.github.CloudSync$Store");
        set(foreignSpec, "number", 4545L);
        set(foreignSpec, "repo", "SketchwareAI-Foreign");
        set(foreignSpec, "title", "Foreign");
        set(foreignJob, "store", foreignSpec);
        set(foreignJob, "login", "mallory");
        int runsBeforeForeign = storeRuns.get();
        call(cloudSync, "enqueue", foreignJob, null, result.apply("SF"));
        boolean foreignRefused = waitFor(() -> results.stream().anyMatch(r -> r.startsWith("SF:false:Not published: it was "
                + "started as @mallory and this phone is signed in as @octo now")), 5000);
        check("v2.1.1 second review: a Play Store job of another account is refused before it runs (no request, no retry)",
                foreignRefused && storeRuns.get() == runsBeforeForeign
                        && Boolean.FALSE.equals(call(cloudSync, "canRetry", call(foreignJob, "key"))), results);
        check("v2.1.1 review (HIGH): a job remembers its account (@octo); refused, then another account signs in: it "
                        + "doesn't run; Sign out forgets the jobs waiting for a sign-in or a Retry",
                otherRefused && "octo".equals(jobLogin) && notResumed && waitingBefore
                        && Boolean.FALSE.equals(call(cloudSync, "needsSignIn", thirdKey))
                        && Boolean.FALSE.equals(call(cloudSync, "canRetry", thirdKey))
                        && Boolean.FALSE.equals(call(cloudSync, "canRetry", otherKey)),
                otherRefused + " " + jobLogin + " " + notResumed + " " + waitingBefore + " " + runsBefore);
        set(syncClass, "runnerForTests", null);
        set(syncClass, "mainForTests", null);
        Object cleanup = call(githubPrefs, "edit");
        call(cleanup, "remove", "token");
        call(cleanup, "remove", "login");
        call(cleanup, "remove", "user_id");
        call(cleanup, "commit");
        linkFile.delete();

        // --- v2.1.4 (owner's 22 Nov review of v2.1.3, ten screenshots)
        Class<?> otp214 = c("com.sketchware.ai.github.OtpAssist");
        check("v2.1.4: the code in GitHub's e-mail notification (sudo / device e-mails); nothing from other e-mails",
                "81234567".equals(call(otp214, "codeFromGitHubMail", "[GitHub] Sudo email verification code\nHere is your "
                        + "GitHub sudo authentication code: 81234567 This code is valid for 15 minutes"))
                        && "482913".equals(call(otp214, "codeFromGitHubMail", "GitHub · Please verify your device · "
                        + "Verification code: 482913"))
                        && "112233".equals(call(otp214, "codeFromGitHubMail", "GitHub: a sign-in from 103944 (IP) needs "
                        + "your verification code 112233"))
                        && call(otp214, "codeFromGitHubMail", "Your order 123456 has shipped") == null
                        // review: never a bare number (a pull request or issue) from a GitHub notification
                        && call(otp214, "codeFromGitHubMail", "GitHub: pull request #123456 was merged") == null
                        && call(otp214, "codeFromGitHubMail", (Object) null) == null,
                call(otp214, "codeFromGitHubMail", "GitHub: a sign-in from 103944 (IP) needs your verification code 112233"));
        Class<?> probeClass = c("com.sketchware.ai.github.OtpAssist$Probe");
        Object seen214 = call(probeClass, "parse", "1|0|b***@gmail.com|1");
        Object seenSend214 = call(probeClass, "parse", "0|1||1");
        check("v2.1.4: the page reader's answer: a code field and where the code went; the Send link; anything else "
                        + "ignored",
                seen214 != null && Boolean.TRUE.equals(get(seen214, "codeField")) && Boolean.FALSE.equals(get(seen214, "sendLink"))
                        && "b***@gmail.com".equals(get(seen214, "sentTo")) && Boolean.TRUE.equals(get(seen214, "confirmAccess"))
                        && seenSend214 != null && Boolean.TRUE.equals(get(seenSend214, "sendLink")) && get(seenSend214, "sentTo") == null
                        && call(probeClass, "parse", "garbage") == null && call(probeClass, "parse", (Object) null) == null
                        && "1|0|x@y.io|0".equals(call(otp214, "unquote", "\"1|0|x@y.io|0\""))
                        && call(otp214, "unquote", "null") == null, null);
        String probeJs = (String) get(otp214, "PROBE_SCRIPT");
        String sendJs = (String) get(otp214, "SEND_SCRIPT");
        check("v2.1.4: the page reader only reads (no click, no typing); E-mail me a code only presses GitHub's own link",
                !probeJs.contains("click(") && !probeJs.contains(".value=") && !probeJs.contains("submit(")
                        && sendJs.contains("l[0].click()") && !sendJs.contains(".value=")
                        && probeJs.contains("user-code"), probeJs.length() + " " + sendJs.length());
        Class<?> countries = c("com.sketchware.ai.github.Countries");
        java.util.function.Function<String, String> country = loc -> {
            try {
                Object cc = call(countries, "fromLocation", loc);
                return cc == null ? null : (String) get(cc, "code");
            } catch (Throwable t) {
                return "ERR " + t;
            }
        };
        check("v2.1.4: the creator's country from their GitHub Location (names, short forms, states, cities, a flag)",
                "IN".equals(country.apply("Hyderabad, India")) && "IN".equals(country.apply("Telangana"))
                        && "IN".equals(country.apply("Guntur, AP")) && "IN".equals(country.apply("Bengaluru"))
                        && "US".equals(country.apply("San Francisco, CA")) && "US".equals(country.apply("USA"))
                        && "GB".equals(country.apply("London")) && "DE".equals(country.apply("Berlin, Germany"))
                        && "IN".equals(country.apply("🇮🇳")) && "JP".equals(country.apply("Japan"))
                        && country.apply("Earth") == null && country.apply("") == null && country.apply("Remote") == null
                        && country.apply(null) == null,
                country.apply("Hyderabad, India") + " " + country.apply("Japan") + " " + country.apply("San Francisco, CA"));
        Object india = call(countries, "fromLocation", "Vijayawada");
        check("v2.1.4: a country is shown with its flag and English name",
                india != null && "🇮🇳 India".equals(String.valueOf(india))
                        && "United States".equals(call(countries, "nameOf", "US")), String.valueOf(india));
        Class<?> store214 = c("com.sketchware.ai.github.PlayStore");
        long now214 = 1_800_000_000_000L;
        long day = 24 * 3600_000L;
        java.util.function.Function<Object[], Integer> level = a -> {
            try {
                return (Integer) get(call(store214, "badge", a), "level");
            } catch (Throwable t) {
                return -9;
            }
        };
        check("v2.1.5: creator levels by themselves (no name / bio needed): Official (the Sketchware AI account), Not "
                        + "verified (under 30 days / no app / age unknown), Verified (30+ days and an app), Trusted (a year "
                        + "and 3+ apps, 10+ followers or 50+ downloads)",
                level.apply(new Object[]{"smartapps000-hub", null, null, 0L, 0, 0, 0L, now214}) == 3
                        && level.apply(new Object[]{"ann", "Ann", null, now214 - 10 * day, 1, 50, 0L, now214}) == 0
                        && level.apply(new Object[]{"ann", null, " ", now214 - 90 * day, 2, 50, 0L, now214}) == 1
                        && level.apply(new Object[]{"ann", "Ann", null, now214 - 90 * day, 0, 50, 0L, now214}) == 0
                        && level.apply(new Object[]{"ann", "Ann", null, now214 - 60 * day, 1, 0, 0L, now214}) == 1
                        && level.apply(new Object[]{"ann", null, "Makes apps", now214 - 400 * day, 1, 99, 999L, now214}) == 2
                        && level.apply(new Object[]{"ann", null, null, now214 - 400 * day, 1, 2, 49L, now214}) == 1
                        && level.apply(new Object[]{"ann", null, null, now214 - 400 * day, 1, 0, 50L, now214}) == 2
                        && level.apply(new Object[]{"ann", null, null, now214 - 400 * day, 3, 0, 0L, now214}) == 2
                        && level.apply(new Object[]{"ann", null, null, now214 - 364 * day, 9, 99, 999L, now214}) == 1
                        && level.apply(new Object[]{"ann", "Ann", null, 0L, 3, 99, 999L, now214}) == 0,
                null);
        // the owner's account (January 2023, four apps in the store) on 23 Nov 2026
        Object owner215 = call(store214, "badge", "bammireddy", null, null, now214 - 1050 * day, 4, 0, 0L, now214);
        check("v2.1.5: an account of almost three years with four apps is Trusted, and says why",
                Integer.valueOf(2).equals(get(owner215, "level")) && String.valueOf(get(owner215, "why")).contains("4 apps"),
                get(owner215, "why"));
        Object young = call(store214, "badge", "ann", "Ann", null, now214 - 10 * day, 1, 0, 0L, now214);
        check("v2.1.4: a level says why (what is missing)", String.valueOf(get(young, "why")).contains("10 days old"),
                get(young, "why"));
        check("v2.1.4: GitHub's account dates read (created_at)",
                Long.valueOf(1554112800000L).equals(call(store214, "time", "2019-04-01T10:00:00Z"))
                        && Long.valueOf(0L).equals(call(store214, "time", "yesterday")), call(store214, "time", "2019-04-01T10:00:00Z"));
        // the description written from a project
        Class<?> describe = c("com.sketchware.ai.project.StoreDescription");
        Object snap214 = call(c("com.google.gson.JsonParser"), "parseString", "{\"appName\":\"Vehicle Parking\",\"minSdk\":"
                + "\"21\",\"targetSdk\":\"37\",\"material3\":true,\"screens\":{\"MainActivity\":{\"views\":{\"web\":"
                + "\"WebView\",\"b1\":\"Button\",\"l1\":\"ListView\"},\"components\":{\"cam\":\"Camera\",\"net\":"
                + "\"RequestNetwork\",\"sp\":\"SharedPreferences\"},\"parts\":[\"navigation drawer\"]},"
                + "\"ParkingHistoryActivity\":{\"views\":{},\"components\":{}}},\"permissions\":[\"CAMERA\",\"INTERNET\","
                + "\"ACCESS_NETWORK_STATE\"],\"libraries\":[\"AppCompat & Material\"]}");
        String written = (String) call(describe, "write", call(snap214, "getAsJsonObject"),
                java.util.Arrays.asList("Park vehicle", "Exit"));
        check("v2.1.4: the store description written from the project: what it does, its screens and how they are "
                        + "reached, what to tap, the permissions in plain words, Material 3 and the Android versions",
                written.startsWith("Vehicle Parking is an Android app that opens web pages inside the app and takes photos "
                        + "with the camera.")
                        && written.contains("2 screens: Main and Parking History, reached with a side menu.")
                        && written.contains("Tap: Park vehicle and Exit.")
                        && written.contains("• Loads data from the internet")
                        && written.contains("• Remembers your data and settings on the phone")
                        && written.contains("• Shows your items in scrolling lists")
                        && written.contains("Asks for: Camera and Internet.")
                        && written.endsWith("Made with Sketchware AI · Material 3 design · Android 5.0 to 17."),
                written);
        check("v2.1.4: button words that say nothing (\"Button\", \"button3\", resources) are left out",
                call(describe, "clean", "Button") == null && call(describe, "clean", "button3") == null
                        && call(describe, "clean", "@string/go") == null && call(describe, "clean", "x") == null
                        && "Park vehicle".equals(call(describe, "clean", "  Park\nvehicle ")), null);
        // a publish puts the app first on the phone's list, also before GitHub's search lists it
        File storeCache = (File) call(store214, "cacheFile", CTX);
        byte[] storeBefore = storeCache.isFile() ? java.nio.file.Files.readAllBytes(storeCache.toPath()) : null;
        Object recentPrefs = call(CTX, "getSharedPreferences", "playstore_recent", 0);
        call(store214, "notePublished", CTX, "octo", "SketchwareAI-Notes", 77L, "Notes", "Write notes");
        Object other = neu("com.sketchware.ai.github.PlayStore$App");
        set(other, "owner", "ann");
        set(other, "repo", "SketchwareAI-Timer");
        @SuppressWarnings("unchecked")
        List<Object> withoutIt = (List<Object>) call(store214, "withRecent", CTX, new ArrayList<>(java.util.Arrays.asList(other)));
        Object notes214 = neu("com.sketchware.ai.github.PlayStore$App");
        set(notes214, "owner", "Octo");
        set(notes214, "repo", "SketchwareAI-Notes");
        @SuppressWarnings("unchecked")
        List<Object> found = (List<Object>) call(store214, "withRecent", CTX, new ArrayList<>(java.util.Arrays.asList(other, notes214)));
        check("v2.1.4: Done after a publish: the app first on the store list (also before GitHub's search has it), "
                        + "marked just published; others stay in their order",
                withoutIt.size() == 2 && "SketchwareAI-Notes".equals(get(withoutIt.get(0), "repo"))
                        && "Notes".equals(get(withoutIt.get(0), "title")) && withoutIt.get(1) == other
                        && found.size() == 2 && found.get(0) == notes214 && found.get(1) == other
                        && Boolean.TRUE.equals(call(store214, "recentlyPublished", CTX, notes214))
                        && Boolean.FALSE.equals(call(store214, "recentlyPublished", CTX, other)),
                withoutIt.size() + " " + found.size());
        call(store214, "highlight", "Octo", "SketchwareAI-Notes");
        String lit = (String) call(store214, "takeHighlight");
        check("v2.1.4: the published app is lit once (case does not matter)",
                "octo/sketchwareai-notes".equals(lit) && call(store214, "takeHighlight") == null
                        && Boolean.TRUE.equals(call(store214, "is", notes214, lit)), lit);
        Object recentClear = call(recentPrefs, "edit");
        call(recentClear, "clear");
        call(recentClear, "commit");
        if (storeBefore != null) java.nio.file.Files.write(storeCache.toPath(), storeBefore);
        else storeCache.delete();
        Class<?> session214 = c("com.sketchware.ai.github.GitHubSession");
        String print = (String) call(session214, "print", "gho_example_token_value");
        check("v2.1.4: a refusal can tell whether the token sent is the one made at sign-in (12 hex digits of its "
                        + "SHA-256; the token itself is never kept outside the Keystore seal)",
                print != null && print.matches("[0-9a-f]{12}") && print.equals(call(session214, "print", "gho_example_token_value"))
                        && !print.equals(call(session214, "print", "gho_other")) && call(session214, "print", (Object) null) == null,
                print);

        // --- v2.1.5: country, follows, followed creators' new apps, GitHub Mobile's page, the JSON power pack
        check("v2.1.5: a country code from a store page (two letters, any case) or nothing",
                "IN".equals(call(store214, "countryCode", " in ")) && call(store214, "countryCode", "IND") == null
                        && call(store214, "countryCode", "India") == null && call(store214, "countryCode", (Object) null) == null,
                call(store214, "countryCode", " in "));
        Object withCountry = neu("com.sketchware.ai.github.PlayStore$App");
        set(withCountry, "owner", "ann");
        set(withCountry, "repo", "SketchwareAI-Timer");
        set(withCountry, "creatorCountry", "IN");
        Object back215 = call(c("com.sketchware.ai.github.PlayStore$App"), "fromJson", call(withCountry, "toJson"));
        check("v2.1.5: the creator's country travels with the store's cached list", "IN".equals(get(back215, "creatorCountry")),
                get(back215, "creatorCountry"));
        String me215 = "Tester215";
        Object followPrefs = call(CTX, "getSharedPreferences", "playstore_follows", 0);
        Object followClear = call(followPrefs, "edit");
        call(followClear, "clear");
        call(followClear, "commit");
        Object neverRead = call(store214, "knownFollowing", CTX, me215, "Ann");
        call(store214, "noteFollowing", CTX, me215, "Ann", true);
        Object afterFollow = call(store214, "knownFollowing", CTX, "tester215", "ANN");
        Object otherAccount215 = call(store214, "knownFollowing", CTX, "someoneElse", "Ann");
        call(store214, "saveFollowing", CTX, me215, java.util.Arrays.asList("Bob", "Cara"));
        Object replaced = call(store214, "knownFollowing", CTX, me215, "ann");
        Object set215 = call(store214, "followedSet", CTX, me215);
        call(store214, "noteFollowing", CTX, me215, "Bob", false);
        Object afterUnfollow = call(store214, "followedSet", CTX, me215);
        // review (LOW): a Follow tapped just now stays when a list read before it arrives; notices after a Follow in the app
        call(store214, "tapFollow", CTX, me215, "Dan", true);
        call(store214, "saveFollowing", CTX, me215, java.util.Arrays.asList("Cara"));
        Object keptTap = call(store214, "followedSet", CTX, me215);
        Object noticesOn = call(store214, "noticesOn", CTX, me215);
        Object noticesOther = call(store214, "noticesOn", CTX, "someoneElse");
        check("v2.1.5 review: a Follow tapped just now survives a list read before it; notifications only after a Follow "
                        + "in the app (per account)",
                new java.util.HashSet<>(java.util.Arrays.asList("cara", "dan")).equals(keptTap)
                        && Boolean.TRUE.equals(noticesOn) && Boolean.FALSE.equals(noticesOther),
                keptTap + " " + noticesOn + " " + noticesOther);
        check("v2.1.5: Follow kept on the phone per account (case doesn't matter): never read = unknown, Follow = "
                        + "Following, GitHub's list replaces it, Unfollow takes the creator off",
                neverRead == null && Boolean.TRUE.equals(afterFollow) && otherAccount215 == null && Boolean.FALSE.equals(replaced)
                        && new java.util.HashSet<>(java.util.Arrays.asList("bob", "cara")).equals(set215)
                        && java.util.Collections.singleton("cara").equals(afterUnfollow),
                neverRead + " " + afterFollow + " " + otherAccount215 + " " + replaced + " " + set215 + " " + afterUnfollow);
        followClear = call(followPrefs, "edit");
        call(followClear, "clear");
        call(followClear, "commit");
        // the store page's publish time decides what is news (review MEDIUM: a backup's push changes "updated" only)
        java.util.function.BiFunction<String, Long, Object> storeApp = (ownerRepo, published) -> {
            try {
                Object a = neu("com.sketchware.ai.github.PlayStore$App");
                set(a, "owner", ownerRepo.substring(0, ownerRepo.indexOf('/')));
                set(a, "repo", ownerRepo.substring(ownerRepo.indexOf('/') + 1));
                set(a, "updated", published);
                set(a, "publishedAt", published);
                return a;
            } catch (Throwable t) {
                throw new RuntimeException(t);
            }
        };
        java.util.Set<String> follows215 = new java.util.HashSet<>(java.util.Arrays.asList("ann"));
        java.util.Map<String, Long> seen215 = new java.util.HashMap<>();
        // first look at 310: A, B and E (E's page couldn't be read: 0)
        List<Object> look1 = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-A", 100L),
                storeApp.apply("Ann/SketchwareAI-B", 300L), storeApp.apply("Ann/SketchwareAI-E", 0L),
                storeApp.apply("Bob/SketchwareAI-C", 500L)));
        @SuppressWarnings("unchecked") List<Object> first215 = (List<Object>) call(store214, "fromFollowed", look1, follows215);
        @SuppressWarnings("unchecked") List<Object> fresh1 = (List<Object>) call(store214, "newFromFollowed", look1, follows215, seen215, 310L);
        // next look at 360: B a new version (400), D new (350), E read now (200: from before the first look, not news)
        List<Object> look2 = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-A", 100L),
                storeApp.apply("Ann/SketchwareAI-B", 400L), storeApp.apply("Ann/SketchwareAI-D", 350L),
                storeApp.apply("Ann/SketchwareAI-E", 200L), storeApp.apply("Bob/SketchwareAI-C", 500L)));
        set(look2.get(1), "versionCode", "5");
        @SuppressWarnings("unchecked") List<Object> fresh2 = (List<Object>) call(store214, "newFromFollowed", look2, follows215, seen215, 360L);
        // a backup pushed Ann's B again (GitHub's time moves, the store page's doesn't); a page not read (0) keeps its record
        List<Object> look2b = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-A", 100L),
                storeApp.apply("Ann/SketchwareAI-B", 400L), storeApp.apply("Ann/SketchwareAI-D", 0L)));
        set(look2b.get(1), "updated", 9_000L);
        set(look2b.get(1), "versionCode", "5");
        @SuppressWarnings("unchecked") List<Object> fresh2b = (List<Object>) call(store214, "newFromFollowed", look2b, follows215, seen215, 370L);
        boolean pushNotNews = fresh2b.isEmpty() && Long.valueOf(350L).equals(seen215.get("ann/sketchwareai-d"));
        // review 2: B published again with the same version 5 (new pictures): not news; then version 6: news
        List<Object> look2c = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-B", 500L)));
        set(look2c.get(0), "versionCode", "5");
        @SuppressWarnings("unchecked") List<Object> sameVersion = (List<Object>) call(store214, "newFromFollowed", look2c, follows215, seen215, 510L);
        List<Object> look2d = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-B", 600L)));
        set(look2d.get(0), "versionCode", "6");
        @SuppressWarnings("unchecked") List<Object> nextVersion = (List<Object>) call(store214, "newFromFollowed", look2d, follows215, seen215, 610L);
        // review 3: an app without a version code published again (D, recorded at 350) isn't news
        List<Object> look2e = new ArrayList<>(java.util.Arrays.asList(storeApp.apply("Ann/SketchwareAI-D", 800L)));
        @SuppressWarnings("unchecked") List<Object> noCode = (List<Object>) call(store214, "newFromFollowed", look2e, follows215, seen215, 810L);
        pushNotNews = pushNotNews && sameVersion.isEmpty() && nextVersion.size() == 1 && noCode.isEmpty()
                && Long.valueOf(310L).equals(seen215.get("c:ann"));
        // Bob followed now: his app from before is not "new"; Ann unfollowed: forgotten
        java.util.Set<String> follows215b = new java.util.HashSet<>(java.util.Arrays.asList("bob"));
        @SuppressWarnings("unchecked") List<Object> fresh3 = (List<Object>) call(store214, "newFromFollowed", look2, follows215b, seen215, 700L);
        boolean annForgotten = true;
        for (String k215 : seen215.keySet()) if (k215.contains("ann")) annForgotten = false;
        check("v2.1.5: followed creators' apps newest first; a creator's first look only records (also a page read "
                        + "later), then a new app or version published to the store is news (a backup's push and a "
                        + "same-version re-publish aren't); a newly followed creator's older apps are not; unfollowed "
                        + "creators forgotten",
                first215.size() == 3 && "SketchwareAI-B".equals(get(first215.get(0), "repo")) && fresh1.isEmpty()
                        && fresh2.size() == 2 && "SketchwareAI-B".equals(get(fresh2.get(0), "repo"))
                        && "SketchwareAI-D".equals(get(fresh2.get(1), "repo")) && fresh3.isEmpty() && annForgotten
                        && seen215.containsKey("c:bob") && pushNotNews,
                first215.size() + " " + fresh1.size() + " " + fresh2.size() + " " + fresh3.size() + " " + seen215);
        Class<?> otp215 = c("com.sketchware.ai.github.OtpAssist");
        Object mobile215 = call(c("com.sketchware.ai.github.OtpAssist$Probe"), "parse", "0|1||0|1");
        Object old215 = call(c("com.sketchware.ai.github.OtpAssist$Probe"), "parse", "1|0||0");
        check("v2.1.5: GitHub Mobile's page known by its address and by the page reader (five parts; v2.1.4's four "
                        + "still read)",
                "mobile".equals(call(otp215, "pageKind", "https", "github.com", "/sessions/two-factor/mobile"))
                        && "two-factor".equals(call(otp215, "pageKind", "https", "github.com", "/sessions/two-factor/app"))
                        && mobile215 != null && Boolean.TRUE.equals(get(mobile215, "mobile"))
                        && Boolean.TRUE.equals(get(mobile215, "sendLink")) && old215 != null
                        && Boolean.FALSE.equals(get(old215, "mobile")) && Boolean.TRUE.equals(get(old215, "codeField"))
                        && call(c("com.sketchware.ai.github.OtpAssist$Probe"), "parse", "1|0||0|1|x") == null,
                call(otp215, "pageKind", "https", "github.com", "/sessions/two-factor/mobile"));
        check("v2.1.5: the window's own sign-in code (4101-C456) is never taken for GitHub's e-mailed code",
                Boolean.TRUE.equals(call(otp215, "isDeviceCode", "4101-C456"))
                        && Boolean.TRUE.equals(call(otp215, "isDeviceCode", " WDJB-MJHT "))
                        && Boolean.FALSE.equals(call(otp215, "isDeviceCode", "340413"))
                        && Boolean.FALSE.equals(call(otp215, "isDeviceCode", "Your code is 4101-C456"))
                        && Boolean.FALSE.equals(call(otp215, "isDeviceCode", (Object) null))
                        && "340413".equals(call(otp215, "codeFrom", "Verification code: 340413")), null);
        String probe215 = (String) get(otp215, "PROBE_SCRIPT");
        check("v2.1.5: the page reader still only reads", !probe215.contains("click(") && !probe215.contains(".value=")
                && probe215.contains("GitHub Mobile"), probe215.length());
        Class<?> json215 = c("com.sketchware.ai.project.JsonCode");
        String[][] jsonBlocks = (String[][]) get(json215, "BLOCKS");
        String helper215 = (String) call(json215, "helperClass", "com.my.app");
        boolean ascii215 = true;
        for (int i = 0; i < helper215.length(); i++) if (helper215.charAt(i) > 126) ascii215 = false;
        boolean guided215 = true;
        for (String[] b : jsonBlocks) {
            Object e = call(c("com.sketchware.ai.ui.BlockGuide"), "entry", b[0]);
            if (e == null || !b[1].equals(get(e, "kind")) || !b[2].contains("SketchJson.")) guided215 = false;
        }
        check("v2.1.5: JSON power pack: 19 blocks, each with its guide in its own shape, calling the generated "
                        + "SketchJson (package filled in, ASCII, Android's org.json, no Gson, no lambda)",
                jsonBlocks.length == 19 && guided215 && helper215.startsWith("package com.my.app;")
                        && helper215.contains("public final class SketchJson") && !helper215.contains("__PACKAGE__")
                        && ascii215 && helper215.contains("import org.json.JSONTokener;") && !helper215.contains("gson")
                        && !helper215.contains("->"),
                jsonBlocks.length + " " + guided215 + " " + ascii215);

        // --- v2.1.6: sign-in code length, signature gate, token hosts, demo order, sign-in prompt, notice switch, links
        Class<?> probe216 = c("com.sketchware.ai.github.OtpAssist$Probe");
        Object eight216 = call(probe216, "parse", "1|0|b***@gmail.com|0|0|8");
        Object six216 = call(probe216, "parse", "1|0||0|0|6");
        Object noField216 = call(probe216, "parse", "0|1||1|0|8");
        Object five216 = call(probe216, "parse", "1|0||0|0");
        check("v2.1.6: the page reader's sixth part is the code length (6 / 8; 0 or a page without a field: not said; "
                        + "anything else refused; five parts still read)",
                eight216 != null && Integer.valueOf(8).equals(get(eight216, "codeLength"))
                        && six216 != null && Integer.valueOf(6).equals(get(six216, "codeLength"))
                        && noField216 != null && Integer.valueOf(0).equals(get(noField216, "codeLength"))
                        && five216 != null && Integer.valueOf(0).equals(get(five216, "codeLength"))
                        && call(probe216, "parse", "1|0||0|0|7") == null && call(probe216, "parse", "1|0||0|0|x") == null,
                eight216 == null ? null : get(eight216, "codeLength"));
        check("v2.1.6: the copied code of the field's length (owner's screenshot: a 6-digit code in the 8-digit field)",
                "12345678".equals(call(otp215, "codeFrom", "Device 482913 · your code is 12345678", 8))
                        && call(otp215, "codeFrom", "482913", 8) == null
                        && "482913".equals(call(otp215, "codeFrom", "482913", 6))
                        && "482913".equals(call(otp215, "codeFrom", "482913", 0))
                        && "12345678".equals(call(otp215, "codeFrom", "1234 5678", 8))
                        && call(otp215, "codeFrom", (Object) null, 8) == null,
                call(otp215, "codeFrom", "Device 482913 · your code is 12345678", 8));
        String fill216 = (String) call(otp215, "fillScript", "123456");
        check("v2.1.6: the fill script refuses another length ('length:8') and never types it",
                fill216.contains("'length:'+need") && fill216.contains("function wanted(") , fill216.length());
        Class<?> guard216 = c("com.sketchware.ai.github.SignatureGuard");
        String release216 = (String) get(guard216, "RELEASE_CERT_SHA256");
        boolean trustedUnread = Boolean.TRUE.equals(call(guard216, "trusted"));
        call(guard216, "setVerdictForTests", Boolean.FALSE);
        boolean untrusted = Boolean.FALSE.equals(call(guard216, "trusted"));
        String refusedOpen = null;
        try {
            call(c("com.sketchware.ai.github.GitHubHttp"), "open", "https://api.github.com/user", "GET", "gho_test");
        } catch (Throwable t) {
            refusedOpen = t.getClass().getSimpleName() + ": " + t.getMessage();
        }
        boolean anonymousStill = true;
        try {
            call(c("com.sketchware.ai.github.GitHubHttp"), "open", "https://api.github.com/users/octocat", "GET", null);
        } catch (Throwable t) {
            anonymousStill = false;
        }
        call(guard216, "setVerdictForTests", (Object) null);
        Object conn216 = call(c("com.sketchware.ai.github.GitHubHttp"), "open", "https://api.github.com/user", "GET", "gho_test");
        String auth216 = (String) call(conn216, "getRequestProperty", "Authorization");
        call(conn216, "disconnect");
        String legacy217 = (String) get(guard216, "LEGACY_CERT_SHA256");
        check("v2.1.7: SignatureGuard: the private release key (29377c7e…, any case) on every Android version, the old "
                        + "test key (a40da80a…) only below Android 9 (v2 only there), another key never; another key "
                        + "refuses every request with the token (anonymous ones go on); not read = never a lock-out",
                "29377c7ef0105b25cc1ed51a281bb8279cb06fe8ed762485863c503081258f7c".equals(release216)
                        && "a40da80a59d170caa950cf15c18c454d47a39b26989d8b640ecd745ba71bf5dc".equals(legacy217)
                        && Boolean.TRUE.equals(call(guard216, "verdict", 35, release216))
                        && Boolean.TRUE.equals(call(guard216, "verdict", 28, release216.toUpperCase()))
                        && Boolean.TRUE.equals(call(guard216, "verdict", 26, release216))
                        && Boolean.TRUE.equals(call(guard216, "verdict", 27, legacy217))
                        && Boolean.FALSE.equals(call(guard216, "verdict", 28, legacy217))
                        && Boolean.FALSE.equals(call(guard216, "verdict", 35, legacy217))
                        && Boolean.FALSE.equals(call(guard216, "verdict", 35, "ab"))
                        && Boolean.FALSE.equals(call(guard216, "verdict", 26, "ab"))
                        && call(guard216, "verdict", 35, (Object) null) == null
                        && trustedUnread && untrusted && refusedOpen != null && refusedOpen.contains("official release key")
                        && anonymousStill && "Bearer gho_test".equals(auth216),
                refusedOpen + " | " + auth216);
        Class<?> http216 = c("com.sketchware.ai.github.GitHubHttp");
        String api216 = (String) call(http216, "api");
        boolean defaults216 = "https://api.github.com".equals(api216);
        check("v2.1.6: the token goes over https to api.github.com / uploads.github.com only",
                !defaults216 || (Boolean.TRUE.equals(call(http216, "tokenAllowed", "https://api.github.com/user"))
                        && Boolean.TRUE.equals(call(http216, "tokenAllowed", "https://uploads.github.com/repos/a/b/releases/1/assets"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "http://api.github.com/user"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "https://api.github.com.evil.example/user"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "https://evil.example/?https://api.github.com/"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "https://api.github.com:8443/user"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "https://objects.githubusercontent.com/x"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", "https://raw.githubusercontent.com/a/b/main/x"))
                        && Boolean.FALSE.equals(call(http216, "tokenAllowed", (Object) null))),
                api216);
        Class<?> demos216 = c("com.sketchware.ai.project.Demos");
        File dataDir216 = new File(sketchware, "data");
        for (String[] m : new String[][]{{"99911", "github", "3"}, {"99912", "githubjson", "1"}, {"99913", "github", "2"}}) {
            call(demos216, "mark", m[0], m[1], Integer.parseInt(m[2]));
        }
        java.util.List<java.util.HashMap<String, Object>> demoList216 = new java.util.ArrayList<>();
        for (String id : new String[]{"99913", "99911", "99912"}) {
            java.util.HashMap<String, Object> p216 = new java.util.HashMap<>();
            p216.put("sc_id", id);
            demoList216.add(p216);
        }
        call(demos216, "sort", demoList216);
        StringBuilder order216 = new StringBuilder();
        for (java.util.HashMap<String, Object> p216 : demoList216) order216.append(p216.get("sc_id")).append(' ');
        String kind216 = (String) call(demos216, "kind", "99912");
        for (String id : new String[]{"99911", "99912", "99913"}) deleteTree(new File(dataDir216, id));
        check("v2.1.6: the GitHub + JSON Live Demo is first in Demo, then the GitHub API Demo's versions newest first",
                "99912 99911 99913 ".equals(order216.toString()) && "githubjson".equals(kind216)
                        && "githubjson".equals(get(c("com.sketchware.ai.project.JsonSample"), "KIND"))
                        && "GitHub + JSON Live Demo".equals(get(c("com.sketchware.ai.project.JsonSample"), "NAME")),
                order216 + kind216);
        Class<?> prompt216 = c("com.sketchware.ai.github.SignInPrompt");
        check("v2.1.6: the sign-in window opens by itself once per refusal (signed in, refused, not asked in this run, "
                        + "closed fewer than three times)",
                Boolean.TRUE.equals(call(prompt216, "shouldAsk", "me", true, "k1", null, 0))
                        && Boolean.TRUE.equals(call(prompt216, "shouldAsk", "me", true, "k2", "k1", 2))
                        && Boolean.FALSE.equals(call(prompt216, "shouldAsk", "me", true, "k1", "k1", 0))
                        && Boolean.FALSE.equals(call(prompt216, "shouldAsk", "me", true, "k1", null, 3))
                        && Boolean.FALSE.equals(call(prompt216, "shouldAsk", "me", false, "k1", null, 0))
                        && Boolean.FALSE.equals(call(prompt216, "shouldAsk", null, true, "k1", null, 0))
                        && Boolean.FALSE.equals(call(prompt216, "shouldAsk", "me", true, null, null, 0)), null);
        call(prompt216, "noteClosed", CTX, "k9");
        call(prompt216, "noteClosed", CTX, "k9");
        int closesK9 = (Integer) call(prompt216, "closes", CTX, "k9");
        call(prompt216, "noteClosed", CTX, "k10");
        int closesK9After = (Integer) call(prompt216, "closes", CTX, "k9");
        int closesK10 = (Integer) call(prompt216, "closes", CTX, "k10");
        check("v2.1.6: closes are counted for that refusal only (a new refusal starts again)",
                closesK9 == 2 && closesK9After == 0 && closesK10 == 1, closesK9 + " " + closesK9After + " " + closesK10);
        Class<?> store216 = c("com.sketchware.ai.github.PlayStore");
        String me216 = "Switch216";
        boolean before216 = Boolean.TRUE.equals(call(store216, "noticesOn", CTX, me216));
        boolean switchDefault = Boolean.TRUE.equals(call(store216, "noticesSwitchOn", CTX, me216));
        call(store216, "tapFollow", CTX, me216, "Erin", true);
        boolean afterFollow216 = Boolean.TRUE.equals(call(store216, "noticesOn", CTX, me216));
        call(store216, "setNoticesSwitch", CTX, "switch216", false);
        boolean off216 = Boolean.FALSE.equals(call(store216, "noticesOn", CTX, me216))
                && Boolean.FALSE.equals(call(store216, "noticesSwitchOn", CTX, me216));
        call(store216, "tapFollow", CTX, me216, "Finn", true);
        boolean stillOff = Boolean.FALSE.equals(call(store216, "noticesOn", CTX, me216));
        call(store216, "setNoticesSwitch", CTX, me216, true);
        boolean backOn = Boolean.TRUE.equals(call(store216, "noticesOn", CTX, me216));
        call(store216, "setNoticesSwitch", CTX, "Other216", true);
        boolean otherOnWithoutFollow = Boolean.TRUE.equals(call(store216, "noticesOn", CTX, "Other216"));
        check("v2.1.6: Settings' switch for follow notifications: on by default, off stays off at a Follow, on again "
                        + "works (also for creators followed on github.com), per account in any case",
                !before216 && switchDefault && afterFollow216 && off216 && stillOff && backOn && otherOnWithoutFollow,
                before216 + " " + switchDefault + " " + afterFollow216 + " " + off216 + " " + stillOff + " " + backOn);
        String links216 = "{\"update_urls\":[\"https://github.com/smartapps000-hub/SketchwareAI/releases/download/v2.1.6/"
                + "Sketchware_AI_v2.1.6.apk\",\"https://evil.example/x.apk\",\"https://github.com/smartapps000-hub/"
                + "SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.6.apk\"],\"update_url\":\"https://github.com/"
                + "smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.6.apk\"}";
        Object linksConfig = call(control, "parse", links216);
        java.util.List<?> urls216 = (java.util.List<?>) get(linksConfig, "updateUrls");
        Object onlyList = call(control, "parse", "{\"update_urls\":[\"https://github.com/smartapps000-hub/SketchwareAI/"
                + "releases/download/v2.1.6/Sketchware_AI_v2.1.6.apk\"]}");
        check("v2.1.6: update links: the Release asset first, the binaries copy after it, other hosts dropped; "
                        + "update_url stays what v2.1.5 reads (a file with only update_urls: its first)",
                urls216.size() == 2 && String.valueOf(urls216.get(0)).contains("/releases/download/v2.1.6/")
                        && String.valueOf(urls216.get(1)).contains("/raw/binaries/apk/")
                        && String.valueOf(get(linksConfig, "updateUrl")).contains("/raw/binaries/apk/")
                        && String.valueOf(get(onlyList, "updateUrl")).contains("/releases/download/v2.1.6/"),
                urls216);
        Object bytes216 = java.lang.reflect.Proxy.newProxyInstance(GitHubTest.class.getClassLoader(),
                new Class<?>[]{c("com.sketchware.ai.github.AppUpdater$Bytes")}, (proxy, method, args) -> null);
        String firstFailure = null;
        File part216 = new File(dataDir216, "update216.part");
        try {
            call(c("com.sketchware.ai.github.AppUpdater"), "downloadFirst", java.util.Arrays.asList(
                    "https://evil.example/a.apk", null, "http://github.com/x.apk"), "00", part216, new boolean[1], bytes216);
        } catch (Throwable t) {
            firstFailure = t.getMessage();
        }
        check("v2.1.6: the updater tries each link and never leaves GitHub's hosts (no file kept)",
                firstFailure != null && firstFailure.contains("leads away from GitHub") && !part216.exists(), firstFailure);

        // --- v2.1.7: sign-in gates, creator links, the course feed, the users counter, update hosts, import links
        Class<?> gate217 = c("com.sketchware.ai.github.SignInGate");
        Class<?> feat217 = c("com.sketchware.ai.github.SignInGate$Feature");
        Object fNew = Enum.valueOf((Class) feat217, "NEW_PROJECT"), fRun = Enum.valueOf((Class) feat217, "RUN"),
                fExp = Enum.valueOf((Class) feat217, "EXPORT"), fLib = Enum.valueOf((Class) feat217, "LIBRARIES"),
                fImp = Enum.valueOf((Class) feat217, "IMPORT");
        check("v2.1.7: sign-in gate rule: the first own project is free (create, Run, Export), a second one asks; demos "
                        + "never ask; libraries / imports always ask; signed in, offline or gates off: never",
                Boolean.FALSE.equals(call(gate217, "needed", fNew, false, true, 0, false, false))
                        && Boolean.TRUE.equals(call(gate217, "needed", fNew, false, true, 1, false, false))
                        && Boolean.FALSE.equals(call(gate217, "needed", fRun, false, true, 3, false, true))
                        && Boolean.TRUE.equals(call(gate217, "needed", fRun, false, true, 3, false, false))
                        && Boolean.FALSE.equals(call(gate217, "needed", fExp, false, true, 3, true, false))
                        && Boolean.TRUE.equals(call(gate217, "needed", fExp, false, true, 3, false, false))
                        && Boolean.TRUE.equals(call(gate217, "needed", fLib, false, true, 0, false, false))
                        && Boolean.TRUE.equals(call(gate217, "needed", fImp, false, true, 0, false, false))
                        && Boolean.FALSE.equals(call(gate217, "needed", fImp, true, true, 0, false, false))
                        && Boolean.FALSE.equals(call(gate217, "needed", fRun, false, false, 5, false, false)), null);
        check("v2.1.7: JSON power pack and GitHub blocks are gated, other blocks not",
                "JSON_BLOCKS".equals(String.valueOf(call(gate217, "blockFeature", "sketchJsonGetText")))
                        && "GITHUB_BLOCKS".equals(String.valueOf(call(gate217, "blockFeature", "gitHubGetUser")))
                        && call(gate217, "blockFeature", "setText") == null && call(gate217, "blockFeature", (Object) null) == null,
                call(gate217, "blockFeature", "sketchJsonGetText"));
        Object gatesOff = call(control, "parse", "{\"gate_after_first_project\": false}");
        Object gatesBad = call(control, "parse", "{\"gate_after_first_project\": \"maybe\"}");
        check("v2.1.7: \"gate_after_first_project\": false switches the gates off (the owner's emergency bypass); missing or "
                        + "unreadable: on",
                Boolean.FALSE.equals(get(gatesOff, "signInGates")) && Boolean.TRUE.equals(get(gatesBad, "signInGates"))
                        && Boolean.TRUE.equals(get(call(control, "parse", "{}"), "signInGates")), null);
        Class<?> creatorK = c("com.sketchware.ai.guide.Creator");
        Object bad217 = call(control, "parse", "{\"youtube_channel_url\":\"https://evil.example/@aitechapp\","
                + "\"whatsapp_channel_url\":\"https://chat.whatsapp.com/AbCdEfGhIjKl\",\"website_url\":\"https://aitechapp.in.evil.example\","
                + "\"install_ping_url\":\"https://evil.example/install.bin\",\"stats_url\":\"http://raw.githubusercontent.com/smartapps000-hub/SketchwareAI/gh-pages/stats.json\","
                + "\"share_url\":\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\",\"youtube_playlist_id\":\"PL x\","
                + "\"youtube_channel_rss_url\":\"https://www.youtube.com/feeds/videos.xml?channel_id=nope\","
                + "\"tutorials\":{\"json\":\"https://youtu.be/abcdefghijk\",\"aab\":\"https://evil.example/v\"}}");
        Object cr = get(bad217, "creator");
        check("v2.1.7: creator links refused by kind (a YouTube link only to YouTube, the WhatsApp row only to a "
                        + "channel, the site only aitechapp.in; v2.1.8: the ping only this repository's release assets, the stats "
                        + "only its raw files over https, the share link only aitechapp.in); a refused link keeps the default "
                        + "or hides its row; a topic's video is used, a refused one isn't",
                "https://www.youtube.com/@aitechapp".equals(get(cr, "channelUrl")) && get(cr, "whatsappChannelUrl") == null
                        && "https://aitechapp.in".equals(get(cr, "websiteUrl"))
                        && get(cr, "installPingUrl") == null && get(cr, "statsUrl") == null
                        && "https://aitechapp.in".equals(get(cr, "shareUrl"))
                        && get(cr, "playlistId") == null && get(cr, "channelRssUrl") == null
                        && "https://youtu.be/abcdefghijk".equals(call(cr, "ownTutorial", "json"))
                        && call(cr, "ownTutorial", "aab") == null
                        && "https://www.youtube.com/@aitechapp?sub_confirmation=1".equals(call(cr, "subscribeUrl")),
                get(cr, "channelUrl"));
        Class<?> tut217 = c("com.sketchware.ai.guide.Tutorials");
        String emptyCourse = "<?xml version=\"1.0\"?><feed xmlns:yt=\"http://www.youtube.com/xml/schemas/2015\" "
                + "xmlns=\"http://www.w3.org/2005/Atom\"><yt:playlistId>PLf1QWi3vk_Qg</yt:playlistId><title>Sketchware AI "
                + "Full Course (2027)</title><published>2026-11-29T03:42:35+00:00</published></feed>";
        String channelFeed = "<feed><title>AiTechApps</title><entry><id>yt:video:aaaaaaaaaaa</id><yt:videoId>aaaaaaaaaaa"
                + "</yt:videoId><title>DBT 3.77 Is Finally Here</title><published>2026-11-27T10:00:00+00:00</published></entry>"
                + "<entry><yt:videoId>bbbbbbbbbbb</yt:videoId><title>Sketchware AI &amp; GitHub: back up in one tap</title>"
                + "<published>2026-11-26T10:00:00+00:00</published></entry></feed>";
        java.util.List<?> noVideo217 = (java.util.List<?>) call(tut217, "parseFeed", emptyCourse);
        java.util.List<?> chan = (java.util.List<?>) call(tut217, "parseFeed", channelFeed);
        java.util.List<?> sw = (java.util.List<?>) call(tut217, "sketchwareOnly", chan);
        long now217 = (Long) call(tut217, "time", "2026-11-29T12:00:00+00:00");
        Object newest217 = call(tut217, "newest", sw, null, null, now217);
        check("v2.1.7: course feed: the empty playlist parses to no video (no card, no crash); the channel fallback "
                        + "keeps only Sketchware titles (entities decoded); newest within 30 days, not after a close / open",
                noVideo217.isEmpty() && chan.size() == 2 && sw.size() == 1 && newest217 != null
                        && "bbbbbbbbbbb".equals(get(newest217, "id"))
                        && "Sketchware AI & GitHub: back up in one tap".equals(get(newest217, "title"))
                        && "https://www.youtube.com/watch?v=bbbbbbbbbbb".equals(call(newest217, "url"))
                        && call(tut217, "newest", sw, "bbbbbbbbbbb", null, now217) == null
                        && call(tut217, "newest", sw, null, "bbbbbbbbbbb", now217) == null
                        && call(tut217, "newest", sw, null, null, now217 + 40L * 86400000L) == null
                        && ((java.util.List<?>) call(tut217, "parseFeed", "<feed><entry><title>x</title></entry>")).isEmpty()
                        && ((java.util.List<?>) call(tut217, "parseFeed", (Object) null)).isEmpty(),
                chan.size() + " " + sw.size());
        String u1 = "https://youtu.be/update11111", u2 = "https://youtu.be/update22222";
        check("v2.1.7: one-time cards don't clash: beginner only on a fresh install (once, with a video); the update "
                        + "video only after an update, once per video (a video already there at install is not news)",
                "beginner".equals(call(tut217, "onboardingCard", true, false, true, u1, null))
                        && call(tut217, "onboardingCard", true, true, true, u1, null) == null
                        && call(tut217, "onboardingCard", true, false, false, u1, null) == null
                        && "update".equals(call(tut217, "onboardingCard", false, false, true, u2, u1))
                        && call(tut217, "onboardingCard", false, false, true, u1, u1) == null
                        && call(tut217, "onboardingCard", false, true, true, null, null) == null, null);
        Class<?> users217 = c("com.sketchware.ai.guide.UsersCounter");
        long[] counts217 = (long[]) call(users217, "parseCount", "{\"total_users\":1234,\"latest_apk_downloads\":567,"
                + "\"latest_version\":\"v2.1.8\",\"updated_at\":\"2026-11-29T14:00:00Z\"}");
        String key218 = (String) call(users217, "deviceKey", "9774d56d682e549c");
        String ping218 = "https://github.com/smartapps000-hub/SketchwareAI/releases/download/app-stats/install.bin";
        long t218 = 10_000_000L;
        check("v2.1.8: GitHub-native counter: the device key is SHA-256(ANDROID_ID + salt) (64 hex, the same every "
                        + "time, never the plain id), the done mark carries 16 of its digits; the ping is due once (on, an "
                        + "address, not done), a failed try waits 30 min; switched off or done: never; stats.json "
                        + "{total_users, latest_apk_downloads} shown as \"1,234 users · 567 APK downloads\"",
                key218 != null && key218.matches("[0-9a-f]{64}") && key218.equals(call(users217, "deviceKey", " 9774d56d682e549c "))
                        && !key218.equals(call(users217, "deviceKey", "9774d56d682e549d"))
                        && call(users217, "deviceKey", "") == null && call(users217, "deviceKey", (Object) null) == null
                        && ("install_ping_done_" + key218.substring(0, 16)).equals(call(users217, "doneKey", key218))
                        && Boolean.TRUE.equals(call(users217, "due", true, ping218, false, 0L, t218))
                        && Boolean.FALSE.equals(call(users217, "due", false, ping218, false, 0L, t218))
                        && Boolean.FALSE.equals(call(users217, "due", true, null, false, 0L, t218))
                        && Boolean.FALSE.equals(call(users217, "due", true, ping218, true, 0L, t218))
                        && Boolean.FALSE.equals(call(users217, "due", true, ping218, false, t218 - 60_000L, t218))
                        && Boolean.TRUE.equals(call(users217, "due", true, ping218, false, t218 - 31 * 60_000L, t218))
                        && counts217[0] == 1234 && counts217[1] == 567
                        && "1,234 users · 567 APK downloads".equals(call(users217, "label", counts217))
                        && "1 user".equals(call(users217, "label", (Object) new long[]{1, -1}))
                        && ((long[]) call(users217, "parseCount", "{\"users\":3}"))[0] == -1
                        && ((long[]) call(users217, "parseCount", "not json"))[0] == -1
                        && "Counting…".equals(call(users217, "label", (Object) new long[]{-1, -1})),
                call(users217, "label", counts217));
        check("v2.1.7: update links: GitHub, a Cloudflare R2 bucket or aitechapp.in (the SHA-256 still decides; "
                        + "without a SHA-256 GitHub links only); anything else refused",
                Boolean.TRUE.equals(call(control, "updateHostAllowed", "release-assets.githubusercontent.com"))
                        && Boolean.TRUE.equals(call(control, "updateHostAllowed", "pub-123.r2.dev"))
                        && Boolean.TRUE.equals(call(control, "updateHostAllowed", "downloads.aitechapp.in"))
                        && Boolean.FALSE.equals(call(control, "updateHostAllowed", "r2.dev"))
                        && Boolean.FALSE.equals(call(control, "updateHostAllowed", "evil.example"))
                        && Boolean.FALSE.equals(call(control, "updateHostAllowed", "aitechapp.in.evil.example"))
                        && "https://pub-123.r2.dev/Sketchware_AI_v2.1.7.apk".equals(call(control, "updateUrl",
                        "https://pub-123.r2.dev/Sketchware_AI_v2.1.7.apk"))
                        && call(control, "updateUrl", "http://pub-123.r2.dev/a.apk") == null
                        && call(control, "updateUrl", "https://github.com/someone-else/x/raw/a.apk") == null
                        && call(control, "updateUrl", "https://evil.example/a.apk") == null
                        && ((java.util.List<?>) get(call(control, "parse", "{\"update_urls\":[\"https://pub-1.r2.dev/a.apk\","
                        + "\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\"]}"), "updateUrls")).size() == 1
                        && ((java.util.List<?>) get(call(control, "parse", "{\"update_urls\":[\"https://pub-1.r2.dev/a.apk\","
                        + "\"https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/x.apk\"],\"update_sha256\":\""
                        + "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef\"}"), "updateUrls")).size() == 2, null);
        Class<?> link217 = c("com.sketchware.ai.github.GitHubLinkActivity");
        check("v2.1.7: aitechapp.in/import links import GitHub links only (?url= or ?repo=), nothing else",
                "https://github.com/octocat/SketchwareAI-Demo".equals(call(link217, "siteLink", "/import", null, "octocat/SketchwareAI-Demo"))
                        && "https://github.com/o/r/blob/main/a.swb".equals(call(link217, "siteLink", "/import",
                        "https://github.com/o/r/blob/main/a.swb", null))
                        && call(link217, "siteLink", "/import", "https://evil.example/a.swb", null) == null
                        && call(link217, "siteLink", "/elsewhere", "https://github.com/o/r", null) == null
                        && call(link217, "siteLink", "/import", null, "../../etc") == null
                        && call(link217, "siteLink", "/import", null, null) == null, null);
        Class<?> settings218 = c("com.sketchware.ai.ui.SettingsActivity");
        String share217 = (String) call(settings218, "shareText", null, "https://aitechapp.in",
                "https://www.youtube.com/@aitechapp", "https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E");
        String share218 = (String) call(settings218, "shareText", "Build apps free! Get it: {url}", "https://aitechapp.in",
                "https://www.youtube.com/@aitechapp", null);
        check("v2.1.8: Share Sketchware AI: the site from app-control (never a raw GitHub file link), YouTube and the "
                        + "WhatsApp channel in one message; the file's own words with {url} replaced",
                share217.contains("\n\nDownload: https://aitechapp.in") && !share217.contains("githubusercontent")
                        && !share217.contains("raw/binaries")
                        && share217.contains("\nTutorials on YouTube: https://www.youtube.com/@aitechapp")
                        && share217.contains("\nWhatsApp channel: https://whatsapp.com/channel/0029Va9o1HZCsU9NCUeaWl0E")
                        && share218.startsWith("Build apps free! Get it: https://aitechapp.in\nTutorials on YouTube:")
                        && !share218.contains("WhatsApp"),
                share217 + " | " + share218);

        // --- v2.1.8: GitHub's 8-hour tokens renewed with their refresh token (owner's report: "Sign in again" ~8 h)
        Class<?> flow218 = c("com.sketchware.ai.github.DeviceFlow");
        Object grant218 = neu("com.sketchware.ai.github.DeviceFlow$Poll");
        call(flow218, "readExpiry", call(c("com.google.gson.JsonParser"), "parseString", "{\"access_token\":\"ghu_a\",\"expires_in\":28800,"
                + "\"refresh_token\":\"ghr_b\",\"refresh_token_expires_in\":15811200,\"token_type\":\"bearer\"}"), grant218);
        Object plain218 = neu("com.sketchware.ai.github.DeviceFlow$Poll");
        call(flow218, "readExpiry", call(c("com.google.gson.JsonParser"), "parseString", "{\"access_token\":\"gho_c\",\"scope\":\"repo\"}"), plain218);
        check("v2.1.8: device flow answer: an expiring token keeps its refresh token and lifetimes (8 h, ~6 months); a "
                        + "token that doesn't expire has none",
                "ghr_b".equals(get(grant218, "refreshToken")) && Long.valueOf(28800).equals(get(grant218, "expiresIn"))
                        && Long.valueOf(15811200).equals(get(grant218, "refreshExpiresIn"))
                        && get(plain218, "refreshToken") == null && Long.valueOf(0).equals(get(plain218, "expiresIn")), null);
        Object prefs218 = call(CTX, "getSharedPreferences", "sketchware_ai_github_test218", 0);
        Object store218 = neu("com.sketchware.ai.github.TokenStore", prefs218, keys, binding);
        long now218 = System.currentTimeMillis();
        call(store218, "saveSession", "ghu_one", "ghr_one", now218 + 8 * 3600_000L, now218 + 180 * 86400_000L, "octo", "583231");
        String sealedRefresh = (String) call(prefs218, "getString", "refresh", null);
        String key1 = (String) call(store218, "sealedKey");
        String readRefresh1 = (String) call(store218, "refreshToken");
        String refreshKey1 = (String) call(store218, "refreshKey");
        boolean wrongKey = call(store218, "renew", "nope", "ghu_two", "ghr_two", now218 + 1L, now218 + 2L) == null;
        Object newKey = call(store218, "renew", refreshKey1, "ghu_two", "ghr_two", now218 + 9 * 3600_000L, now218 + 181 * 86400_000L);
        boolean renewed = newKey != null && newKey.equals(call(store218, "sealedKey"))
                && !refreshKey1.equals(call(store218, "refreshKey"));
        check("v2.1.8: token store: the refresh token sealed like the token (never readable in the file); renew only "
                        + "while the stored sign-in is the one renewed (compare-and-set), then the new pair reads back; "
                        + "the login and user id stay",
                sealedRefresh != null && sealedRefresh.startsWith("v2:") && !sealedRefresh.contains("ghr_one")
                        && "ghr_one".equals(readRefresh1)
                        && wrongKey && renewed && "ghu_two".equals(call(store218, "token"))
                        && "ghr_two".equals(call(store218, "refreshToken"))
                        && Long.valueOf(now218 + 9 * 3600_000L).equals(call(store218, "expiresAt"))
                        && "octo".equals(call(store218, "login")) && "583231".equals(call(store218, "userId"))
                        && !key1.equals(call(store218, "sealedKey")), call(store218, "refreshToken"));
        String refreshKey2 = (String) call(store218, "refreshKey");
        call(store218, "dropRefresh", refreshKey1);
        boolean keptAfterStaleDrop = Boolean.TRUE.equals(call(store218, "hasRefreshToken"));
        call(store218, "dropRefresh", refreshKey2);
        boolean dropped = Boolean.FALSE.equals(call(store218, "hasRefreshToken")) && "ghu_two".equals(call(store218, "token"));
        call(store218, "saveSession", "ghu_three", "ghr_three", now218 + 1000L, now218 + 2000L, "octo", "583231");
        call(store218, "save", "gho_plain", "octo", "583231");
        boolean plainSave = Boolean.FALSE.equals(call(store218, "hasRefreshToken")) && Long.valueOf(0).equals(call(store218, "expiresAt"));
        call(store218, "saveSession", "ghu_four", "ghr_four", now218 + 1000L, now218 + 2000L, "octo", "583231");
        call(store218, "clear");
        boolean cleared = call(prefs218, "getString", "refresh", null) == null && Long.valueOf(0).equals(call(store218, "expiresAt"))
                && call(store218, "refreshToken") == null;
        check("v2.1.8: a refused refresh token is forgotten only for the sign-in it belonged to; a plain save (a "
                        + "token that doesn't expire) leaves no refresh token; Sign out removes it with the token",
                keptAfterStaleDrop && dropped && plainSave && cleared, null);
        Class<?> refresher = c("com.sketchware.ai.github.TokenRefresher");
        long hour = 3600_000L;
        check("v2.1.8: renewal due only as the 8-hour token runs out (2 minutes ahead at most: a refresh ends the old "
                        + "token, which a screen may still be using) and after; never for a token that doesn't expire; only "
                        + "GitHub's own refresh-token errors count as refused (5xx / no JSON: later)",
                Boolean.FALSE.equals(call(refresher, "due", 0L, now218))
                        && Boolean.FALSE.equals(call(refresher, "due", now218 + 2 * hour, now218))
                        && Boolean.FALSE.equals(call(refresher, "due", now218 + 10 * 60_000L, now218))
                        && Boolean.TRUE.equals(call(refresher, "due", now218 + 60_000L, now218))
                        && Boolean.TRUE.equals(call(refresher, "due", now218 - 5 * hour, now218))
                        && Boolean.TRUE.equals(call(refresher, "refreshRefused", errorPoll("bad_refresh_token")))
                        && Boolean.TRUE.equals(call(refresher, "refreshRefused", errorPoll("incorrect_client_credentials")))
                        && Boolean.FALSE.equals(call(refresher, "refreshRefused", errorPoll(null)))
                        && Boolean.FALSE.equals(call(refresher, "refreshRefused", errorPoll("slow_down")))
                        // third review (M3): any other OAuth error GitHub sends is a refusal, never "wait for ever"
                        && Boolean.TRUE.equals(call(refresher, "refreshRefused", errorPoll("unsupported_grant_type"))), null);
        // the whole renewal on the app's own store (software key in place of the Keystore), GitHub's answers stubbed
        Class<?> storeK = c("com.sketchware.ai.github.TokenStore");
        set(storeK, "keysForTests", keys);
        set(storeK, "bindingForTests", binding);
        set(refresher, "anyThreadForTests", true);
        Object appStore = call(storeK, "get", CTX);
        int[] asked = {0};
        String[] answer = {"renew"};
        Object network = proxy("com.sketchware.ai.github.TokenRefresher$Network", (m, a) -> {
            asked[0]++;
            try {
                Object p = neu("com.sketchware.ai.github.DeviceFlow$Poll");
                if ("renew".equals(answer[0])) {
                    if (!"ghr_app1".equals(a[1]) && !"ghr_app2".equals(a[1])) throw new IllegalStateException("old refresh " + a[1]);
                    set(p, "token", "ghu_app" + asked[0]);
                    set(p, "refreshToken", "ghr_app" + (asked[0] + 1));
                    set(p, "expiresIn", 28800L);
                    set(p, "refreshExpiresIn", 15811200L);
                    set(p, "httpCode", 200);
                } else if ("busy".equals(answer[0])) {
                    set(p, "httpCode", 502);
                } else {
                    set(p, "httpCode", 200);
                    set(p, "error", "bad_refresh_token");
                }
                return p;
            } catch (Throwable t) {
                sneaky(t);
                return null;
            }
        });
        set(refresher, "networkForTests", network);
        set(refresher, "lastFailedAt", 0L);
        long t0 = System.currentTimeMillis();
        call(appStore, "saveSession", "ghu_app0", "ghr_app1", t0 + 4 * hour, t0 + 100 * 86400_000L, "octo", "583231");
        Object notYet = call(refresher, "renewIfDue", CTX);
        call(appStore, "saveSession", "ghu_app0", "ghr_app1", t0 + 60_000L, t0 + 100 * 86400_000L, "octo", "583231");
        Object soon = call(refresher, "renewIfDue", CTX);
        boolean newPair = "ghu_app1".equals(call(appStore, "token")) && "ghr_app2".equals(call(appStore, "refreshToken"))
                && (Long) call(appStore, "expiresAt") > t0 + 7 * hour;
        check("v2.1.8: renewIfDue: nothing while the token has hours left; a minute before it runs out the refresh "
                        + "token is sent once (on the renewal thread) and the new pair (token, refresh token, 8 h) is saved",
                "NOT_NEEDED".equals(String.valueOf(notYet)) && "RENEWED".equals(String.valueOf(soon)) && asked[0] == 1 && newPair,
                notYet + " " + soon + " " + asked[0] + " " + call(appStore, "token"));
        // a 401 on the renewed sign-in: one renewal, no refusal mark; a request that used the old sealed key: "already renewed"
        Class<?> session218 = c("com.sketchware.ai.github.GitHubSession");
        String sealedA = (String) call(appStore, "sealedKey");
        Object marked218 = call(session218, "markRefused", CTX, "GitHub didn't accept the saved sign-in.", sealedA);
        boolean afterRefusal = Boolean.FALSE.equals(marked218) && asked[0] == 2 && "ghu_app2".equals(call(appStore, "token"))
                && Boolean.FALSE.equals(call(session218, "isRefused", CTX));
        boolean staleKey = Boolean.TRUE.equals(call(refresher, "renewAfterRefusal", CTX, sealedA)) && asked[0] == 2;
        check("v2.1.8: a 401 renews the token instead of marking the sign-in refused (no \"Sign in again\"); a second "
                        + "401 from a request that used the old token sees it already renewed (GitHub asked once)",
                afterRefusal && staleKey, marked218 + " " + asked[0]);
        answer[0] = "busy";
        set(refresher, "lastFailedAt", 0L);
        Object busy218 = call(refresher, "renewAfterRefusal", CTX, call(appStore, "sealedKey"));
        boolean busyKept = Boolean.TRUE.equals(call(appStore, "hasRefreshToken"));
        // second review (M1): a 401 whose renewal gets no answer marks nothing (no "Sign in again", no window)
        Object busyMark = call(session218, "markRefused", CTX, "GitHub didn't accept the saved sign-in.", call(appStore, "sealedKey"));
        busyKept &= Boolean.FALSE.equals(busyMark) && Boolean.FALSE.equals(call(session218, "isRefused", CTX));
        answer[0] = "dead";
        String sealedB = (String) call(appStore, "sealedKey");
        Object dead = call(session218, "markRefused", CTX, "GitHub didn't accept the saved sign-in.", sealedB);
        check("v2.1.8: GitHub busy (502): no renewal, nothing marked (a 401 then waits), the refresh token kept for later; GitHub refusing the refresh "
                        + "token: forgotten, and only then the sign-in is marked refused (Sign in again)",
                Boolean.FALSE.equals(busy218) && busyKept && Boolean.TRUE.equals(dead)
                        && Boolean.FALSE.equals(call(appStore, "hasRefreshToken"))
                        && Boolean.TRUE.equals(call(session218, "isRefused", CTX)), busy218 + " " + dead);
        call(appStore, "clear");
        set(refresher, "networkForTests", null);
        set(refresher, "anyThreadForTests", false);
        set(storeK, "keysForTests", null);
        set(storeK, "bindingForTests", null);
        Object cleanPrefs = call(call(CTX, "getSharedPreferences", "sketchware_ai_github", 0), "edit");
        call(cleanPrefs, "remove", "refused");
        call(cleanPrefs, "remove", "refused_note");
        call(cleanPrefs, "commit");

        // --- v2.1.8: welcome sheet rule: once, signed out, only while signing in can work, never over another window
        Class<?> welcome = c("com.sketchware.ai.github.WelcomeSignIn");
        check("v2.1.8: welcome sign-in sheet: shown once to a signed-out user while sign-in can work; never when "
                        + "already shown, signed in, offline / untrusted, or with another window over Home",
                Boolean.TRUE.equals(call(welcome, "shouldShow", false, false, true, false))
                        && Boolean.FALSE.equals(call(welcome, "shouldShow", true, false, true, false))
                        && Boolean.FALSE.equals(call(welcome, "shouldShow", false, true, true, false))
                        && Boolean.FALSE.equals(call(welcome, "shouldShow", false, false, false, false))
                        && Boolean.FALSE.equals(call(welcome, "shouldShow", false, false, true, true)), null);
        // --- v2.1.8 (first review, M1 / L7): the kind of token GitHub gave is on the account card; v2.1.7's "No thanks"
        Object kindPrefs = call(call(CTX, "getSharedPreferences", "sketchware_ai_github", 0), "edit");
        call(kindPrefs, "putString", "token", "v2:AAAA:BBBB");
        call(kindPrefs, "putString", "login", "octo");
        call(kindPrefs, "putString", "user_id", "583231");
        call(kindPrefs, "putString", "refresh", "v2:CCCC:DDDD");
        call(kindPrefs, "commit");
        call(session218, "noteTokenKind", CTX, "octo", 28800L, true);
        int expiringKind = (Integer) get(call(session218, "profile", CTX), "tokenKind");
        // second review (L5): without a kept refresh token the card never says "renewed by itself"
        call(call(call(call(CTX, "getSharedPreferences", "sketchware_ai_github", 0), "edit"), "remove", "refresh"), "commit");
        int unrenewableKind = (Integer) get(call(session218, "profile", CTX), "tokenKind");
        call(session218, "noteTokenKind", CTX, "octo", 0L, false);
        int plainKind = (Integer) get(call(session218, "profile", CTX), "tokenKind");
        Object usersPrefs = call(CTX, "getSharedPreferences", "sketchware_ai_users", 0);
        call(call(call(usersPrefs, "edit"), "clear"), "commit");
        boolean countedByDefault = Boolean.TRUE.equals(call(users217, "enabled", CTX));
        call(call(call(usersPrefs, "edit"), "putBoolean", "consent", false), "commit");
        boolean oldNoKept = Boolean.FALSE.equals(call(users217, "enabled", CTX));
        call(users217, "setEnabled", CTX, false);
        boolean switchWins = Boolean.FALSE.equals(call(users217, "enabled", CTX));
        call(call(call(usersPrefs, "edit"), "clear"), "commit");
        Object kindClean = call(call(CTX, "getSharedPreferences", "sketchware_ai_github", 0), "edit");
        call(kindClean, "clear");
        call(kindClean, "commit");
        check("v2.1.8: the account card knows the kind of sign-in GitHub gave (8-hour or never expiring); the counter is "
                        + "on by default, a v2.1.7 \"No thanks\" is kept, the Settings switch wins",
                expiringKind == 2 && unrenewableKind == 3 && plainKind == 1 && countedByDefault && oldNoKept && switchWins,
                expiringKind + " " + unrenewableKind + " " + plainKind + " " + countedByDefault + " " + oldNoKept + " " + switchWins);
        Object gateWords = c("com.sketchware.ai.github.SignInGate$Feature").getEnumConstants()[3];
        check("v2.1.8: gate words say \"100% free\" and \"advanced feature\" (never \"pro\")",
                String.valueOf(get(gateWords, "why")).contains("advanced feature")
                        && String.valueOf(get(gateWords, "why")).contains("100% free")
                        && !String.valueOf(get(gateWords, "why")).contains("pro feature"), get(gateWords, "why"));

        // --- a .swb with an entry outside its folder is refused
        File evilZip = new File(swb.getParentFile(), "evil.swb");
        try (java.util.zip.ZipOutputStream z = new java.util.zip.ZipOutputStream(new java.io.FileOutputStream(evilZip))) {
            z.putNextEntry(new java.util.zip.ZipEntry("../evil-outside.txt"));
            z.write(1);
            z.closeEntry();
        }
        File into = new File(swb.getParentFile(), "evil-into");
        boolean unzipped = (Boolean) call(c("mod.hey.studios.project.backup.BackupFactory"), "unzip", evilZip, into);
        check("zip entry ../ refused", !unzipped && !new File(swb.getParentFile(), "evil-outside.txt").exists(), unzipped);

        // clean up the restored project
        for (String folder : new String[]{"data", "bak", "mysc", "mysc/list", "resources/images", "resources/icons",
                "resources/fonts", "resources/sounds"}) {
            deleteTree(new File(sketchware, folder + "/" + freeId));
        }
        deleteTree(leftover);
        deleteTree(into);
        evilZip.delete();
        swb.delete();
        OUT.println("GITHUBTEST " + ok + "/" + total + (ok == total ? " ok" : " FAILED"));
    }

    static Object errorPoll(String error) throws Throwable {
        Object p = neu("com.sketchware.ai.github.DeviceFlow$Poll");
        set(p, "error", error);
        set(p, "httpCode", error == null ? 502 : 200);
        return p;
    }

    static File BackupFactoryDir() throws Throwable {
        return new File((String) call(c("mod.hey.studios.project.backup.BackupFactory"), "getBackupDir"));
    }

    static void writeText(File f, String text) throws Exception {
        f.getParentFile().mkdirs();
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) {
            out.write(text.getBytes("UTF-8"));
        }
    }

    static String readText(File f) {
        try {
            return new String(java.nio.file.Files.readAllBytes(f.toPath()), "UTF-8");
        } catch (Exception e) {
            return String.valueOf(e);
        }
    }

    static void deleteTree(File f) {
        File[] children = f.listFiles();
        if (children != null) for (File child : children) deleteTree(child);
        f.delete();
    }
}
