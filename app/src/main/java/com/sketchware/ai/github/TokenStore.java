package com.sketchware.ai.github;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * v1.9.8: the GitHub access token, encrypted with AES-256-GCM under a key that lives in the Android Keystore (it never
 * leaves the phone's keystore, and isn't part of a backup). The app's private preferences hold only the IV and the
 * ciphertext and the user's login and id. Not EncryptedSharedPreferences (deprecated): the Keystore directly.
 * <p>
 * v1.9.9 (owner's 12 Nov directive, "hardware-bound session"): the ciphertext is bound, as GCM associated data, to
 * SHA-256 of this phone's {@code Settings.Secure.ANDROID_ID}, the GitHub user id and the app's signing certificate
 * ({@code "v2:" + base64(iv) + ":" + base64(ciphertext+tag)}). App data copied to another phone, or a session of
 * another user id, doesn't decrypt: that is "signed out". (The Keystore key alone already can't leave the phone.)
 * v1 tokens of v1.9.8 read as signed out.
 * <p>
 * v2.0.3 (owner's 15 Nov phone test: signed out by itself twice): nothing here removes a sign-in any more except
 * {@link #clear()} (the account card's "Sign out" and a sign-in cancelled while it was being saved). A token that can't
 * be read is kept; the binding is also tried with a part of it unreadable ("?": a run that couldn't read ANDROID_ID or
 * the certificate) and re-sealed with the full binding when that opens it; {@link #problem()} says why it can't be read
 * (the account card then offers "Sign in again", which replaces it).
 * <p>
 * v2.1.8 (owner's report: "Sign in again" about 8 hours after every sign-in): an OAuth app with GitHub's "expire user
 * authorization tokens" feature gives tokens that last 8 hours and a refresh token for about six months. The refresh
 * token is sealed like the token (same key, same associated data), with both expiry times beside it
 * ({@link #saveSession}); {@link TokenRefresher} renews the pair before it runs out and after a 401
 * ({@link #renew}: compare-and-set on the sealed value, so a sign-out or a new sign-in meanwhile always wins).
 */
public final class TokenStore {

    static final String PREFS = "sketchware_ai_github";
    static final String KEY_TOKEN = "token";
    static final String KEY_LOGIN = "login";
    static final String KEY_USER_ID = "user_id";
    /** v2.1.8: the sealed refresh token and the expiry times (ms since 1970; 0 = doesn't expire / not known). */
    static final String KEY_REFRESH = "refresh";
    static final String KEY_EXPIRES_AT = "expires_at";
    static final String KEY_REFRESH_EXPIRES_AT = "refresh_expires_at";
    static final String KEY_ALIAS = "sketchware_ai_github_token";

    /** Where the AES key comes from: the Android Keystore in the app, a software key in tests. */
    public interface KeySource {
        /** The key; when there is none, a new one if {@code create}, else null. */
        SecretKey key(boolean create) throws GeneralSecurityException;

        void delete();
    }

    /** What ties a session to this phone and this app: ANDROID_ID and the signing certificate in the app. */
    public interface DeviceBinding {
        String device();
    }

    /**
     * v2.0.3 review: every instance ({@link #get} makes a new one per call) shares this lock for the writes (save, a
     * re-seal, sign-out), so a read that seals the token again can't overwrite a sign-in saved at the same moment. Second
     * review: reads take no lock (a project card or the drawer on the main thread never waits for a Keystore call).
     */
    private static final Object LOCK = new Object();

    private final SharedPreferences prefs;
    private final KeySource keys;
    private final DeviceBinding binding;

    public TokenStore(SharedPreferences prefs, KeySource keys, DeviceBinding binding) {
        this.prefs = prefs;
        this.keys = keys;
        this.binding = binding;
    }

    /** v2.1.8: for the harness (no Android Keystore there): a software key and a fixed binding. */
    static volatile KeySource keysForTests;
    static volatile DeviceBinding bindingForTests;

    public static TokenStore get(Context context) {
        Context app = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        KeySource testKeys = keysForTests;
        if (testKeys != null) {
            DeviceBinding b = bindingForTests;
            return new TokenStore(app.getSharedPreferences(PREFS, Context.MODE_PRIVATE), testKeys,
                    b != null ? b : () -> "test|test");
        }
        return new TokenStore(app.getSharedPreferences(PREFS, Context.MODE_PRIVATE), new AndroidKeystore(), () -> deviceOf(app));
    }

    private static volatile String device;

    /** ANDROID_ID + the SHA-256 of the app's signing certificate (each "?" when it can't be read); read once per run. */
    static String deviceOf(Context context) {
        String known = device;
        if (known != null) return known;
        known = readDevice(context);
        if (!known.contains("?")) device = known;
        return known;
    }

    private static String readDevice(Context context) {
        String androidId = null;
        try {
            androidId = android.provider.Settings.Secure.getString(context.getContentResolver(),
                    android.provider.Settings.Secure.ANDROID_ID);
        } catch (RuntimeException ignored) {
        }
        String cert = null;
        try {
            android.content.pm.PackageManager pm = context.getPackageManager();
            byte[] der;
            if (Build.VERSION.SDK_INT >= 28) {
                android.content.pm.PackageInfo info = pm.getPackageInfo(context.getPackageName(),
                        android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES);
                // v2.1.7: the ORIGINAL certificate of the rotation lineage (index 0: the old test key every release up
                // to v2.1.6 was signed with), not the current signer: releases since v2.1.7 are signed with a private
                // key through v3 key rotation, and binding to the current signer would make every saved sign-in
                // undecryptable after the update (= signed out). Before the rotation index 0 was the only signer, so
                // the binding is the same value v2.1.6 sealed with.
                android.content.pm.Signature[] history = info.signingInfo.hasMultipleSigners() ? null
                        : info.signingInfo.getSigningCertificateHistory();
                der = history != null && history.length > 0 ? history[0].toByteArray()
                        : info.signingInfo.getApkContentsSigners()[0].toByteArray();
            } else {
                @SuppressWarnings("deprecation")
                android.content.pm.PackageInfo info = pm.getPackageInfo(context.getPackageName(),
                        android.content.pm.PackageManager.GET_SIGNATURES);
                der = info.signatures[0].toByteArray();
            }
            cert = hex(java.security.MessageDigest.getInstance("SHA-256").digest(der));
        } catch (Exception ignored) {
        }
        return (androidId == null ? "?" : androidId) + "|" + (cert == null ? "?" : cert);
    }

    /** The associated data of a session: SHA-256 of device | user id. */
    private byte[] associatedData(String userId) throws GeneralSecurityException {
        return associatedData(binding == null ? "" : binding.device(), userId);
    }

    private static byte[] associatedData(String device, String userId) throws GeneralSecurityException {
        return java.security.MessageDigest.getInstance("SHA-256")
                .digest((device + "|" + (userId == null ? "" : userId)).getBytes(StandardCharsets.UTF_8));
    }

    /** Sign-in needs the Keystore's AES keys (Android 6.0+). */
    public static boolean supported() {
        return Build.VERSION.SDK_INT >= 23;
    }

    /** Second review: makes the Keystore key ahead of {@link #save} (key generation can take a moment). */
    public void prepareKey() throws GeneralSecurityException {
        keys.key(true);
    }

    public void save(String token, String login, String userId) throws GeneralSecurityException {
        saveSession(token, null, 0, 0, login, userId);
    }

    /**
     * v2.1.8: a new sign-in with what GitHub said about its lifetime: {@code refresh} null and the times 0 for a token
     * that doesn't expire (an OAuth app without expiring tokens).
     */
    public void saveSession(String token, String refresh, long expiresAt, long refreshExpiresAt, String login,
                            String userId) throws GeneralSecurityException {
        synchronized (LOCK) {
            SecretKey key = keys.key(true);
            String device = binding == null ? "" : binding.device();
            SharedPreferences.Editor edit = prefs.edit()
                    .putString(KEY_TOKEN, sealText(key, token, device, userId))
                    .putString(KEY_LOGIN, login)
                    .putString(KEY_USER_ID, userId);
            putLifetime(edit, key, refresh, expiresAt, refreshExpiresAt, device, userId);
            if (!edit.commit()) throw new GeneralSecurityException("Couldn't save the sign-in");
        }
    }

    private void putLifetime(SharedPreferences.Editor edit, SecretKey key, String refresh, long expiresAt,
                             long refreshExpiresAt, String device, String userId) throws GeneralSecurityException {
        if (refresh != null && !refresh.isEmpty()) edit.putString(KEY_REFRESH, sealText(key, refresh, device, userId));
        else edit.remove(KEY_REFRESH);
        if (expiresAt > 0) edit.putLong(KEY_EXPIRES_AT, expiresAt);
        else edit.remove(KEY_EXPIRES_AT);
        if (refreshExpiresAt > 0) edit.putLong(KEY_REFRESH_EXPIRES_AT, refreshExpiresAt);
        else edit.remove(KEY_REFRESH_EXPIRES_AT);
    }

    private String sealText(SecretKey key, String text, String device, String userId) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, key);
        cipher.updateAAD(associatedData(device, userId));
        byte[] iv = cipher.getIV();
        byte[] sealed = cipher.doFinal(text.getBytes(StandardCharsets.UTF_8));
        return "v2:" + b64(iv) + ":" + b64(sealed);
    }

    /** v2.1.8: when the saved token runs out (ms since 1970), 0 when it doesn't (or isn't known to). */
    public long expiresAt() {
        return prefs.getString(KEY_TOKEN, null) == null ? 0 : prefs.getLong(KEY_EXPIRES_AT, 0);
    }

    /** v2.1.8: when the saved refresh token runs out, 0 when not known. */
    public long refreshExpiresAt() {
        return prefs.getString(KEY_TOKEN, null) == null ? 0 : prefs.getLong(KEY_REFRESH_EXPIRES_AT, 0);
    }

    /** v2.1.8: a refresh token is saved with the sign-in (nothing decrypted). */
    public boolean hasRefreshToken() {
        return prefs.getString(KEY_TOKEN, null) != null && prefs.getString(KEY_REFRESH, null) != null;
    }

    /** v2.1.8: the saved refresh token, or null (none, or it can't be read now). Never on the main thread. */
    public String refreshToken() {
        String value;
        String userId;
        synchronized (LOCK) {
            if (prefs.getString(KEY_TOKEN, null) == null) return null;
            value = prefs.getString(KEY_REFRESH, null);
            userId = prefs.getString(KEY_USER_ID, null);
        }
        if (value == null) return null;
        String[] parts = value.split(":");
        if (parts.length != 3 || !parts[0].equals("v2")) return null;
        try {
            byte[] iv = unb64(parts[1]);
            byte[] sealed = unb64(parts[2]);
            SecretKey key = keys.key(false);
            if (key == null) return null;
            for (String candidate : bindings(binding == null ? "" : binding.device())) {
                try {
                    return open(key, iv, sealed, candidate, userId);
                } catch (javax.crypto.AEADBadTagException e) {
                    // not this binding
                }
            }
        } catch (GeneralSecurityException | RuntimeException e) {
            // a passing Keystore problem: the next renewal tries again
        }
        return null;
    }

    /**
     * v2.1.8: a short fingerprint of the stored (sealed) refresh token, or null. Unlike {@link #sealedKey()} it never
     * changes while the sign-in stays (the token is re-sealed by {@link #token()} when a part of the binding becomes
     * readable; the refresh token never is): it names the pair a renewal starts from (second review, L1).
     */
    public String refreshKey() {
        String value = prefs.getString(KEY_REFRESH, null);
        return value == null || prefs.getString(KEY_TOKEN, null) == null ? null : Integer.toHexString(value.hashCode());
    }

    /**
     * v2.1.8: the renewed pair from GitHub, saved only while the stored sign-in still holds the refresh token that was
     * sent ({@code expectedRefreshKey}, from {@link #refreshKey()} before the request): a sign-out or a new sign-in
     * meanwhile wins. Returns the new {@link #sealedKey()} (read inside the lock), or null when nothing was saved.
     */
    public String renew(String expectedRefreshKey, String token, String refresh, long expiresAt, long refreshExpiresAt)
            throws GeneralSecurityException {
        if (expectedRefreshKey == null || token == null || token.isEmpty()) return null;
        synchronized (LOCK) {
            if (!expectedRefreshKey.equals(refreshKey())) return null;
            String userId = prefs.getString(KEY_USER_ID, null);
            SecretKey key = keys.key(false);
            if (key == null) return null;
            String device = binding == null ? "" : binding.device();
            SharedPreferences.Editor edit = prefs.edit().putString(KEY_TOKEN, sealText(key, token, device, userId));
            putLifetime(edit, key, refresh, expiresAt, refreshExpiresAt, device, userId);
            return edit.commit() ? sealedKey() : null;
        }
    }

    /**
     * v2.1.8: GitHub refused the refresh token itself (expired, already used, or the app's access was revoked): it is
     * forgotten so no request repeats it; the sign-in stays (the account card offers Sign in again after a 401).
     */
    public void dropRefresh(String expectedRefreshKey) {
        synchronized (LOCK) {
            // third review (L5): named by the refresh token (never re-sealed), like renew()
            if (expectedRefreshKey == null || !expectedRefreshKey.equals(refreshKey())) return;
            prefs.edit().remove(KEY_REFRESH).remove(KEY_REFRESH_EXPIRES_AT).commit();
        }
    }

    /** v2.0.3: why the last {@link #token()} couldn't read a stored sign-in (null when it could, or none is stored). */
    private String problem;

    /**
     * The token, or null when signed out or when it can't be read now. v2.0.3: a token that can't be read is never
     * removed (only {@link #clear()} signs out); {@link #problem()} says why.
     */
    public String token() {
        String value;
        String userId;
        synchronized (LOCK) {
            // third review: the token and its user id read together (a sign-in saved between two reads can't mix them)
            value = prefs.getString(KEY_TOKEN, null);
            userId = prefs.getString(KEY_USER_ID, null);
        }
        if (value == null) {
            problem = null;
            return null;
        }
        String[] parts = value.split(":");
        if (parts.length != 3 || !parts[0].equals("v2")) {
            problem = "it was saved by an older version of the app";
            return null;
        }
        byte[] iv;
        byte[] sealed;
        try {
            iv = unb64(parts[1]);
            sealed = unb64(parts[2]);
        } catch (IllegalArgumentException e) {
            problem = "it is damaged";
            return null;
        }
        SecretKey key;
        try {
            key = keys.key(false);
        } catch (GeneralSecurityException | RuntimeException e) {
            // a passing Keystore problem: the next call tries again
            problem = "the Android Keystore didn't answer (" + e.getClass().getSimpleName() + ")";
            return null;
        }
        if (key == null) {
            problem = "its key is no longer in the Android Keystore";
            return null;
        }
        String device = binding == null ? "" : binding.device();
        for (String candidate : bindings(device)) {
            String token;
            try {
                token = open(key, iv, sealed, candidate, userId);
            } catch (javax.crypto.AEADBadTagException e) {
                continue; // not this binding
            } catch (GeneralSecurityException | RuntimeException e) {
                problem = "the Android Keystore didn't answer (" + e.getClass().getSimpleName() + ")";
                return null;
            }
            problem = null;
            if (!candidate.equals(device) && !device.contains("?")) {
                // sealed in a run that couldn't read a part of the binding: sealed again with all of it
                try {
                    seal(key, token, userId, device, value);
                } catch (GeneralSecurityException | RuntimeException ignored) {
                    // the old seal still opens: tried again next time
                }
            }
            return token;
        }
        problem = "it is bound to another phone, app signature or GitHub account";
        return null;
    }

    /** v2.0.3: why a stored sign-in can't be read (after {@link #token()} returned null), else null. */
    public String problem() {
        return prefs.getString(KEY_TOKEN, null) == null ? null : problem;
    }

    /** The binding as read now, then the same with a part a run may not have been able to read ("?"). */
    static java.util.List<String> bindings(String device) {
        java.util.LinkedHashSet<String> out = new java.util.LinkedHashSet<>();
        out.add(device);
        int bar = device.indexOf('|');
        if (bar >= 0) {
            String id = device.substring(0, bar);
            String cert = device.substring(bar + 1);
            out.add("?|" + cert);
            out.add(id + "|?");
            out.add("?|?");
        }
        return new java.util.ArrayList<>(out);
    }

    private String open(SecretKey key, byte[] iv, byte[] sealed, String device, String userId)
            throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, iv));
        cipher.updateAAD(associatedData(device, userId));
        return new String(cipher.doFinal(sealed), StandardCharsets.UTF_8);
    }

    /** Seals the token again, only while the stored value is still {@code read} (a new sign-in or a sign-out wins). */
    private void seal(SecretKey key, String token, String userId, String device, String read) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, key);
        cipher.updateAAD(associatedData(device, userId));
        byte[] iv = cipher.getIV();
        byte[] sealed = cipher.doFinal(token.getBytes(StandardCharsets.UTF_8));
        synchronized (LOCK) {
            if (!read.equals(prefs.getString(KEY_TOKEN, null))) return;
            prefs.edit().putString(KEY_TOKEN, "v2:" + b64(iv) + ":" + b64(sealed)).commit();
        }
    }

    /** v2.0.3: a short fingerprint of the stored (sealed) sign-in: marks that belong to this one sign-in use it. */
    public String sealedKey() {
        String value = prefs.getString(KEY_TOKEN, null);
        return value == null ? null : Integer.toHexString(value.hashCode());
    }

    public String login() {
        return prefs.getString(KEY_TOKEN, null) == null ? null : prefs.getString(KEY_LOGIN, null);
    }

    public String userId() {
        return prefs.getString(KEY_TOKEN, null) == null ? null : prefs.getString(KEY_USER_ID, null);
    }

    /** Signs out: the token, the login, the id and the key are deleted. */
    public void clear() {
        synchronized (LOCK) {
            prefs.edit().remove(KEY_TOKEN).remove(KEY_LOGIN).remove(KEY_USER_ID).remove(KEY_REFRESH)
                    .remove(KEY_EXPIRES_AT).remove(KEY_REFRESH_EXPIRES_AT).commit();
            keys.delete();
        }
    }

    static String hex(byte[] bytes) {
        StringBuilder out = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) out.append(Character.forDigit((b >> 4) & 15, 16)).append(Character.forDigit(b & 15, 16));
        return out.toString();
    }

    private static String b64(byte[] bytes) {
        return android.util.Base64.encodeToString(bytes, android.util.Base64.NO_WRAP);
    }

    private static byte[] unb64(String text) {
        return android.util.Base64.decode(text, android.util.Base64.NO_WRAP);
    }

    /** AES-256-GCM key in the Android Keystore, alias {@link #KEY_ALIAS}. */
    static final class AndroidKeystore implements KeySource {
        @Override
        public SecretKey key(boolean create) throws GeneralSecurityException {
            if (!supported()) throw new GeneralSecurityException("GitHub sign-in needs Android 6.0 or newer");
            try {
                KeyStore store = KeyStore.getInstance("AndroidKeyStore");
                store.load(null);
                KeyStore.Entry entry = store.getEntry(KEY_ALIAS, null);
                if (entry instanceof KeyStore.SecretKeyEntry) return ((KeyStore.SecretKeyEntry) entry).getSecretKey();
                if (!create) return null;
                KeyGenerator generator = KeyGenerator.getInstance(android.security.keystore.KeyProperties.KEY_ALGORITHM_AES,
                        "AndroidKeyStore");
                generator.init(new android.security.keystore.KeyGenParameterSpec.Builder(KEY_ALIAS,
                        android.security.keystore.KeyProperties.PURPOSE_ENCRYPT | android.security.keystore.KeyProperties.PURPOSE_DECRYPT)
                        .setBlockModes(android.security.keystore.KeyProperties.BLOCK_MODE_GCM)
                        .setEncryptionPaddings(android.security.keystore.KeyProperties.ENCRYPTION_PADDING_NONE)
                        .setKeySize(256)
                        .build());
                return generator.generateKey();
            } catch (java.io.IOException e) {
                throw new GeneralSecurityException(e);
            }
        }

        @Override
        public void delete() {
            if (!supported()) return;
            try {
                KeyStore store = KeyStore.getInstance("AndroidKeyStore");
                store.load(null);
                store.deleteEntry(KEY_ALIAS);
            } catch (Exception ignored) {
            }
        }
    }
}
