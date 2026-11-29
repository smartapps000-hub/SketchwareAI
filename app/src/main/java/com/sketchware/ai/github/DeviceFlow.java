package com.sketchware.ai.github;

import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * v1.9.8: GitHub sign-in with the OAuth Device Flow: the app shows a one-time code, the user enters it at
 * github.com/login/device in any browser, the app asks GitHub for the token until it is approved. Only the OAuth app's
 * public Client ID is used; no client secret exists in the app.
 * <p>
 * A browser redirect with PKCE was the first plan; GitHub's token endpoint still requires the client secret for that
 * flow (docs.github.com "Authorizing OAuth apps", read 12 Nov 2026), so it can't be done without one. The Device Flow
 * needs only the Client ID and "Enable Device Flow" ticked in the OAuth app's settings.
 */
public final class DeviceFlow {

    /**
     * What cloud backup needs: a private repository of the user's (GitHub's OAuth scopes can't narrow it further);
     * v2.0.0 adds {@code user:email} (read-only) for the primary e-mail shown on the drawer's account card. v2.1.3 adds
     * {@code user:follow} (follow / unfollow accounts only) for the Play Store's Follow pill; GitHub shows it on its
     * authorization page.
     */
    public static final String SCOPE = "repo user:email user:follow";

    private DeviceFlow() {
    }

    public static final class Code {
        public String deviceCode;
        public String userCode;
        public String verificationUri;
        /** The page with the code already filled in, when GitHub sends one (https://github.com/... only). */
        public String verificationUriComplete;
        public int expiresIn;
        public int interval;
        /** v1.9.9: when the code stops working (System.currentTimeMillis()), kept with a sign-in that is resumed. */
        public long expiresAt;
    }

    public interface Waiting {
        /** True to stop waiting. */
        boolean cancelled();

        /** Waits up to {@code millis} (less when the caller wants an early check, e.g. the app came back). */
        void sleep(long millis) throws InterruptedException;

        /** v1.9.9: a check failed on the network; waiting goes on (Android cuts the network of background apps). */
        default void networkTrouble(IOException e) {
        }
    }

    /** One answer of the token endpoint. */
    public static final class Poll {
        public String token;
        /**
         * v2.1.8: an OAuth app with expiring user tokens (GitHub's optional feature) answers with an access token that
         * lasts {@link #expiresIn} seconds (28800 = 8 hours) and a refresh token for {@link #refreshExpiresIn} seconds
         * (about six months). 0 / null: a token that doesn't expire.
         */
        public String refreshToken;
        public long expiresIn;
        public long refreshExpiresIn;
        public String error;
        public String description;
        public int interval;
        public int httpCode;
        /** v2.0.1: GitHub's Retry-After in seconds, or -1. */
        public int retryAfter = -1;
    }

    /** v2.0.3: hears each try of the code request after the first (on the sign-in thread). */
    public interface Tries {
        void retrying(int attempt, int of, Exception last);
    }

    /** v2.0.3: the code request's short timeouts and its pauses between tries (tests make the pauses short). */
    static int startConnectMillis = 10_000;
    static int startReadMillis = 15_000;
    static long[] startPauses = {1500, 4000};

    /** Step 1: a device code and the code the user types on github.com. */
    public static Code start(String clientId, String scope) throws IOException, GitHubException {
        return start(clientId, scope, null);
    }

    /**
     * Step 1. v2.0.3 (owner's 15 Nov phone test: "Getting a sign-in code…" for minutes): short timeouts (10 s to connect,
     * 15 s for the answer) and up to three tries when the network drops the request or GitHub answers with a server
     * error; a request that never got an answer made no code, so asking again is safe.
     */
    public static Code start(String clientId, String scope, Tries tries) throws IOException, GitHubException {
        if (clientId == null || clientId.trim().isEmpty()) {
            throw new GitHubException("no_client_id", "No OAuth Client ID is set for GitHub sign-in.");
        }
        Map<String, String> form = new LinkedHashMap<>();
        form.put("client_id", clientId.trim());
        form.put("scope", scope);
        GitHubHttp.Response r = null;
        int attempts = startPauses.length + 1;
        for (int attempt = 1; ; attempt++) {
            Exception last;
            try {
                r = GitHubHttp.postForm("/login/device/code", form, startConnectMillis, startReadMillis);
                if (r.code < 500 || attempt >= attempts) break;
                last = new IOException("GitHub answered HTTP " + r.code);
            } catch (IOException e) {
                if (attempt >= attempts) throw e;
                last = e;
            }
            if (tries != null) tries.retrying(attempt + 1, attempts, last);
            try {
                Thread.sleep(startPauses[attempt - 1]);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new java.io.InterruptedIOException("Stopped while asking for a code");
            }
        }
        JsonObject json = parse(r.body);
        String error = string(json, "error");
        if (error != null || !r.ok()) throw failure(error == null ? "http_" + r.code : error, string(json, "error_description"));
        Code code = new Code();
        code.deviceCode = string(json, "device_code");
        code.userCode = string(json, "user_code");
        code.verificationUri = string(json, "verification_uri");
        code.expiresIn = integer(json, "expires_in", 900);
        code.interval = Math.max(5, integer(json, "interval", 5));
        code.expiresAt = System.currentTimeMillis() + code.expiresIn * 1000L;
        if (code.deviceCode == null || code.userCode == null) throw failure("bad_answer", "GitHub's answer had no code.");
        if (code.verificationUri == null || !code.verificationUri.startsWith("https://github.com/")) {
            code.verificationUri = GitHubHttp.DEFAULT_WEB + "/login/device";
        }
        String complete = string(json, "verification_uri_complete");
        code.verificationUriComplete = complete != null && complete.startsWith("https://github.com/") ? complete : null;
        return code;
    }

    /** Step 3, once: asks GitHub whether the user approved the code. */
    public static Poll poll(String clientId, String deviceCode) throws IOException {
        Map<String, String> form = new LinkedHashMap<>();
        form.put("client_id", clientId.trim());
        form.put("device_code", deviceCode);
        form.put("grant_type", "urn:ietf:params:oauth:grant-type:device_code");
        GitHubHttp.Response r = GitHubHttp.postForm("/login/oauth/access_token", form);
        JsonObject json = parse(r.body);
        Poll p = new Poll();
        p.httpCode = r.code;
        p.retryAfter = r.retryAfter;
        p.token = string(json, "access_token");
        if (p.token != null && p.token.isEmpty()) p.token = null;
        readExpiry(json, p);
        p.error = string(json, "error");
        p.description = string(json, "error_description");
        p.interval = integer(json, "interval", 0);
        return p;
    }

    /**
     * Step 3: asks for the token every {@code interval} seconds (more after "slow_down") until the user approved,
     * denied, the code expired or {@code waiting} says stop. Returns the access token.
     * <p>
     * v1.9.9: a check that fails on the network (or a GitHub server error) doesn't end the sign-in: Android 15 cuts the
     * network of an app in the background while the user approves in the browser, and v1.9.8 gave up on the first such
     * failure, after GitHub had already said "you're all set". It goes on until the code expires.
     */
    public static String waitForToken(String clientId, Code code, Waiting waiting) throws IOException, GitHubException {
        return waitForGrant(clientId, code, waiting).token;
    }

    /** v2.1.8: as {@link #waitForToken}, with the refresh token and expiry of an expiring token. */
    public static Poll waitForGrant(String clientId, Code code, Waiting waiting) throws IOException, GitHubException {
        long deadline = code.expiresAt > 0 ? code.expiresAt : System.currentTimeMillis() + code.expiresIn * 1000L;
        int interval = Math.max(1, code.interval);
        while (true) {
            try {
                waiting.sleep(interval * 1000L);
            } catch (InterruptedException e) {
                throw new GitHubException("cancelled", "Sign-in was stopped.");
            }
            if (waiting.cancelled()) throw new GitHubException("cancelled", "Sign-in was stopped.");
            if (System.currentTimeMillis() > deadline) throw failure("expired_token", null);
            Poll p;
            try {
                p = poll(clientId, code.deviceCode);
            } catch (IOException e) {
                waiting.networkTrouble(e);
                continue;
            }
            if (p.token != null) return p;
            if ("authorization_pending".equals(p.error)) continue;
            if ("slow_down".equals(p.error)) {
                interval = Math.max(interval + 5, p.interval);
                continue;
            }
            if (p.error == null && (p.httpCode >= 500 || p.httpCode == 429)) {
                waiting.networkTrouble(new IOException("GitHub answered HTTP " + p.httpCode));
                // v2.0.1: "too many requests" while waiting: ask less often from now on (never gives up the code)
                if (p.httpCode == 429) interval = Math.min(60, Math.max(interval + 5, p.retryAfter));
                continue;
            }
            throw failure(p.error == null ? "http_" + p.httpCode : p.error, p.description);
        }
    }

    /**
     * v2.1.8 (owner's report: signed out with "Try again" about 8 hours after signing in): renews an expiring token with
     * its refresh token. A token made by the device flow is renewed without a client secret (GitHub's documented rule
     * for device-flow tokens); no secret is ever in the app. The answer has a new access token and a new refresh token
     * (the old pair stops working), or {@code error} ("bad_refresh_token": expired or already used).
     */
    public static Poll refresh(String clientId, String refreshToken) throws IOException {
        Map<String, String> form = new LinkedHashMap<>();
        form.put("client_id", clientId.trim());
        form.put("grant_type", "refresh_token");
        form.put("refresh_token", refreshToken);
        // first review (L1): short timeouts (a hung renewal must not hold the next one for minutes)
        GitHubHttp.Response r = GitHubHttp.postForm("/login/oauth/access_token", form, 15_000, 20_000);
        JsonObject json = parse(r.body);
        Poll p = new Poll();
        p.httpCode = r.code;
        p.retryAfter = r.retryAfter;
        p.token = string(json, "access_token");
        if (p.token != null && p.token.isEmpty()) p.token = null;
        readExpiry(json, p);
        p.error = string(json, "error");
        p.description = string(json, "error_description");
        return p;
    }

    /** v2.1.8: the refresh token and lifetimes of an expiring token (pure, for the tests). */
    static void readExpiry(JsonObject json, Poll p) {
        String refresh = string(json, "refresh_token");
        p.refreshToken = refresh == null || refresh.isEmpty() ? null : refresh;
        p.expiresIn = Math.max(0, integer(json, "expires_in", 0));
        p.refreshExpiresIn = Math.max(0, integer(json, "refresh_token_expires_in", 0));
    }

    /** The user's message for an error code of the Device Flow. */
    static GitHubException failure(String error, String description) {
        String text;
        switch (error) {
            case "device_flow_disabled":
                text = "Device sign-in is switched off for this OAuth app. On github.com open Settings > Developer "
                        + "settings > OAuth Apps > the app, tick \"Enable Device Flow\" and save.";
                break;
            case "incorrect_client_credentials":
            case "http_404":
                text = "GitHub doesn't know this Client ID. Copy it again from the OAuth app's page on github.com.";
                break;
            case "access_denied":
                text = "Sign-in was cancelled on GitHub.";
                break;
            case "http_429":
            case "rate_limited":
                text = "GitHub got too many sign-in requests from this network. Wait a minute, then try again.";
                break;
            case "expired_token":
            case "token_expired":
                text = "The code expired before it was entered. Start again.";
                break;
            case "unsupported_grant_type":
            case "incorrect_device_code":
                text = "GitHub refused the sign-in request (" + error + "). Start again.";
                break;
            default:
                text = "GitHub sign-in failed (" + error + (description == null ? "" : ": " + description) + ").";
        }
        return new GitHubException(error, text);
    }

    static JsonObject parse(String body) {
        try {
            JsonElement e = JsonParser.parseString(body == null || body.isEmpty() ? "{}" : body);
            return e.isJsonObject() ? e.getAsJsonObject() : new JsonObject();
        } catch (RuntimeException e) {
            return new JsonObject();
        }
    }

    static String string(JsonObject json, String name) {
        JsonElement e = json.get(name);
        return e == null || e.isJsonNull() || !e.isJsonPrimitive() ? null : e.getAsString();
    }

    static int integer(JsonObject json, String name, int fallback) {
        try {
            JsonElement e = json.get(name);
            return e == null || e.isJsonNull() ? fallback : e.getAsInt();
        } catch (RuntimeException e) {
            return fallback;
        }
    }
}
