package com.sketchware.ai.github;

import android.content.Context;
import android.os.Looper;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import mod.jbk.util.LogUtil;

/**
 * v2.1.8 (owner's 29 Nov report: "Sign in again / Try again" about 8 hours after signing in). The app's Client ID
 * ({@code Ov23li…}) is a GitHub <b>OAuth App</b>: its tokens ({@code gho_}) don't expire, unless the app opted in to
 * "expiring user tokens" under its Optional features on GitHub (or a sign-in asks for {@code offline_access}, which this
 * app doesn't). With that option on, a token lasts 8 hours and comes with a refresh token that lasts six months; until
 * v2.1.7 the app kept only the token, so the first request after 8 hours got 401 ("Sign in again"). Now:
 * <ul>
 *   <li>{@link #renewIfDue} when the token has run out (or is about to, {@link #EARLY_MS}): at start / back to the front,
 *   before a backup or import job, before the 6-hour re-check. Never earlier: a refresh ends the old token, and a screen
 *   or job still using it would get 401 (first review, M2);</li>
 *   <li>{@link #renewAfterRefusal} when GitHub answers 401 anyway: one renewal, and only when it fails is the sign-in
 *   marked refused.</li>
 * </ul>
 * The refresh request carries only the public Client ID (GitHub's rule: no client secret for tokens made by the device
 * flow); no secret is in the app. GitHub answers with a new token AND a new refresh token (the old pair stops working),
 * so renewals run one at a time on their own thread ({@link #RENEWER}): a job's Cancel or the watchdog, which disconnect
 * the job thread's requests, can't cut a refresh after GitHub has already rotated the pair (first review, M3); a caller
 * that stops waiting leaves the renewal to finish and save. The new pair is saved only while the stored sign-in is the
 * one renewed ({@link TokenStore#renew}). A token that doesn't expire (no refresh token saved) is left as it is.
 */
public final class TokenRefresher {

    /** Renewed at most this long before the saved expiry (clock skew, a request on its way). */
    static final long EARLY_MS = 2L * 60 * 1000;
    /** After a failed renewal (no network, GitHub busy), the next try waits this long (a 401 path still tries). */
    static final long RETRY_MS = 2L * 60 * 1000;
    /** How long a caller waits for the renewal thread; the renewal itself goes on. */
    static final long WAIT_MS = 45_000L;

    /** One renewal at a time, on a thread no job owns (its requests can't be cancelled by a job's Cancel). */
    private static final ExecutorService RENEWER = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "TokenRenewal");
        t.setDaemon(true);
        return t;
    });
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

    /** The renewal is due: the token has run out or runs out within {@link #EARLY_MS}. Pure, for the tests. */
    static boolean due(long expiresAt, long now) {
        return expiresAt > 0 && now >= expiresAt - EARLY_MS;
    }

    /** What happened. */
    enum Outcome {
        /** Nothing to do: no sign-in, a token that doesn't expire, not due yet, or waiting after a failed try. */
        NOT_NEEDED,
        /** A new token is saved (or another thread / a new sign-in of the same account saved one meanwhile). */
        RENEWED,
        /** No answer (network, GitHub busy, a save that failed): tried again later. */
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
        if (!due(store.expiresAt(), System.currentTimeMillis()) || waitingAfterFailure()) return Outcome.NOT_NEEDED;
        return renew(app, store.sealedKey(), false);
    }

    /** Third review (L4): one background start at a time (every screen's resume asks). */
    private static final java.util.concurrent.atomic.AtomicBoolean ASYNC = new java.util.concurrent.atomic.AtomicBoolean();

    /** {@link #renewIfDue} on its own thread (from the main thread: app start, back to the front). */
    public static void renewIfDueAsync(Context context) {
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        TokenStore store = TokenStore.get(app);
        if (store.login() == null || !store.hasRefreshToken() || !due(store.expiresAt(), System.currentTimeMillis())
                || waitingAfterFailure() || !ASYNC.compareAndSet(false, true)) {
            return;
        }
        Thread t = new Thread(() -> {
            try {
                renewIfDue(app);
            } catch (RuntimeException e) {
                LogUtil.e("TokenRefresher", "Renewal failed", e);
            } finally {
                ASYNC.set(false);
            }
        }, "TokenRefresher");
        t.setDaemon(true);
        t.start();
    }

    /**
     * GitHub answered 401 for the sign-in sealed as {@code sealedKey}: true when a usable sign-in of the same account is
     * saved now (renewed here, or by another thread / a new sign-in meanwhile), so the request can simply run again.
     * Off the main thread.
     */
    public static boolean renewAfterRefusal(Context context, String sealedKey) {
        return afterRefusal(context, sealedKey) == Outcome.RENEWED;
    }

    /**
     * The same with the outcome (second review, M1): RENEWED = run the request again; TRY_LATER = GitHub didn't answer
     * the renewal (network, 5xx, a caller that stopped waiting): not a refusal, nothing is marked; REFUSED / NOT_NEEDED
     * = no usable renewal: the sign-in is refused.
     */
    static Outcome afterRefusal(Context context, String sealedKey) {
        if (onMain()) return Outcome.NOT_NEEDED;
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        TokenStore store = TokenStore.get(app);
        if (store.login() == null) return Outcome.NOT_NEEDED;
        if (sealedKey != null && !sealedKey.equals(store.sealedKey())) return Outcome.RENEWED;
        if (!store.hasRefreshToken()) return Outcome.NOT_NEEDED;
        return renew(app, sealedKey, true);
    }

    /**
     * Second review (M2): the token for a request made off the main thread, renewed first when it has run out (screens and
     * background work besides Home and the backup jobs). On the main thread: the stored token as it is.
     */
    public static String freshToken(Context context) {
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        if (!onMain()) {
            try {
                renewIfDue(app);
            } catch (RuntimeException e) {
                LogUtil.e("TokenRefresher", "Renewal failed", e);
            }
        }
        return TokenStore.get(app).token();
    }

    private static boolean waitingAfterFailure() {
        long now = System.currentTimeMillis();
        long failed = lastFailedAt;
        return failed > 0 && now >= failed && now - failed < RETRY_MS;
    }

    /** Hands the renewal to {@link #RENEWER} and waits for it (at most {@link #WAIT_MS}). */
    private static Outcome renew(Context app, String sealedKey, boolean afterRefusal) {
        Future<Outcome> f;
        try {
            f = RENEWER.submit(() -> renewNow(app, sealedKey, afterRefusal));
        } catch (RuntimeException e) {
            return Outcome.TRY_LATER;
        }
        try {
            return f.get(WAIT_MS, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            // a cancelled job: the renewal goes on and saves the new pair by itself
            Thread.currentThread().interrupt();
            return Outcome.TRY_LATER;
        } catch (TimeoutException e) {
            return Outcome.TRY_LATER;
        } catch (java.util.concurrent.ExecutionException e) {
            LogUtil.e("TokenRefresher", "Renewal failed", e.getCause());
            return Outcome.TRY_LATER;
        }
    }

    /** The renewal itself, on {@link #RENEWER} only. */
    private static Outcome renewNow(Context app, String sealedKey, boolean afterRefusal) {
        TokenStore store = TokenStore.get(app);
        String login = store.login();
        // another renewal (or a new sign-in / sign-out) happened while this one waited
        if (sealedKey == null || !sealedKey.equals(store.sealedKey())) {
            return login != null ? Outcome.RENEWED : Outcome.NOT_NEEDED;
        }
        // first review (L1): a queued "before it runs out" renewal after one that just failed doesn't ask again
        if (!afterRefusal && waitingAfterFailure()) return Outcome.TRY_LATER;
        // second review (L1): the pair this renewal starts from (the refresh token is never re-sealed)
        String refreshKey = store.refreshKey();
        boolean wasRefused = GitHubSession.isRefused(app);
        String refresh = store.refreshToken();
        if (refresh == null) {
            lastFailedAt = System.currentTimeMillis();
            return store.hasRefreshToken() ? Outcome.TRY_LATER : Outcome.NOT_NEEDED;
        }
        long refreshEnds = store.refreshExpiresAt();
        if (refreshEnds > 0 && System.currentTimeMillis() > refreshEnds) {
            store.dropRefresh(refreshKey);
            SessionLog.record(app, "token_refresh_refused", "@" + login + ": the six-month refresh token ran out");
            return Outcome.REFUSED;
        }
        String clientId = clientId(app);
        if (clientId == null && networkForTests == null) return Outcome.TRY_LATER;
        DeviceFlow.Poll p;
        try {
            Network net = networkForTests;
            p = net != null ? net.refresh(clientId, refresh) : DeviceFlow.refresh(clientId, refresh);
        } catch (IOException | RuntimeException e) {
            lastFailedAt = System.currentTimeMillis();
            LogUtil.d("TokenRefresher", "Renewal waits (no answer): " + e);
            return Outcome.TRY_LATER;
        }
        if (p.token == null) {
            // a 5xx / 429 / an answer without JSON is not a refusal; GitHub's error codes for a dead refresh token are
            if (refreshRefused(p)) {
                store.dropRefresh(refreshKey);
                SessionLog.record(app, "token_refresh_refused", "@" + login + ": GitHub refused the refresh token ("
                        + p.error + ")");
                return Outcome.REFUSED;
            }
            lastFailedAt = System.currentTimeMillis();
            LogUtil.d("TokenRefresher", "Renewal waits: HTTP " + p.httpCode + " " + p.error);
            return Outcome.TRY_LATER;
        }
        long now = System.currentTimeMillis();
        String savedKey;
        try {
            savedKey = store.renew(refreshKey, p.token, p.refreshToken, p.expiresIn > 0 ? now + p.expiresIn * 1000L : 0,
                    p.refreshExpiresIn > 0 ? now + p.refreshExpiresIn * 1000L : 0);
        } catch (java.security.GeneralSecurityException | RuntimeException e) {
            savedKey = null;
            LogUtil.e("TokenRefresher", "Couldn't save the renewed token", e);
        }
        if (savedKey == null) {
            // first review (L2): lost to a sign-out / new sign-in (the stored refresh token changed), or the save itself
            // failed (Keystore, disk): GitHub has already ended the old pair, so that sign-in ends at its next 401
            if (refreshKey == null || !refreshKey.equals(store.refreshKey())) {
                return store.login() != null ? Outcome.RENEWED : Outcome.NOT_NEEDED;
            }
            lastFailedAt = now;
            SessionLog.record(app, "token_renew_unsaved", "@" + login + ": GitHub renewed the sign-in but this phone "
                    + "couldn't save it");
            return Outcome.TRY_LATER;
        }
        lastFailedAt = 0;
        // second review (L2): the notes only while the stored sign-in is still the one this renewal wrote
        if (savedKey.equals(store.sealedKey())) {
            GitHubSession.noteRenewed(app, p.token);
            SessionLog.record(app, "token_renewed", "@" + login + ": " + (afterRefusal ? "renewed after GitHub's 401"
                    : "renewed as it ran out"));
            // second review (L3): the account card's Keystore read done here, before the card is told to redraw
            GitHubSession.readAhead(app);
            if (savedKey.equals(store.sealedKey())) GitHubSession.clearRefused(app);
            // second review (L4): jobs a refusal stopped (a Play Store publish, a backup) go on as after a sign-in
            if (wasRefused) {
                Thread t = new Thread(() -> {
                    try {
                        CloudSync.get(app).resumeAfterSignIn();
                    } catch (RuntimeException e) {
                        LogUtil.e("TokenRefresher", "Couldn't resume the waiting jobs", e);
                    }
                }, "TokenRenewalResume");
                t.setDaemon(true);
                t.start();
            }
        }
        return Outcome.RENEWED;
    }

    private static String clientId(Context app) {
        try {
            String id = app.getString(com.sketchware.remod.R.string.github_client_id);
            return id == null || id.trim().isEmpty() ? null : id.trim();
        } catch (RuntimeException e) {
            return null;
        }
    }

    /**
     * GitHub's answer refuses the renewal (pure, for the tests). Third review (M3): any OAuth error GitHub sends counts
     * (bad_refresh_token, unauthorized_client, unsupported_grant_type, a new code…), except an answer of a busy server
     * (5xx, 429) and the "wait" codes; no error at all (no JSON) is no answer.
     */
    static boolean refreshRefused(DeviceFlow.Poll p) {
        if (p == null || p.error == null || p.error.isEmpty()) return false;
        if (p.httpCode >= 500 || p.httpCode == 429) return false;
        return !"slow_down".equals(p.error) && !"temporarily_unavailable".equals(p.error)
                && !"server_error".equals(p.error);
    }
}
