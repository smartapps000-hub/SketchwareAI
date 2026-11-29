package com.sketchware.ai.github;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import com.sketchware.ai.ui.ObAlertBuilder;
import com.sketchware.remod.R;

import java.io.File;

/**
 * v2.1.7 (owner's directive "MANDATORY SIGN-IN GATES"): a signed-out user keeps one project of their own for free
 * (create it, open it, Run it, export it). A second project (create, Run, Export), the Library Manager / Library Resolver,
 * Custom Components, the JSON power pack and GitHub blocks, and importing a project (.swb from the phone, a GitHub
 * backup or link) ask for a sign-in first: a glass sheet opens by itself, its button opens the in-app GitHub sign-in
 * window, and once signed in the action goes on by itself. Built-in demos are previews: making, opening, running or
 * exporting one never asks.
 * <p>
 * Never a lock-out: the gate stands only while signing in can work right now: a network is up, this copy may sign in
 * ({@link SignatureGuard}), sign-in hasn't been found unusable on this phone in this run ({@link AuthGuard#markUnavailable})
 * and the owner hasn't switched the gates off in {@code config/app-control.json} ({@code "gate_after_first_project":
 * false}, the emergency bypass). A signed-in user is never asked, online or offline: the saved sign-in is read on the
 * phone ({@link AuthGuard#verifyHardwareBoundSession}), no network needed.
 * Offline, everything works as before (offline-first). Being signed in is enough: a sign-in GitHub refused keeps its
 * own path (the automatic sign-in window, {@link SignInPrompt}).
 */
public final class SignInGate {

    /** What the user is doing (the sheet's words). */
    public enum Feature {
        // v2.1.8 (owner's 29 Nov directive): "100% free", "advanced feature" (never "pro": nothing is paid)
        NEW_PROJECT("create another project", "Your first project is free without an account. Sign in with GitHub "
                + "(100% free) to create more."),
        RUN("run this project", "Your first project runs without an account. Sign in with GitHub (100% free) to run "
                + "your other projects."),
        EXPORT("export this project", "Your first project exports without an account. Sign in with GitHub (100% free) "
                + "to export your other projects."),
        LIBRARIES("use the Library Manager", "Libraries are an advanced feature: sign in with GitHub (100% free) to add "
                + "and manage them."),
        CUSTOM_COMPONENTS("make custom components", "Custom components are an advanced feature: sign in with GitHub "
                + "(100% free) to make them."),
        JSON_BLOCKS("use the JSON blocks", "The JSON Power Pack is an advanced feature: sign in with GitHub (100% free) "
                + "to use its blocks. The demos keep working."),
        GITHUB_BLOCKS("use the GitHub blocks", "The GitHub blocks are an advanced feature: sign in with GitHub (100% "
                + "free) to use them. The demos keep working."),
        IMPORT("import a project", "Importing a project (.swb file, GitHub backup or link) needs a sign-in with GitHub "
                + "(100% free). The built-in demos don't.");

        public final String action;
        public final String why;

        Feature(String action, String why) {
            this.action = action;
            this.why = why;
        }
    }

    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    /** One sheet at a time, and what its caller does when it closes without a sign-in. */
    private static AlertDialog open;
    private static Runnable openCancelled;
    /** The screen the open sheet belongs to (a replaced sheet's cancel runs only while that screen is alive). */
    private static java.lang.ref.WeakReference<Activity> openOwner = new java.lang.ref.WeakReference<>(null);
    /** elapsedRealtime until which the gates stand aside (a sign-in failed on the network, a 5xx or a 429). */
    private static volatile long standAsideUntil;
    static final long STAND_ASIDE_MS = 30 * 60 * 1000L;

    /** A sign-in couldn't reach GitHub (network, 5xx, 429): no gate for half an hour. */
    public static void standAside() {
        standAsideUntil = android.os.SystemClock.elapsedRealtime() + STAND_ASIDE_MS;
    }

    private SignInGate() {
    }

    /**
     * The pure rule (tests): signed in, or sign-in can't work now: never. A new project: only when one of the user's own
     * already exists. Run / Export: not for a demo, nor for the user's first project. Everything else: always.
     */
    static boolean needed(Feature feature, boolean signedIn, boolean canSignIn, int ownProjects, boolean demo,
                          boolean firstProject) {
        if (signedIn || !canSignIn) return false;
        switch (feature) {
            case NEW_PROJECT:
                return ownProjects >= 1;
            case RUN:
            case EXPORT:
                return !demo && !firstProject;
            default:
                return true;
        }
    }

    /** True for a block of the JSON power pack or a GitHub block (opcode). */
    public static Feature blockFeature(String opCode) {
        if (opCode == null) return null;
        if (com.sketchware.ai.project.JsonCode.isJsonBlock(opCode)) return Feature.JSON_BLOCKS;
        if (opCode.startsWith("gitHub")) return Feature.GITHUB_BLOCKS;
        return null;
    }

    /**
     * True when the action may go on now. Otherwise the sign-in sheet opens and {@code resume} runs once signed in
     * (on the main thread); {@code cancelled} runs when the sheet (or the sign-in window) is closed without signing in.
     * Either may be null.
     */
    public static boolean allow(Activity activity, Feature feature, String scId, Runnable resume, Runnable cancelled) {
        boolean need;
        try {
            need = isNeeded(activity, feature, scId);
        } catch (RuntimeException e) {
            return true; // a broken check never locks anyone out
        }
        if (!need) return true;
        boolean shown;
        try {
            // third review (LOW): ask() says itself whether its sheet is on screen (an older sheet's "open" never counts)
            shown = ask(activity, feature, resume, cancelled);
        } catch (RuntimeException e) {
            shown = false;
        }
        // review (LOW): nothing could be shown: the caller's "closed without signing in" path, once (never ungated)
        if (!shown && cancelled != null) {
            try {
                cancelled.run();
            } catch (RuntimeException ignored) {
                // the screen is going away anyway
            }
        }
        return false;
    }

    /** The rule with this phone's facts. */
    public static boolean isNeeded(Context context, Feature feature, String scId) {
        Context app = context.getApplicationContext();
        boolean signedIn = AuthGuard.verifyHardwareBoundSession(app);
        if (signedIn) return false;
        if (!canSignIn(app)) return false;
        boolean demo = false;
        boolean first = false;
        int own = 0;
        if (feature == Feature.NEW_PROJECT || feature == Feature.RUN || feature == Feature.EXPORT) {
            String firstId = null;
            java.util.Map<String, java.util.HashMap<String, Object>> known = listData();
            for (String id : projectIds()) {
                if (isDemo(id, known)) {
                    if (id.equals(scId)) demo = true;
                    continue;
                }
                own++;
                if (firstId == null || Long.parseLong(id) < Long.parseLong(firstId)) firstId = id;
            }
            first = scId != null && scId.equals(firstId);
        }
        return needed(feature, false, true, own, demo, first);
    }

    /** Sign-in can work right now (see the class comment). */
    static boolean canSignIn(Context app) {
        if (!signInWorks(app)) return false;
        AppControl.Config config = AppControl.cached(app);
        return config == null || config.signInGates;
    }

    /** v2.1.8: signing in can work right now (the gates' switch aside: the welcome sheet asks whatever it says). */
    static boolean signInWorks(Context app) {
        if (!SignatureGuard.trusted() || AuthGuard.isUnavailable() || !TokenStore.supported()) return false;
        // review (MEDIUM): GitHub must have answered in this run (app-control read from it), not only Android's
        // "validated" network: a blocked github.com, an outage or a captive portal never locks anything
        if (!AppControl.fetchedOnline()) return false;
        if (android.os.SystemClock.elapsedRealtime() < standAsideUntil) return false;
        return online(app);
    }

    /** A network that reaches the internet (validated), as Android sees it. */
    static boolean online(Context app) {
        try {
            ConnectivityManager cm = (ConnectivityManager) app.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            Network n = cm.getActiveNetwork();
            NetworkCapabilities caps = n == null ? null : cm.getNetworkCapabilities(n);
            return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** The project ids in the list ({@code mysc/list/<id>/project}). */
    static java.util.List<String> projectIds() {
        java.util.List<String> out = new java.util.ArrayList<>();
        File list = new File(android.os.Environment.getExternalStorageDirectory(), ".sketchware/mysc/list");
        String[] names = list.list();
        if (names == null) return out;
        for (String name : names) {
            if (name.matches("\\d{1,9}") && new File(list, name + "/project").isFile()) out.add(name);
        }
        return out;
    }

    /** Home's last project list (name and package of each project), keyed by id; empty before Home has read it. */
    private static java.util.Map<String, java.util.HashMap<String, Object>> listData() {
        java.util.Map<String, java.util.HashMap<String, Object>> out = new java.util.HashMap<>();
        java.util.List<java.util.HashMap<String, Object>> list = a.a.a.GC.lastList();
        if (list != null) for (java.util.HashMap<String, Object> p : list) out.put(String.valueOf(p.get("sc_id")), p);
        return out;
    }

    /**
     * review (MEDIUM): a demo made by v2.0.3 / v2.0.4 has no mark: Demos.isDemo then needs the project's name and
     * package (Home's list, else the project's own list file).
     */
    private static boolean isDemo(String scId, java.util.Map<String, java.util.HashMap<String, Object>> known) {
        java.util.HashMap<String, Object> p = known.get(scId);
        if (p == null) {
            p = new java.util.HashMap<>();
            p.put("sc_id", scId);
            File mark = new File(android.os.Environment.getExternalStorageDirectory(), ".sketchware/data/" + scId + "/"
                    + com.sketchware.ai.project.Demos.MARK);
            if (!mark.isFile()) {
                try {
                    java.util.HashMap<String, Object> read = a.a.a.lC.b(scId);
                    if (read != null) p = read;
                } catch (RuntimeException ignored) {
                    // unreadable: counted as the user's own
                }
            }
        }
        return com.sketchware.ai.project.Demos.isDemo(p);
    }

    /** Shows the sheet; true once it is on screen. */
    private static boolean ask(Activity activity, Feature feature, Runnable resume, Runnable cancelled) {
        if (activity.isFinishing() || activity.isDestroyed()) {
            // allow() runs the caller's cancel when nothing was shown: nothing here
            return false;
        }
        AlertDialog previous = open;
        Runnable previousCancelled = openCancelled;
        Activity previousOwner = openOwner.get();
        open = null;
        openCancelled = null;
        openOwner = new java.lang.ref.WeakReference<>(null);
        if (previous != null && previous.isShowing()) {
            try {
                previous.setOnDismissListener(null);
                previous.dismiss();
            } catch (RuntimeException ignored) {
            }
            // review (LOW): the replaced sheet's caller hears that it closed (an Export screen behind it closes);
            // second review (LOW): not when that screen is already gone (a re-created screen shares its token: its old
            // finish() would close the new one)
            if (previousCancelled != null && previousOwner != null && previousOwner != activity
                    && !previousOwner.isFinishing() && !previousOwner.isDestroyed()) {
                previousCancelled.run();
            }
        }
        ScrollView scroll = new ScrollView(activity);
        final boolean[] toWindow = {false};
        final AlertDialog[] made = new AlertDialog[1];
        scroll.addView(content(activity, feature, x -> {
            toWindow[0] = true;
            made[0].dismiss();
            openWindow(activity, feature, resume, cancelled);
        }, x -> made[0].dismiss()));
        AlertDialog dialog = new ObAlertBuilder(activity, R.style.SketchwareAI_GlassAlertDialog).setView(scroll).create();
        made[0] = dialog;
        dialog.setOnDismissListener(d -> {
            if (open == dialog) {
                open = null;
                openCancelled = null;
            }
            if (!toWindow[0] && cancelled != null) cancelled.run();
        });
        // second review (LOW): remembered only once on screen (a show() that throws never leaves a "showing" sheet)
        dialog.show();
        open = dialog;
        openCancelled = cancelled;
        openOwner = new java.lang.ref.WeakReference<>(activity);
        return true;
    }

    private static void openWindow(Activity activity, Feature feature, Runnable resume, Runnable cancelled) {
        if (activity.isFinishing() || activity.isDestroyed()) {
            if (cancelled != null) cancelled.run();
            return;
        }
        final boolean[] done = {false};
        GitHubInAppAuthDialog.show(activity, new GitHubInAppAuthDialog.Done() {
            @Override
            public void signedIn(String login) {
                if (done[0]) return;
                done[0] = true;
                AuthGuard.reset();
                GitHubSession.changed();
                MAIN.post(() -> {
                    if (activity.isFinishing() || activity.isDestroyed()) return;
                    Toast.makeText(activity.getApplicationContext(), "Signed in as @" + login + ". Going on: "
                            + feature.action + ".", Toast.LENGTH_SHORT).show();
                    if (resume != null) resume.run();
                });
            }

            @Override
            public void closed() {
                if (done[0]) return;
                done[0] = true;
                // third review (LOW): not for a screen already gone (a re-created screen shares its token: the old
                // screen's finish() would close the new one)
                if (cancelled != null) MAIN.post(() -> {
                    if (!activity.isFinishing() && !activity.isDestroyed()) cancelled.run();
                });
            }
        });
    }

    /** The sheet's column: header, why, what happens after, Sign in with GitHub, Not now. */
    static LinearLayout content(Activity activity, Feature feature, View.OnClickListener go, View.OnClickListener later) {
        GitHubViews v = new GitHubViews(activity);
        LinearLayout content = new LinearLayout(activity);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(v.dp(20), v.dp(8), v.dp(20), v.dp(8));
        // v2.1.8 (owner's wording): "100% Free — Unlock Advanced Features"
        content.addView(v.header(R.drawable.ob_ic_github, "100% Free — Unlock Advanced Features",
                "Sign in with GitHub to " + feature.action));
        TextView why = v.line(feature.why, false);
        why.setTextColor(v.color(R.color.ob_text));
        content.addView(why, v.full(-1, 14));
        TextView after = v.line("After signing in, it goes on by itself. Your projects stay on this phone.", false);
        after.setTextSize(13);
        content.addView(after, v.full(-1, 8));
        TextView signIn = v.pill("Sign In (100% Free)", true, true, go);
        signIn.setGravity(Gravity.CENTER);
        content.addView(signIn, v.full(52, 18));
        content.addView(v.glassPill("Not now", true, later), v.full(48, 10));
        return content;
    }
}
