package com.sketchware.ai.github;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;

import java.security.MessageDigest;
import java.util.Locale;

/**
 * v2.1.6 (owner's directive "ANTI-TAMPER / ANTI-HACK SECURITY HARDENING"): the APK's signing certificate is checked
 * at run time. A copy signed with another key (the usual result of repacking, patching or "modding" an APK) keeps
 * working as an editor, but GitHub sign-in, every request with the GitHub token (backups, restores of private
 * repositories, Play Store publishing, Follow) and the in-app updater are off, with one message saying why.
 * <p>
 * v2.1.7 (owner's directive "PRIVATE SIGNING KEY + SIGNATUREGUARD LOCK"): releases are signed with a private key kept
 * off GitHub ({@link #RELEASE_CERT_SHA256}) through APK Signature Scheme v3 key rotation: the v3 block (read by Android
 * 9 / API 28 and newer) is signed by the private key and carries the lineage from the old public test key, the v2 block
 * (Android 8.x reads only that one) stays signed by the test key, so every installed version updates in place on every
 * Android version. The check follows what the phone's own package manager verified:
 * <ul>
 * <li>Android 9+: the current signer must be the private key. A copy re-signed with the public test key (or any
 * other key) is refused there; the test key alone no longer passes.</li>
 * <li>Android 8.0-8.1: the platform never reads v3, so the v2 signer is all there is: the test key
 * ({@link #LEGACY_CERT_SHA256}) or the private key passes. On these two versions a copy re-signed with the public test
 * key still passes (said plainly to the owner).</li>
 * </ul>
 * A copy patched to skip this class also passes. When the certificate can't be read at all (an unusual ROM, the
 * desktop tests, the runtime harness) the check never locks anyone out.
 */
public final class SignatureGuard {

    /**
     * v2.1.7: SHA-256 of the private release key's certificate (CN=Sketchware AI, OU=Release, O=AiTechApp; apksigner
     * "Signer #2 in lineage certificate SHA-256 digest"). Every release from v2.1.7 is signed with it (v3 scheme).
     */
    public static final String RELEASE_CERT_SHA256 = "29377c7ef0105b25cc1ed51a281bb8279cb06fe8ed762485863c503081258f7c";
    /**
     * The repository's public test key ({@code testkey.keystore}): every release up to v2.1.6, and the v2 block of every
     * release since (the first entry of the rotation lineage). Accepted only where the platform reads nothing newer
     * than v2 (Android 8.x).
     */
    public static final String LEGACY_CERT_SHA256 = "a40da80a59d170caa950cf15c18c454d47a39b26989d8b640ecd745ba71bf5dc";

    public static final String REFUSAL = "This copy of Sketchware AI isn't signed with the official release key, so "
            + "GitHub sign-in, backups to GitHub, Play Store publishing and in-app updates are turned off. Install the "
            + "official APK from github.com/smartapps000-hub/SketchwareAI.";

    /** null: not read (or unreadable): allowed. */
    private static volatile Boolean verdict;

    private SignatureGuard() {
    }

    /** Reads the certificate once (app start). */
    public static void init(Context context) {
        try {
            verdict = read(context.getApplicationContext());
        } catch (RuntimeException | Error e) {
            // unreadable: never a lock-out
            verdict = null;
        }
    }

    /** False only when the certificate was read and isn't the release's. */
    public static boolean trusted() {
        Boolean v = verdict;
        return v == null || v;
    }

    /**
     * The rule (pure, for the tests): on Android 9+ ({@code sdk >= 28}) the current signer's certificate must be the
     * private release key's; below that the v2 signer may be the test key or the private key. null: nothing read.
     */
    static Boolean verdict(int sdk, String currentSha256) {
        if (currentSha256 == null) return null;
        String sha = currentSha256.trim().toLowerCase(Locale.ROOT);
        if (RELEASE_CERT_SHA256.equals(sha)) return true;
        return sdk < 28 && LEGACY_CERT_SHA256.equals(sha);
    }

    /** For tests: the verdict as if read ({@code null}: not read). */
    static void setVerdictForTests(Boolean v) {
        verdict = v;
    }

    /**
     * The verdict from the package's signatures, as the package manager verified them. Android 9+: the current signer
     * (the v3 signer when the APK has one; several signers, never this app: every one must pass); below: the v2 signer.
     * null when nothing could be read.
     */
    private static Boolean read(Context context) {
        try {
            PackageManager pm = context.getPackageManager();
            int sdk = Build.VERSION.SDK_INT;
            if (sdk >= 28) {
                PackageInfo info = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                if (info.signingInfo == null) return null;
                Signature[] current = info.signingInfo.getApkContentsSigners();
                if (current == null || current.length == 0) return null;
                if (current.length > 1 || info.signingInfo.hasMultipleSigners()) {
                    for (Signature s : current) {
                        if (!Boolean.TRUE.equals(verdict(sdk, sha256(s.toByteArray())))) return false;
                    }
                    return true;
                }
                return verdict(sdk, sha256(current[0].toByteArray()));
            }
            @SuppressWarnings("deprecation")
            PackageInfo info = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNATURES);
            if (info.signatures == null || info.signatures.length == 0) return null;
            for (Signature s : info.signatures) {
                if (!Boolean.TRUE.equals(verdict(sdk, sha256(s.toByteArray())))) return false;
            }
            return true;
        } catch (Exception e) {
            return null;
        }
    }

    static String sha256(byte[] der) throws java.security.NoSuchAlgorithmException {
        byte[] d = MessageDigest.getInstance("SHA-256").digest(der);
        StringBuilder sb = new StringBuilder(64);
        for (byte b : d) sb.append(String.format(Locale.ROOT, "%02x", b & 0xff));
        return sb.toString();
    }
}
