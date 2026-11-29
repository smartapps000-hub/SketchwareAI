package com.sketchware.ai.github;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import com.sketchware.ai.ui.ObAlertBuilder;
import com.sketchware.remod.R;

/**
 * v2.1.8 (owner's 29 Nov directive "first-launch welcome sheet"): once per install, on Home after the start-up gate, a
 * glass sheet says that signing in with GitHub is 100% free and what it unlocks (Cloud Backup, the JSON Power Pack,
 * GitHub blocks, more projects and the advanced features). "Sign In (100% Free)" opens the in-app sign-in window;
 * "Skip for now" closes it. Shown once ({@code welcome_signin_shown}, set when it is on screen): a user who skips is
 * never asked again during the first project; the sign-in gates ({@link SignInGate}) ask at a second project or an
 * advanced feature as before.
 * <p>
 * Not shown to a signed-in user, nor while signing in can't work (offline, GitHub not reached in this run, a copy
 * signed with another key, sign-in unavailable on this phone): it waits for a start where it can.
 */
public final class WelcomeSignIn {

    static final String PREFS = "sketchware_ai_welcome";
    static final String KEY_SHOWN = "welcome_signin_shown";
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    /** The sheet on screen (weak: a screen destroyed under it is never kept: first review, L9). */
    private static java.lang.ref.WeakReference<AlertDialog> open = new java.lang.ref.WeakReference<>(null);

    private WelcomeSignIn() {
    }

    /** The pure rule (tests). */
    static boolean shouldShow(boolean shown, boolean signedIn, boolean signInWorks, boolean somethingElseOpen) {
        return !shown && !signedIn && signInWorks && !somethingElseOpen;
    }

    /** After the start-up gate, a moment later (the update card or the refused-sign-in window go first). */
    public static void maybeShowSoon(Activity activity) {
        java.lang.ref.WeakReference<Activity> ref = new java.lang.ref.WeakReference<>(activity);
        MAIN.postDelayed(() -> maybeShow(ref.get()), 1500);
    }

    static void maybeShow(Activity a) {
        if (a == null || a.isFinishing() || a.isDestroyed()) return;
        if (!AppControl.gatePassed() || AppControl.updateRequired()) return;
        Context app = a.getApplicationContext();
        SharedPreferences prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        boolean shown = prefs.getBoolean(KEY_SHOWN, false);
        if (shown) return;
        boolean signedIn = TokenStore.get(app).login() != null;
        if (signedIn) {
            // signed in before this version: never shown
            prefs.edit().putBoolean(KEY_SHOWN, true).apply();
            return;
        }
        // another window over Home (update card, sign-in window, a gate sheet): the next start asks
        AlertDialog showing = open.get();
        boolean busy = !a.hasWindowFocus() || GitHubInAppAuthDialog.isOpen() || (showing != null && showing.isShowing());
        if (!shouldShow(false, false, SignInGate.signInWorks(app), busy)) return;
        show(a, prefs);
    }

    private static void show(Activity a, SharedPreferences prefs) {
        ScrollView scroll = new ScrollView(a);
        final AlertDialog[] made = new AlertDialog[1];
        AppControl.Config config = AppControl.cached(a.getApplicationContext());
        scroll.addView(content(a, config == null || config.signInGates, x -> {
            made[0].dismiss();
            signIn(a);
        }, x -> made[0].dismiss()));
        AlertDialog dialog = new ObAlertBuilder(a, R.style.SketchwareAI_GlassAlertDialog).setView(scroll).create();
        made[0] = dialog;
        dialog.setOnDismissListener(d -> {
            if (open.get() == dialog) open = new java.lang.ref.WeakReference<>(null);
        });
        dialog.show();
        open = new java.lang.ref.WeakReference<>(dialog);
        // once it is on screen it counts as shown (Back or a tap outside = skipped)
        prefs.edit().putBoolean(KEY_SHOWN, true).apply();
    }

    private static void signIn(Activity a) {
        if (a.isFinishing() || a.isDestroyed()) return;
        GitHubInAppAuthDialog.show(a, new GitHubInAppAuthDialog.Done() {
            @Override
            public void signedIn(String login) {
                AuthGuard.reset();
                GitHubSession.changed();
                // second review (L10): what the sign-in really changed (with the gates off only the GitHub features)
                AppControl.Config config = AppControl.cached(a.getApplicationContext());
                boolean gates = config == null || config.signInGates;
                MAIN.post(() -> Toast.makeText(a.getApplicationContext(), "Signed in as @" + login + ". " + (gates
                        ? "Cloud Backup and the advanced features are unlocked." : "Cloud Backup is ready."),
                        Toast.LENGTH_LONG).show());
            }

            @Override
            public void closed() {
                // skipped in the window: the gates ask when an advanced feature is used
            }
        });
    }

    /** The sheet's column (also drawn by the renders). */
    static LinearLayout content(Activity activity, boolean gatesOn, android.view.View.OnClickListener go,
                                android.view.View.OnClickListener skip) {
        GitHubViews v = new GitHubViews(activity);
        LinearLayout content = new LinearLayout(activity);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(v.dp(20), v.dp(8), v.dp(20), v.dp(8));
        content.addView(v.header(R.drawable.ob_ic_github, "100% Free GitHub Sign-In",
                "Welcome to Sketchware AI · no payment, ever"));
        TextView intro = v.line("Sign in with your GitHub account to unlock:", false);
        intro.setTextColor(v.color(R.color.ob_text));
        content.addView(intro, v.full(-1, 14));
        // first review (L9): with the owner's gates off nothing else needs a sign-in: only what GitHub itself gives
        String[][] rows = gatesOn ? new String[][]{
                {"Cloud Backup", "every project in your own private GitHub repository"},
                {"JSON Power Pack", "19 blocks to read and build JSON"},
                {"GitHub blocks", "your apps talk to GitHub"},
                {"Advanced features", "more projects, Library Manager, custom components, imports"},
        } : new String[][]{
                {"Cloud Backup", "every project in your own private GitHub repository"},
                {"Restore anywhere", "your projects on any phone you sign in on"},
                {"Play Store tab", "publish your apps and follow other creators"},
        };
        for (String[] r : rows) content.addView(tick(v, activity, r[0], r[1]), v.full(-1, 8));
        TextView free = v.line(gatesOn ? "Your first project works without an account. Signing in never costs anything."
                : "Everything else works without an account. Signing in never costs anything.", false);
        free.setTextSize(13);
        content.addView(free, v.full(-1, 12));
        TextView signIn = v.pill("Sign In (100% Free)", true, true, go);
        signIn.setGravity(Gravity.CENTER);
        content.addView(signIn, v.full(52, 16));
        content.addView(v.glassPill("Skip for now", true, skip), v.full(48, 10));
        return content;
    }

    private static TextView tick(GitHubViews v, Context c, String title, String detail) {
        TextView t = new TextView(c, null, 0, R.style.Ob_Text);
        android.text.SpannableStringBuilder sb = new android.text.SpannableStringBuilder();
        sb.append("✓  ");
        sb.setSpan(new android.text.style.ForegroundColorSpan(v.color(R.color.ob_accent)), 0, 1, 0);
        int start = sb.length();
        sb.append(title);
        sb.setSpan(new android.text.style.StyleSpan(android.graphics.Typeface.BOLD), start, sb.length(), 0);
        sb.append(" · ").append(detail);
        t.setText(sb);
        t.setTextSize(14);
        return t;
    }
}
