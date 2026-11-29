package com.sketchware.ai.github;

import android.content.Context;
import android.os.Looper;

import java.io.IOException;

import mod.jbk.util.LogUtil;

/**
 * v2.1.8 (owner's 29 Nov report: "Sign in again / Try again" about 8 hours after every sign-in): GitHub's OAuth apps can
 * issue user tokens that expire after 8 hours, with a refresh token that lasts about six months. Until v2.1.7 the app
 * kept only the access token, so the first request after 8 hours got 401 and the card said "Sign in again". Now:
 * <ul>
 *   <li>{@link #renewIfDue} before the token runs out (an hour ahead) and after it ran out: at start / back to the
 *   front, before a backup or import job, before the 6-hour re-check;</li>
 *   <li>{@link #renewAfterRefusal} when GitHub answers 401 anyway (the phone's clock, a renewal that couldn't run):
 *   one renewal, and only when it fails is the sign-in marked refused.</li>
 * </ul>
 * The refresh request needs only the public Client ID (GitHub's rule for tokens made by the device flow); no secret is
 * in the app. GitHub answers a refresh with a new token AND a new refresh token (the old pair stops working), so one
 * renewal at a time ({@link #LOCK}) and the new pair is saved only while the stored sign-in is the one renewed
 * ({@link TokenStore#renew}). Never on the main thread. Tokens that don't expire (no refresh token saved) are left
 * as they are.
 */
public final class TokenRefresher {

    /** Renewed this long before the saved expiry. */
    static final long AHEAD_MS = 60L * 60 * 1000;
    /** After a failed renewal (no network, GitHub busy), the next try waits this long (a 401 path still tries). */
    static final long RETRY_MS = 2L * 60 * 1000;

    private static final Object LOCK = new Object();
    private static volatile long lastFailedAt;
    /** For the tests: answers instead of GitHub. */
    static volatile Network networkForTests;

    interface Network {
        DeviceFlow.Poll refresh(String clientId, String refreshToken) throws IOException;
    }

    private TokenRefresher() {
    }

    /** For the harness (its Looper stand-in always says "main"): run as on a worker thread. */
    static volatile boolean anyThreadForTests;

    static boolean onMain() {
        return !anyThreadForTests && Looper.myLooper() == Looper.getMainLooper();
    }

    /** The renewal is due: the token expires (or expired) within {@link #AHEAD_MS}. Pure, for the tests. */
    static boolean due(long expiresAt, long now) {
        return expiresAt > 0 && now >= expiresAt - AHEAD_MS;
    }

    /** What happened. */
    enum Outcome {
        /** Nothing to do: no sign-in, a token that doesn't expire, not due yet, or waiting after a failed try. */
        NOT_NEEDED,
        /** A new token is saved (or another thread saved one meanwhile). */
        RENEWED,
        /** No answer (network, GitHub busy): the saved pair stays, tried again later. */
        TRY_LATER,
        /** GitHub refused the refresh token (expired / used / access revoked): only a new sign-in helps. */
        REFUSED
    }

    /** In the background (start, resume, before a job): renews when due. Off the main thread; else does nothing. */
    public static Outcome renewIfDue(Context context) {
        if (onMain()) return Outcome.NOT_NEEDED;
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        TokenStore store = TokenStore.get(app);
        if (store.login() == null || !store.hasRefreshToken()) return Outcome.NOT_NEEDED;
        long now = System.currentTimeMillis();
        if (!due(store.expiresAt(), now)) return Outcome.NOT_NEEDED;
        if (now - lastFailedAt < RETRY_MS && now >= lastFailedAt) return Outcome.NOT_NEEDED;
        return renew(app, store.sealedKey(), "expires");
    }

    /** {@link #renewIfDue} on its own thread (from the main thread: app start, back to the front). */
    public static void renewIfDueAsync(Context context) {
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        TokenStore store = TokenStore.get(app);
        if (store.login() == null || !store.hasRefreshToken() || !due(store.expiresAt(), System.currentTimeMillis())) {
            return;
        }
        Thread t = new Thread(() -> {
            try {
                renewIfDue(app);
            } catch (RuntimeException e) {
                LogUtil.e("TokenRefresher", "Renewal failed", e);
            }
        }, "TokenRefresher");
        t.setDaemon(true);
        t.start();
    }

    /**
     * GitHub answered 401 for the sign-in sealed as {@code sealedKey}: true when a usable sign-in is saved now (renewed
     * here, or by another thread / a new sign-in meanwhile), so the request can simply run again. Off the main thread.
     */
    public static boolean renewAfterRefusal(Context context, String sealedKey) {
        if (onMain()) return false;
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        TokenStore store = TokenStore.get(app);
        if (store.login() == null) return false;
        if (sealedKey != null && !sealedKey.equals(store.sealedKey())) return true;
        if (!store.hasRefreshToken()) return false;
        return renew(app, sealedKey, "refused") == Outcome.RENEWED;
    }

    private static Outcome renew(Context app, String sealedKey, String why) {
        synchronized (LOCK) {
            TokenStore store = TokenStore.get(app);
            // another thread renewed (or a new sign-in / sign-out happened) while this one waited
            if (sealedKey == null || !sealedKey.equals(store.sealedKey())) {
                return store.login() != null ? Outcome.RENEWED : Outcome.NOT_NEEDED;
            }
            String refresh = store.refreshToken();
            if (refresh == null) {
                lastFailedAt = System.currentTimeMillis();
                return store.hasRefreshToken() ? Outcome.TRY_LATER : Outcome.NOT_NEEDED;
            }
            long refreshEnds = store.refreshExpiresAt();
            if (refreshEnds > 0 && System.currentTimeMillis() > refreshEnds) {
                store.dropRefresh(sealedKey);
                SessionLog.record(app, "token_refresh_refused", "@" + store.login() + ": the six-month refresh token "
                        + "ran out");
                return Outcome.REFUSED;
            }
            String clientId = clientId(app);
            if (clientId == null && networkForTests == null) return Outcome.TRY_LATER;
            DeviceFlow.Poll p;
            try {
                Network net = networkForTests;
                p = net != null ? net.refresh(clientId, refresh) : DeviceFlow.refresh(clientId, refresh);
            } catch (IOException e) {
                lastFailedAt = System.currentTimeMillis();
                LogUtil.d("TokenRefresher", "Renewal waits (no answer): " + e);
                return Outcome.TRY_LATER;
            }
            if (p.token == null) {
                // a 5xx / 429 / an answer without JSON is not a refusal; GitHub's error codes for a dead refresh token are
                if (refreshRefused(p)) {
                    store.dropRefresh(sealedKey);
                    SessionLog.record(app, "token_refresh_refused", "@" + store.login() + ": GitHub refused the refresh "
                            + "token (" + p.error + ")");
                    return Outcome.REFUSED;
                }
                lastFailedAt = System.currentTimeMillis();
                LogUtil.d("TokenRefresher", "Renewal waits: HTTP " + p.httpCode + " " + p.error);
                return Outcome.TRY_LATER;
            }
            long now = System.currentTimeMillis();
            try {
                boolean saved = store.renew(sealedKey, p.token, p.refreshToken,
                        p.expiresIn > 0 ? now + p.expiresIn * 1000L : 0,
                        p.refreshExpiresIn > 0 ? now + p.refreshExpiresIn * 1000L : 0);
                if (!saved) return store.login() != null ? Outcome.RENEWED : Outcome.NOT_NEEDED;
            } catch (java.security.GeneralSecurityException e) {
                // the new pair couldn't be sealed: GitHub has already ended the old one, so this sign-in ends at its
                // next 401 (the card then offers Sign in again)
                LogUtil.e("TokenRefresher", "Couldn't save the renewed token", e);
                lastFailedAt = now;
                return Outcome.TRY_LATER;
            }
            lastFailedAt = 0;
            GitHubSession.noteRenewed(app, p.token);
            SessionLog.record(app, "token_renewed", "@" + store.login() + ": " + ("refused".equals(why)
                    ? "renewed after GitHub's 401" : "renewed before it ran out"));
            AuthGuard.reset();
            GitHubSession.clearRefused(app);
            return Outcome.RENEWED;
        }
    }

    private static String clientId(Context app) {
        try {
            String id = app.getString(com.sketchware.remod.R.string.github_client_id);
            return id == null || id.trim().isEmpty() ? null : id.trim();
        } catch (RuntimeException e) {
            return null;
        }
    }

    /** GitHub's answer says the refresh token itself is dead (pure, for the tests). */
    static boolean refreshRefused(DeviceFlow.Poll p) {
        if (p == null || p.error == null) return false;
        return "bad_refresh_token".equals(p.error) || "unauthorized_client".equals(p.error)
                || "incorrect_client_credentials".equals(p.error) || "invalid_grant".equals(p.error);
    }
}
