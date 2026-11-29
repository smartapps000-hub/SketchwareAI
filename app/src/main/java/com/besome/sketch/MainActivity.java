package com.besome.sketch;

import android.Manifest;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.Settings;
import android.util.Log;
import android.view.MenuItem;
import android.view.ViewGroup;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.widget.Toolbar;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.fragment.app.Fragment;
import androidx.viewpager.widget.ViewPager;

import com.besome.sketch.lib.base.BasePermissionAppCompatActivity;
import com.google.android.material.snackbar.Snackbar;
import com.sketchware.ai.migration.ImportProgressDialog;
import com.sketchware.ai.migration.LegacyImportController;
import com.sketchware.ai.migration.LegacyProjectMigrator;
import com.sketchware.ai.storage.StorageAccess;
import com.sketchware.remod.R;

import java.io.File;
import java.io.IOException;

import a.a.a.DB;
import a.a.a.GB;
import a.a.a.GC;
import a.a.a.Xf;
import a.a.a.aB;
import a.a.a.bB;
import a.a.a.gg;
import a.a.a.nd;
import a.a.a.oB;
import a.a.a.sB;
import a.a.a.wq;
import a.a.a.xB;
import mod.SketchwareUtil;
import mod.agus.jcoderz.lib.FileUtil;
import mod.hey.studios.project.backup.BackupFactory;
import mod.hey.studios.project.backup.BackupRestoreManager;
import mod.hey.studios.util.Helper;
import mod.hilal.saif.activities.tools.ConfigActivity;
import mod.ilyasse.activities.about.AboutModActivity;
import mod.jbk.util.LogUtil;
import mod.tyron.backup.CallBackTask;
import mod.tyron.backup.SingleCopyAsyncTask;

public class MainActivity extends BasePermissionAppCompatActivity implements ViewPager.e {

    /** v2.1.0: the Honey-Drop bottom bar (in place of the side drawer and the floating + button). */
    private com.sketchware.ai.ui.HoneyDropBar bar;
    private ViewPager viewPager;
    private DB u;
    private CoordinatorLayout coordinator;
    private Snackbar storageAccessDenied;
    private GC projectsFragment = null;
    /** Guards against stacking the import offer when onResume runs repeatedly. */
    private AlertDialog importOffer;
    private ImportProgressDialog importProgress;
    private final LegacyImportController.Listener importListener = new LegacyImportController.Listener() {
        @Override
        public void onProgress(LegacyProjectMigrator.Progress progress) {
            LegacyImportController controller = LegacyImportController.get(MainActivity.this);
            if (!controller.isInBackground()) {
                showImportProgress().update(progress);
            }
        }

        @Override
        public void onFinished(LegacyProjectMigrator.Result result) {
            onLegacyImportFinished(result);
        }
    };

    @Override
    // ViewPager.OnPageChangeListener#onPageScrollStateChanged(int)
    public void a(int state) {
    }

    @Override
    // ViewPager.OnPageChangeListener#onPageScrolled(int, float, int)
    public void a(int position, float positionOffset, int positionOffsetPixels) {
    }

    @Override
    // onRequestPermissionsResult but for Storage access only, and only when granted
    public void g(int i) {
        if (i == 9501) {
            if (storageAccessDenied != null && storageAccessDenied.j()) {
                storageAccessDenied.c();
            }
            maybeOfferLegacyImport();

            if (viewPager.getCurrentItem() == 0 && projectsFragment != null) {
                projectsFragment.refreshProjectsList();
            }
        }
    }

    @Override
    public void h(int i) {
        Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(Uri.parse("package:" + getApplicationContext().getPackageName()));
        startActivityForResult(intent, i);
    }

    @Override
    public void l() {
        s();
    }

    private void selectPageZero() {
        if (viewPager != null) {
            // ViewPager#setCurrentItem(int, boolean)
            viewPager.a(0, true);
        }
    }

    @Override
    public void m() {
        s();
    }

    public void n() {
        if (projectsFragment != null) {
            projectsFragment.a(false);
        }
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        invalidateOptionsMenu();
        if (resultCode == RESULT_OK) {
            switch (requestCode) {
                case 105:
                    sB.a(this, data.getBooleanExtra("onlyConfig", true));
                    selectPageZero();
                    break;

                case 111:
                    invalidateOptionsMenu();
                    break;

                case 113:
                    if (data != null && data.getBooleanExtra("not_show_popup_anymore", false)) {
                        u.a("U1I2", (Object) false);
                    }
                    break;

                case 212:
                    if (!(data.getStringExtra("save_as_new_id") == null ? "" : data.getStringExtra("save_as_new_id")).isEmpty() && j()) {
                        projectsFragment.refreshProjectsList();
                    }
                    break;
            }
        }
    }

    @Override
    public void onBackPressed() {
        // v2.1.0: Back on Home leaves the app. v2.1.2: the app goes to the background as Android 12+ does for a launcher
        // screen (the tab screens kept behind Home would otherwise come up, and the next start is instant)
        // v2.1.2 review (MEDIUM): a Home opened by another app (a .swb from a file manager) closes and returns to it
        android.content.Intent start = getIntent();
        String action = start == null ? null : start.getAction();
        if (action != null && !android.content.Intent.ACTION_MAIN.equals(action)) {
            // second review (LOW): in the app's own task it goes to the background like the launcher's Home; in another
            // app's task (a file manager started it there) it closes with any tab it opened, back to that app
            if (!inOwnTask()) {
                finishAffinity();
                return;
            }
            // third review (LOW): a second Home (a .swb opened into the app's task) closes, the first comes forward
            if (!isTaskRoot()) {
                finish();
                try {
                    startActivity(new android.content.Intent(this, MainActivity.class)
                            .setAction(android.content.Intent.ACTION_MAIN)
                            .addFlags(android.content.Intent.FLAG_ACTIVITY_REORDER_TO_FRONT));
                } catch (RuntimeException ignored) {
                    // the task shows what is below
                }
                return;
            }
        }
        if (!moveTaskToBack(true)) finish();
    }

    /** v2.1.2: whether this screen is in one of the app's own tasks (not in a file manager's that started it). */
    private boolean inOwnTask() {
        try {
            android.app.ActivityManager am = getSystemService(android.app.ActivityManager.class);
            if (am == null) return true;
            for (android.app.ActivityManager.AppTask t : am.getAppTasks()) {
                android.app.ActivityManager.RecentTaskInfo info = t.getTaskInfo();
                @SuppressWarnings("deprecation")
                int id = android.os.Build.VERSION.SDK_INT >= 29 ? info.taskId : info.id;
                if (id == getTaskId()) return true;
            }
            return false;
        } catch (RuntimeException e) {
            return true;
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        tryLoadingCustomizedAppStrings();
        setContentView(R.layout.main);
        // v2.1.2: the sign-in's record on this phone (read off the main thread; an update since the last start noted)
        com.sketchware.ai.github.SessionLog.load(this);
        com.sketchware.ai.github.SessionLog.appStarted(this);
        // v2.1.2 (zero-lag): the account card's Keystore read done ahead, off the main thread
        com.sketchware.ai.github.GitHubSession.warmUp(this);
        // v2.1.5: the check for new apps of followed creators (again at each start: the job isn't kept across restarts)
        com.sketchware.ai.github.FollowWatch.schedule(this);
        // v2.1.2 review (LOW): an update's download notification left by a stopped process goes
        com.sketchware.ai.github.AppUpdater.clearStaleNotice(this);

        u = new DB(getApplicationContext(), "U1");
        int u1I0 = u.a("U1I0", -1);
        long u1I1 = u.e("U1I1");
        if (u1I1 <= 0) {
            u.a("U1I1", System.currentTimeMillis());
        }
        if (System.currentTimeMillis() - u1I1 > /* (a day) */ 1000 * 60 * 60 * 24) {
            u.a("U1I0", Integer.valueOf(u1I0 + 1));
        }

        Toolbar toolbar = findViewById(R.id.toolbar);
        a(toolbar);
        // The glass header draws its own menu pill, so the action bar's home arrow stays hidden.
        d().d(false);
        d().e(false);
        com.sketchware.ai.ui.ObsidianWindow.apply(this);
        setUpGlassHeader();
        ImageView logo = findViewById(R.id.img_title_logo);
        logo.setOnClickListener(v -> invalidateOptionsMenu());
        d().a("");
        bar = findViewById(R.id.ob_honey_bar);
        bar.setListener(this::openTab);

        viewPager = findViewById(R.id.viewpager);
        viewPager.setAdapter(new PagerAdapter(getSupportFragmentManager()));
        // ViewPager#addOnPageChangeListener(ViewPager.OnPageChangeListener)
        viewPager.a(this);

        coordinator = findViewById(R.id.layout_coordinator);

        // Nothing touches /sdcard/.sketchware (and no import starts) until access is granted.
        // Without it, the user is sent to the system settings; onResume re-checks on return.
        boolean hasStorageAccess = j();
        if (!hasStorageAccess) {
            showNoticeNeedStorageAccess();
        } else {
            // v1.9.8: release notices from config/app-control.json (background, notices only, never a lock);
            // v2.1.0: as the startup gate, 3.5 s after the list shows: update first, then sign-in and the one-device check
            com.sketchware.ai.github.AppControl.scheduleGate(this);
        }

        if (Intent.ACTION_VIEW.equals(getIntent().getAction())) {
            Uri data = getIntent().getData();
            if (data != null) {
                // TODO: Progress indicator while restoring project, possibly from background + notifications
                // v2.1.7 review (LOW): a .swb opened from another app is an import: a sign-in first, the copy after it
                Runnable importOpened = () -> new SingleCopyAsyncTask(data, this, new CallBackTask() {
                    @Override
                    public void onCopyPreExecute() {
                    }

                    @Override
                    public void onCopyProgressUpdate(int progress) {
                    }

                    @Override
                    public void onCopyPostExecute(String path, boolean wasSuccessful, String reason) {
                        if (wasSuccessful) {
                            BackupRestoreManager manager = new BackupRestoreManager(MainActivity.this, projectsFragment);

                            if (BackupFactory.zipContainsFile(path, "local_libs")) {
                                new com.sketchware.ai.ui.ObAlertBuilder(MainActivity.this)
                                        .setTitle("Warning")
                                        .setMessage(BackupRestoreManager.getRestoreIntegratedLocalLibrariesMessage(false, -1, -1, null))
                                        .setPositiveButton("Copy", (dialog, which) -> manager.doRestore(path, true))
                                        .setNegativeButton("Don't copy", (dialog, which) -> manager.doRestore(path, false))
                                        .setNeutralButton(R.string.common_word_cancel, null)
                                        .show();
                            } else {
                                manager.doRestore(path, true);
                            }

                            // Clear intent so it doesn't duplicate
                            getIntent().setData(null);
                        } else {
                            SketchwareUtil.toastError("Failed to copy backup file to temporary location: " + reason, Toast.LENGTH_LONG);
                        }
                    }
                }).execute(data);
                if (com.sketchware.ai.github.SignInGate.allow(this, com.sketchware.ai.github.SignInGate.Feature.IMPORT,
                        null, importOpened, null)) {
                    importOpened.run();
                }
            }
        } else if (hasStorageAccess && !LegacyProjectMigrator.shouldOffer(this)
                && !ConfigActivity.isSettingEnabled(ConfigActivity.SETTING_SKIP_MAJOR_CHANGES_REMINDER)) {
            aB dialog = new aB(this);
            dialog.b("New changes in v6.4.0");
            dialog.a("Just as a reminder; There have been many changes since v6.3.0 fix1, " +
                    "and it's important to know them all if you want your projects to still work.\n" +
                    "You can view all changes whenever you want at the updated About Sketchware Pro screen.");

            dialog.b("View", v -> {
                dialog.dismiss();
                Intent launcher = new Intent(this, AboutModActivity.class);
                launcher.putExtra("select", "majorChanges");
                startActivity(launcher);
            });
            dialog.a("Close", Helper.getDialogDismissListener(dialog));
            dialog.configureDefaultButton("Never show again", v -> {
                ConfigActivity.setSetting(ConfigActivity.SETTING_SKIP_MAJOR_CHANGES_REMINDER, true);
                dialog.dismiss();
            });
            dialog.show();
        }
    }

    @Override
    public void onDestroy() {
        if (importProgress != null) importProgress.dismiss();
        if (importOffer != null && importOffer.isShowing()) importOffer.dismiss();
        super.onDestroy();
        xB.b().a();
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent != null && intent.getBooleanExtra(LegacyImportController.EXTRA_SHOW_IMPORT_PROGRESS, false)) {
            LegacyImportController controller = LegacyImportController.get(this);
            if (controller.isRunning()) controller.moveToForeground();
        }
    }

    @Override
    public void onPause() {
        LegacyImportController.get(this).detach(importListener);
        super.onPause();
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        return super.onOptionsItemSelected(item);
    }

    @Override
    public void onResume() {
        super.onResume();
        tabOpening = false;
        // v2.1.0: back from a tab: the drop flows back to Home
        if (bar != null && bar.selected() != com.sketchware.ai.ui.HoneyDropBar.HOME) {
            bar.select(com.sketchware.ai.ui.HoneyDropBar.HOME, true);
        }
        // review (LOW): never left slid away (a list that can't scroll any more can't bring it back)
        if (bar != null) bar.setScrolledAway(false);
        // v1.9.9: the sign-in screen first when app-control.json requires it (it can't be dismissed); v2.1.0: only once
        // the startup gate (update first) has cleared
        if (com.sketchware.ai.github.AppControl.gatePassed() && !com.sketchware.ai.github.AuthGuard.check(this)) return;
        // v2.1.8: GitHub's 8-hour token renewed with its refresh token before anything uses it (background)
        com.sketchware.ai.github.TokenRefresher.renewIfDueAsync(this);
        // v2.1.0: this phone was signed out because the account signed in on another phone: said once
        com.sketchware.ai.github.SingleDeviceGuard.showSignedOut(this);
        if (com.sketchware.ai.github.AppControl.gatePassed()) com.sketchware.ai.github.SingleDeviceGuard.check(this);
        // v2.1.8: the welcome sheet, when the first start couldn't show it (offline, another window over Home)
        if (com.sketchware.ai.github.AppControl.gatePassed()) com.sketchware.ai.github.WelcomeSignIn.maybeShowSoon(this);
        // v2.0.0: with a network, in the background: the GitHub session (a revoked token signs out), app-control.json,
        // and the projects that wait for their first backup
        com.sketchware.ai.github.GitHubSession.recheckOnline(this);
        com.sketchware.ai.github.AppControl.refresh(this);
        com.sketchware.ai.github.CloudSync.get(this).syncPendingSoon();
        // v2.1.7: the course feed (at most every 6 h) and the users counter's daily ping (only after the user agreed)
        com.sketchware.ai.guide.Tutorials.refresh(this);
        com.sketchware.ai.guide.UsersCounter.ping(this);
        /* Check if the device is running low on storage space */
        long freeMegabytes = GB.c();
        if (freeMegabytes < 100 && freeMegabytes > 0) {
            showNoticeNotEnoughFreeStorageSpace();
        }
        if (j() && storageAccessDenied != null && storageAccessDenied.j()) {
            storageAccessDenied.c();
        }

        LegacyImportController controller = LegacyImportController.get(this);
        if (getIntent() != null && getIntent().getBooleanExtra(LegacyImportController.EXTRA_SHOW_IMPORT_PROGRESS, false)) {
            getIntent().removeExtra(LegacyImportController.EXTRA_SHOW_IMPORT_PROGRESS);
            if (controller.isRunning()) controller.moveToForeground();
        }
        if (controller.isRunning() && !controller.isInBackground()) {
            showImportProgress();
        }
        controller.attach(importListener);
        if (j()) {
            maybeOfferLegacyImport();
        }
        // v2.1.0: storage access granted from the system settings: the startup gate starts now (once per process)
        if (j()) com.sketchware.ai.github.AppControl.scheduleGate(this);
        // v1.9.8: an app-control.json notice that couldn't be shown yet
        com.sketchware.ai.github.AppControl.showPending(this);
    }

    /**
     * Offers to copy projects from a Sketchware Pro install into Sketchware AI's own folder.
     * Only ever shown once storage access is granted, never while an import runs, and at most
     * once at a time. Offered again after an interrupted import, to resume it.
     */
    private void maybeOfferLegacyImport() {
        if (!StorageAccess.isGranted(this) || isFinishing()) return;
        if (importOffer != null && importOffer.isShowing()) return;
        LegacyImportController controller = LegacyImportController.get(this);
        if (controller.isRunning() || !LegacyProjectMigrator.shouldOffer(this)) return;

        int count = LegacyProjectMigrator.legacyProjectCount();
        boolean resume = LegacyProjectMigrator.wasInterrupted(this);
        importOffer = new com.sketchware.ai.ui.ObAlertBuilder(this, R.style.SketchwareAI_GlassAlertDialog)
                .setTitle(resume ? "Resume moving projects back" : "Move projects back to /.sketchware")
                .setMessage(resume
                        ? "Moving your Sketchware AI projects back to /.sketchware did not finish. "
                        + "Continue? Projects already moved are skipped."
                        : "Sketchware AI now uses the original folder /.sketchware again, exactly like "
                        + "Sketchware Pro 6.4.0, so old backups and libraries work as they are.\n\n"
                        + "Found " + count + (count == 1 ? " project" : " projects")
                        + " saved by earlier versions in /.sketchware_ai. Copy the ones /.sketchware "
                        + "doesn't have (or has an older copy of), with their libraries and custom "
                        + "blocks, into /.sketchware? Older copies are kept in "
                        + "/.sketchware/backups/sketchware_ai_merge. /.sketchware_ai is not changed.")
                .setPositiveButton(resume ? "Resume" : "Move back", (dialog, which) -> startLegacyImport())
                .setNegativeButton("Not now", null)
                .setNeutralButton("Don't ask again",
                        (dialog, which) -> LegacyProjectMigrator.markDeclined(this))
                .create();
        importOffer.setCanceledOnTouchOutside(false);
        importOffer.show();
    }

    private void startLegacyImport() {
        if (!StorageAccess.isGranted(this)) {
            showNoticeNeedStorageAccess();
            return;
        }
        LegacyImportController controller = LegacyImportController.get(this);
        showImportProgress();
        controller.attach(importListener);
        controller.start();
    }

    private ImportProgressDialog showImportProgress() {
        if (importProgress == null) {
            importProgress = new ImportProgressDialog(this, new ImportProgressDialog.Callbacks() {
                @Override
                public void onRunInBackground() {
                    requestNotificationPermissionIfNeeded();
                    LegacyImportController.get(MainActivity.this).moveToBackground();
                    SketchwareUtil.toast("Import continues in the background", Toast.LENGTH_SHORT);
                }

                @Override
                public void onStop() {
                    LegacyImportController.get(MainActivity.this).cancel();
                }
            });
        }
        LegacyProjectMigrator.Progress last = LegacyImportController.get(this).lastProgress();
        if (last != null) importProgress.update(last);
        if (!isFinishing()) importProgress.show();
        return importProgress;
    }

    /** Android 13+: the background progress notification needs POST_NOTIFICATIONS. */
    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= 33) {
            String permission = "android.permission.POST_NOTIFICATIONS";
            if (checkSelfPermission(permission) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{permission}, 9502);
            }
        }
    }

    private void onLegacyImportFinished(LegacyProjectMigrator.Result result) {
        if (importProgress != null) {
            importProgress.dismiss();
            importProgress = null;
        }
        if (isFinishing()) return;
        if (result.isSuccess()) {
            SketchwareUtil.toast(ImportProgressDialog.summary(result), Toast.LENGTH_LONG);
        } else {
            new com.sketchware.ai.ui.ObAlertBuilder(this, R.style.SketchwareAI_GlassAlertDialog)
                    .setTitle(result.cancelled ? "Import stopped" : "Import failed")
                    .setMessage(ImportProgressDialog.summary(result))
                    .setPositiveButton(android.R.string.ok, null)
                    .show();
        }
        if (projectsFragment != null) {
            projectsFragment.refreshProjectsList();
        }
    }

    private void showNoticeNeedStorageAccess() {
        aB dialog = new aB(this);
        dialog.b(Helper.getResString(R.string.common_message_permission_title_storage));
        dialog.a(R.drawable.color_about_96);
        if (StorageAccess.usesAllFilesAccess()) {
            dialog.a("Sketchware AI keeps your projects, libraries and builds in /.sketchware. "
                    + "On Android 11 and newer this needs \"All files access\".\n\n"
                    + "Tap Settings, switch on \"Allow access to manage all files\", then come back.");
            dialog.b(Helper.getResString(R.string.common_word_settings), v -> {
                dialog.dismiss();
                requestStorageAccess(9501);
            });
            dialog.a(Helper.getResString(R.string.common_word_cancel), v -> {
                dialog.dismiss();
                s();
            });
        } else {
            dialog.a(Helper.getResString(R.string.common_message_permission_need_load_project));
            dialog.b(Helper.getResString(R.string.common_word_ok), v -> {
                dialog.dismiss();
                requestStorageAccess(9501);
            });
        }
        dialog.setCancelable(false);
        dialog.show();
    }

    private void showNoticeNotEnoughFreeStorageSpace() {
        aB dialog = new aB(this);
        dialog.b(Helper.getResString(R.string.common_message_insufficient_storage_space_title));
        dialog.a(R.drawable.high_priority_96_red);
        dialog.a(Helper.getResString(R.string.common_message_insufficient_storage_space));
        dialog.b(Helper.getResString(R.string.common_word_ok),
                Helper.getDialogDismissListener(dialog));
        dialog.show();
    }

    public void s() {
        if (storageAccessDenied == null || !storageAccessDenied.j()) {
            storageAccessDenied = Snackbar.a(coordinator, Helper.getResString(R.string.common_message_permission_denied), -2);
            storageAccessDenied.a(Helper.getResString(R.string.common_word_settings), v -> {
                storageAccessDenied.c();
                requestStorageAccess(9501);
            });
            storageAccessDenied.f(Color.YELLOW);
            storageAccessDenied.n();
        }
    }

    @Override
    // ViewPager.OnPageChangeListener#onPageSelected(int)
    public void b(int position) {
        if (position == 0) {
            if (j() && projectsFragment != null && projectsFragment.getProjectsCount() == 0) {
                projectsFragment.refreshProjectsList();
            }
            projectsFragment.showCreateNewProjectLayout();
        }
    }

    /**
     * v2.1.0 (owner's 16 Nov directive "Honey-Drop bottom bar, full-screen tabs"): a tab of the bar opens its own
     * full-screen screen (Back on its first page asks to close it; Home's onResume then lets the drop flow back).
     */
    private void openTab(int tab) {
        // second review (LOW): one tab screen at a time (a second tap before the first screen is in front)
        if (tabOpening) return;
        Intent intent = null;
        switch (tab) {
            case com.sketchware.ai.ui.HoneyDropBar.CREATE:
                if (com.sketchware.ai.github.AppControl.updateRequired()
                        && com.sketchware.ai.github.AppControl.showUpdateAgain(this)) {
                    bar.select(com.sketchware.ai.ui.HoneyDropBar.HOME, true);
                    return;
                }
                if (projectsFragment != null && projectsFragment.openCreate()) {
                    tabOpening = true;
                    return;
                }
                bar.select(com.sketchware.ai.ui.HoneyDropBar.HOME, true);
                return;
            case com.sketchware.ai.ui.HoneyDropBar.GITHUB:
                intent = com.sketchware.ai.ui.TabScreens.asTab(new Intent(this,
                        com.sketchware.ai.github.GitHubBackupsActivity.class), "GitHub");
                break;
            case com.sketchware.ai.ui.HoneyDropBar.STORE:
                intent = com.sketchware.ai.github.PlayStoreActivity.tab(this);
                break;
            case com.sketchware.ai.ui.HoneyDropBar.COMMUNITY:
                intent = com.sketchware.ai.github.CommunityActivity.tab(this);
                break;
            case com.sketchware.ai.ui.HoneyDropBar.SETTINGS:
                intent = com.sketchware.ai.ui.TabScreens.asTab(new Intent(this, com.sketchware.ai.ui.SettingsActivity.class),
                        "Settings");
                break;
            default:
                return;
        }
        try {
            // v2.1.2 (owner's 21 Nov directive "keep each tab's scroll position and navigation state"): a tab still open
            // behind Home comes back as it was
            startActivity(com.sketchware.ai.ui.TabScreens.reopen(intent));
            // v2.1.3: a 150 ms fade instead of Android's ~400 ms screen animation
            overridePendingTransition(R.anim.ob_tab_in, R.anim.ob_tab_hold);
            tabOpening = true;
        } catch (RuntimeException e) {
            bar.select(com.sketchware.ai.ui.HoneyDropBar.HOME, true);
        }
    }

    /** A tab screen was started and Home hasn't come back yet. */
    private boolean tabOpening;

    /** v2.1.0: the projects list scrolled (down: the bar slides away; up: it comes back). */
    public void projectsScrolled(boolean down) {
        if (bar != null) bar.setScrolledAway(down);
    }

    /** Glass header: the search pill swaps the title for a live filter (v2.1.0: no menu pill, no drawer). */
    private void setUpGlassHeader() {
        View titleBlock = findViewById(R.id.ob_title_block);
        android.widget.EditText searchField = findViewById(R.id.ob_search_field);
        ImageView search = findViewById(R.id.ob_search);
        search.setOnClickListener(v -> {
            boolean open = searchField.getVisibility() != View.VISIBLE;
            android.view.inputmethod.InputMethodManager imm =
                    (android.view.inputmethod.InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            if (open) {
                titleBlock.setVisibility(View.GONE);
                searchField.setVisibility(View.VISIBLE);
                search.setImageResource(R.drawable.ob_ic_close);
                search.setContentDescription("Close search");
                searchField.requestFocus();
                imm.showSoftInput(searchField, 0);
            } else {
                searchField.setText("");
                imm.hideSoftInputFromWindow(searchField.getWindowToken(), 0);
                searchField.setVisibility(View.GONE);
                titleBlock.setVisibility(View.VISIBLE);
                search.setImageResource(R.drawable.ob_ic_search);
                search.setContentDescription("Search projects");
            }
        });
        searchField.addTextChangedListener(new android.text.TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                if (projectsFragment != null) projectsFragment.setSearchQuery(s.toString());
            }

            @Override
            public void afterTextChanged(android.text.Editable s) {
            }
        });
    }

    /** Header subtitle, e.g. "5 projects · Android 17 ready". */
    public void setProjectCount(int count) {
        TextView subtitle = findViewById(R.id.ob_subtitle);
        if (subtitle != null) {
            subtitle.setText(count + (count == 1 ? " project" : " projects") + " · Android 17 ready");
        }
    }

    private void tryLoadingCustomizedAppStrings() {
        // Refresh extracted provided strings file if necessary
        oB oB = new oB();
        try {
            File extractedStringsProvidedXml = new File(wq.m());
            if (oB.a(getApplicationContext(), "localization/strings.xml") !=
                    (extractedStringsProvidedXml.exists() ? extractedStringsProvidedXml.length() : 0)) {
                oB.a(extractedStringsProvidedXml);
                oB.a(getApplicationContext(), "localization/strings.xml", wq.m());
            }
        } catch (Exception e) {
            String message = "Couldn't extract default strings to storage";
            SketchwareUtil.toastError(message + ": " + e.getMessage());
            LogUtil.e("MainActivity", message, e);
        }

        // Actual loading part
        if (xB.b().b(getApplicationContext())) {
            bB.a(getApplicationContext(),
                    Helper.getResString(R.string.message_strings_xml_loaded),
                    0, 80, 0, 128).show();
        }
    }

    private class PagerAdapter extends gg {

        public PagerAdapter(Xf xf) {
            super(xf);
        }

        @Override
        // PagerAdapter#getCount()
        public int a() {
            return 1;
        }

        @Override
        // FragmentPagerAdapter#instantiateItem(ViewGroup, int)
        public Object a(ViewGroup container, int position) {
            Fragment fragment = (Fragment) super.a(container, position);
            projectsFragment = (GC) fragment;
            return fragment;
        }

        @Override
        // FragmentPagerAdapter#getItem(int)
        public Fragment c(int position) {
            return new GC();
        }

        @Override
        // PagerAdapter#getPageTitle(int)
        public CharSequence a(int position) {
            return Helper.getResString(R.string.main_tab_title_myproject);
        }
    }
}
