package com.besome.sketch.design;

import static mod.SketchwareUtil.getDip;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.content.Context;
import android.content.DialogInterface;
import android.content.DialogInterface.OnCancelListener;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.util.Pair;
import android.view.Gravity;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.view.View.OnClickListener;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.PopupMenu;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.widget.Toolbar;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.content.FileProvider;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.fragment.app.Fragment;
import androidx.viewpager.widget.ViewPager;

import com.besome.sketch.beans.ProjectFileBean;
import com.besome.sketch.common.SrcViewerActivity;
import com.besome.sketch.editor.manage.ManageCollectionActivity;
import com.besome.sketch.editor.manage.font.ManageFontActivity;
import com.besome.sketch.editor.manage.image.ManageImageActivity;
import com.besome.sketch.editor.manage.library.ManageLibraryActivity;
import com.besome.sketch.editor.manage.sound.ManageSoundActivity;
import com.besome.sketch.editor.manage.view.ManageViewActivity;
import com.besome.sketch.editor.view.ProjectFileSelector;
import com.besome.sketch.lib.base.BaseAppCompatActivity;
import com.besome.sketch.lib.ui.CustomViewPager;
import com.besome.sketch.tools.CompileLogActivity;
import com.google.android.material.snackbar.Snackbar;
import com.google.android.material.tabs.TabLayout;
import com.sketchware.remod.R;
import com.topjohnwu.superuser.Shell;

import java.io.File;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;

import a.a.a.DB;
import a.a.a.Dp;
import a.a.a.GB;
import a.a.a.MA;
import a.a.a.Xf;
import a.a.a.aB;
import a.a.a.bB;
import a.a.a.bC;
import a.a.a.br;
import a.a.a.cC;
import a.a.a.gg;
import a.a.a.jC;
import a.a.a.jr;
import a.a.a.kC;
import a.a.a.lC;
import a.a.a.mB;
import a.a.a.rs;
import a.a.a.wq;
import a.a.a.yB;
import a.a.a.yq;
import a.a.a.zy;
import dev.aldi.sayuti.editor.manage.ManageCustomAttributeActivity;
import dev.aldi.sayuti.editor.manage.ManageLocalLibraryActivity;
import io.github.rosemoe.sora.langs.java.JavaLanguage;
import io.github.rosemoe.sora.widget.CodeEditor;
import io.github.rosemoe.sora.widget.component.Magnifier;
import io.github.rosemoe.sora.widget.schemes.EditorColorScheme;
import mod.SketchwareUtil;
import mod.agus.jcoderz.editor.manage.permission.ManagePermissionActivity;
import mod.agus.jcoderz.editor.manage.resource.ManageResourceActivity;
import mod.agus.jcoderz.lib.FileUtil;
import mod.hey.studios.activity.managers.assets.ManageAssetsActivity;
import mod.hey.studios.activity.managers.java.ManageJavaActivity;
import mod.hey.studios.activity.managers.nativelib.ManageNativelibsActivity;
import mod.hey.studios.build.BuildSettingsDialog;
import mod.hey.studios.compiler.kotlin.KotlinCompilerBridge;
import mod.hey.studios.project.custom_blocks.CustomBlocksDialog;
import mod.hey.studios.project.proguard.ManageProguardActivity;
import mod.hey.studios.project.proguard.ProguardHandler;
import mod.hey.studios.project.stringfog.ManageStringfogActivity;
import mod.hey.studios.project.stringfog.StringfogHandler;
import mod.hey.studios.util.Helper;
import mod.hilal.saif.activities.android_manifest.AndroidManifestInjection;
import mod.hilal.saif.activities.tools.ConfigActivity;
import mod.jbk.build.BuildProgressReceiver;
import mod.jbk.code.CodeEditorColorSchemes;
import mod.jbk.code.CodeEditorLanguages;
import mod.jbk.diagnostic.CompileErrorSaver;
import mod.jbk.diagnostic.MissingFileException;
import mod.jbk.util.LogUtil;
import mod.khaled.logcat.LogReaderActivity;

public class DesignActivity extends BaseAppCompatActivity implements OnClickListener {

    private static final int REQUEST_CODE_VIEW_MANAGER = 208;
    private static final int REQUEST_CODE_IMAGE_MANAGER = 209;
    private static final int REQUEST_CODE_SOUND_MANAGER = 217;
    private static final int REQUEST_CODE_LIBRARY_MANAGER = 226;
    private static final int REQUEST_CODE_FONT_MANAGER = 228;
    private static final int REQUEST_CODE_COLLECTION_MANAGER = 233;
    private static final int REQUEST_CODE_SOURCE_CODE_VIEWER = 240;
    /** v1.8.8: the design editor's Code tab. */
    private com.sketchware.ai.editor.CodeTabFragment codeTab;
    /** v1.8.8: set when ProjectLoader has loaded the project (the Code tab waits for it). */
    private volatile boolean projectReady;

    public boolean isProjectReady() {
        return projectReady;
    }
    /** v1.8.8 Java editor (com.sketchware.ai.editor.JavaEditorActivity). */
    private static final int REQUEST_CODE_JAVA_EDITOR = 241;

    private ImageView xmlLayoutOrientation;
    private boolean B = false;
    private int currentTabNumber;
    private UnsavedChangesSaver unsavedChangesSaver = null;
    private String sc_id;
    private CustomViewPager viewPager;
    private CoordinatorLayout coordinatorLayout;
    private DrawerLayout drawer;
    private yq q;
    private DB r;
    private DB t;
    /**
     * The Run-Button in bottom right corner
     */
    private Button runProject;
    private ProjectFileSelector projectFileSelector;
    private jr viewTabAdapter = null;
    private rs eventTabAdapter = null;
    private br componentTabAdapter = null;

    /**
     * Saves the app's version information to the currently opened Sketchware project file.
     */
    private void saveVersionCodeInformationToProject() {
        HashMap<String, Object> projectMetadata = lC.b(sc_id);
        if (projectMetadata != null) {
            projectMetadata.put("sketchware_ver", GB.d(getApplicationContext()));
            lC.b(sc_id, projectMetadata);
        }
    }

    private void loadProject(boolean haveSavedState) {
        jC.a(sc_id, haveSavedState);
        jC.b(sc_id, haveSavedState);
        kC var2 = jC.d(sc_id, haveSavedState);
        jC.c(sc_id, haveSavedState);
        cC.c(sc_id);
        bC.d(sc_id);
        if (!haveSavedState) {
            var2.f();
            var2.g();
            var2.e();
        }
    }

    public void b(boolean var1) {
        if (var1) {
            viewPager.l();
        } else {
            viewPager.k();
        }
    }

    /**
     * Shows a Snackbar indicating that a problem occurred while compiling. The user can click on "SHOW" to get to {@link CompileLogActivity}.
     *
     * @param error The error, to be later displayed as text in {@link CompileLogActivity}
     */
    private void indicateCompileErrorOccurred(String error) {
        new CompileErrorSaver(q.sc_id).writeLogsToFile(error);
        if (android.os.Looper.myLooper() != android.os.Looper.getMainLooper()) {
            // v1.9.8: the snackbar is shown from the main thread (the build fails on its own thread)
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                try {
                    showCompileErrorSnackbar(error);
                } catch (Throwable t) {
                    LogUtil.e("DesignActivity", "Couldn't show the compile log snackbar", t);
                }
            });
            return;
        }
        showCompileErrorSnackbar(error);
    }

    private void showCompileErrorSnackbar(String error) {
        Snackbar snackbar = Snackbar.a(coordinatorLayout, "Show compile log", -2 /* BaseTransientBottomBar.LENGTH_INDEFINITE */);
        snackbar.a(Helper.getResString(R.string.common_word_show), v -> {
            if (!mB.a()) {
                snackbar.c();
                Intent intent = new Intent(getApplicationContext(), CompileLogActivity.class);
                intent.putExtra("error", error);
                intent.putExtra("sc_id", sc_id);
                intent.putExtra(CompileLogActivity.EXTRA_FROM_EDITOR, true);
                intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(intent);
            }
        });
        /* Set the text color to yellow */
        snackbar.f(Color.YELLOW);
        snackbar.n();
    }

    /**
     * A build finished but something was skipped, downgraded or needs attention (see
     * {@link com.sketchware.ai.project.BuildWarnings}): never silent. The warnings are saved as
     * the last compile log and a Snackbar offers to show them.
     */
    private void indicateBuildWarnings(String report, int count) {
        new CompileErrorSaver(q.sc_id).writeLogsToFile(report);
        int autoFixes = 0;
        for (int at = report.indexOf("auto-fix: "); at >= 0; at = report.indexOf("auto-fix: ", at + 1)) autoFixes++;
        int others = Math.max(0, count - autoFixes);
        String headline = autoFixes == 0
                ? "Built with " + count + (count == 1 ? " warning" : " warnings")
                : "Build succeeded with " + autoFixes + (autoFixes == 1 ? " auto-fix" : " auto-fixes")
                + (others > 0 ? " and " + others + (others == 1 ? " warning" : " warnings") : "");
        Snackbar snackbar = Snackbar.a(coordinatorLayout, headline, 0 /* BaseTransientBottomBar.LENGTH_LONG */);
        snackbar.a(Helper.getResString(R.string.common_word_show), v -> {
            if (!mB.a()) {
                snackbar.c();
                Intent intent = new Intent(getApplicationContext(), CompileLogActivity.class);
                intent.putExtra("error", report);
                intent.putExtra("sc_id", sc_id);
                intent.putExtra(CompileLogActivity.EXTRA_FROM_EDITOR, true);
                intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(intent);
            }
        });
        snackbar.f(0xFFFFB877);
        snackbar.n();
    }

    @Override
    public void finish() {
        jC.a();
        cC.a();
        bC.a();
        setResult(RESULT_CANCELED, getIntent());
        super.finish();
    }

    private void checkForUnsavedProjectData() {
        if (jC.c(sc_id).g() || jC.b(sc_id).g() || jC.d(sc_id).q() || jC.a(sc_id).d() || jC.a(sc_id).c()) {
            askIfToRestoreOldUnsavedProjectData();
        }
    }

    private void generateProjectDebugFiles() {
        q.b(jC.b(sc_id), jC.a(sc_id), jC.c(sc_id));
    }

    /**
     * Opens the debug APK to install.
     */
    private void installBuiltApk() {
        if (!ConfigActivity.isSettingEnabled(ConfigActivity.SETTING_ROOT_AUTO_INSTALL_PROJECTS)) {
            requestPackageInstallerInstall();
        } else {
            File apkUri = new File(q.finalToInstallApkPath);
            long length = apkUri.length();
            Shell.getShell(shell -> {
                if (shell.isRoot()) {
                    List<String> stdout = new LinkedList<>();
                    List<String> stderr = new LinkedList<>();

                    Shell.cmd("cat " + apkUri + " | pm install -S " + length).to(stdout, stderr).submit(result -> {
                        if (result.isSuccess()) {
                            SketchwareUtil.toast("Package installed successfully!");
                            if (ConfigActivity.isSettingEnabled(ConfigActivity.SETTING_ROOT_AUTO_OPEN_AFTER_INSTALLING)) {
                                Intent launcher = getPackageManager().getLaunchIntentForPackage(q.packageName);
                                if (launcher != null) {
                                    startActivity(launcher);
                                } else {
                                    SketchwareUtil.toastError("Couldn't launch project, either not installed or not with launcher activity.");
                                }
                            }
                        } else {
                            String sharedErrorMessage = "Failed to install package, result code: " + result.getCode() + ". ";
                            SketchwareUtil.toastError(sharedErrorMessage + "Logs are available in /Internal storage/.sketchware/debug.txt", Toast.LENGTH_LONG);
                            LogUtil.e("DesignActivity", sharedErrorMessage + "stdout: " + stdout + ", stderr: " + stderr);
                        }
                    });
                } else {
                    SketchwareUtil.toastError("No root access granted. Continuing using default package install prompt.");
                    requestPackageInstallerInstall();
                }
            });
        }
    }

    private void requestPackageInstallerInstall() {
        Intent intent = new Intent(Intent.ACTION_VIEW);
        if (Build.VERSION.SDK_INT >= 24) {
            Uri apkUri = FileProvider.a(getApplicationContext(), getApplicationContext().getPackageName() + ".provider", new File(q.finalToInstallApkPath));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            intent.addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        } else {
            intent.setDataAndType(Uri.fromFile(new File(q.finalToInstallApkPath)), "application/vnd.android.package-archive");
        }

        startActivity(intent);
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        switch (requestCode) {
            case REQUEST_CODE_VIEW_MANAGER:
                if (resultCode == RESULT_OK) {
                    if (projectFileSelector != null) {
                        projectFileSelector.syncState();
                    }
                    if (viewTabAdapter != null) {
                        viewTabAdapter.n();
                    }
                }
                break;

            case REQUEST_CODE_IMAGE_MANAGER:
                if (resultCode == RESULT_OK) {
                    if (viewTabAdapter != null) {
                        viewTabAdapter.i();
                    }
                }
                break;

            case REQUEST_CODE_SOUND_MANAGER:
            case REQUEST_CODE_FONT_MANAGER:
                break;

            case 223:
                if (resultCode == RESULT_OK) {
                    if (eventTabAdapter != null) {
                        eventTabAdapter.refreshEvents();
                    }
                }
                break;

            case REQUEST_CODE_JAVA_EDITOR:
                if (resultCode == RESULT_OK && eventTabAdapter != null) {
                    // events, MoreBlocks and variables may have changed
                    eventTabAdapter.refreshEvents();
                }
                if (codeTab != null) codeTab.refresh();
                break;

            case 224:
                if (resultCode == RESULT_OK) {
                    if (componentTabAdapter != null) {
                        componentTabAdapter.d();
                    }
                }
                break;

            case REQUEST_CODE_LIBRARY_MANAGER:
                if (resultCode == RESULT_OK) {
                    if (projectFileSelector != null) {
                        projectFileSelector.syncState();
                    }
                }
                break;

            case REQUEST_CODE_COLLECTION_MANAGER:
                if (resultCode == RESULT_OK) {
                    viewTabAdapter.j();
                }
                break;

            case 263:
                if (resultCode == RESULT_OK) {
                    projectFileSelector.setXmlFileName(data.getParcelableExtra("project_file"));
                }
                break;

            case 462:
                if (resultCode == RESULT_OK && data.getBooleanExtra("req_update_design_activity", false)) {
                    viewTabAdapter.j();
                }
                break;
        }
    }

    @Override
    public void onBackPressed() {
        if (drawer.f(Gravity.END)) {
            drawer.a(Gravity.END);
        } else if (viewTabAdapter.g()) {
            viewTabAdapter.a(false);
        } else {
            if (currentTabNumber > 0) {
                currentTabNumber--;
                viewPager.setCurrentItem(currentTabNumber);
            } else if (t.c("P12I2")) {
                k();
                new SaveChangesProjectCloser(getApplicationContext()).execute();
            } else {
                showSaveBeforeQuittingDialog();
            }
        }
    }

    @Override
    public void onClick(View v) {
        if (!mB.a()) {
            if (v.getId() == R.id.btn_execute) {
                // v1.9.9: building needs a sign-in when app-control.json requires it
                if (!com.sketchware.ai.github.AuthGuard.check(this)) return;
                // v2.1.7: Run of a project other than the first own one (or a demo) needs a sign-in; Run goes on after it
                if (!com.sketchware.ai.github.SignInGate.allow(this, com.sketchware.ai.github.SignInGate.Feature.RUN, sc_id, () -> onClick(v), null)) return;
                com.sketchware.ai.project.LibraryHeal.userStartedBuild();
                com.sketchware.ai.project.BuiltInCache.userStartedBuild();
                new BuildAsyncTask(getApplicationContext()).execute();
            } else if (v.getId() == R.id.btn_compiler_opt) {
                PopupMenu popupMenu = new PopupMenu(new android.view.ContextThemeWrapper(this, R.style.Ob_PopupTheme), findViewById(R.id.btn_compiler_opt));
                Menu menu = popupMenu.getMenu();

                // TODO: Add nice title item(s) which are smaller, can't be selected, etc.
                menu.add(Menu.NONE, 1, Menu.NONE, "Build Settings");
                menu.add(Menu.NONE, 2, Menu.NONE, "Clean temporary files");
                menu.add(Menu.NONE, 3, Menu.NONE, "Show last compile error");
                menu.add(Menu.NONE, 5, Menu.NONE, "Show source code");
                // v1.8.8: the current activity's Java code, editable; saving turns it into blocks
                menu.add(Menu.NONE, 6, Menu.NONE, "Edit Java code");
                if (FileUtil.isExistFile(q.finalToInstallApkPath)) {
                    menu.add(Menu.NONE, 4, Menu.NONE, "Install last built APK");
                }

                popupMenu.setOnMenuItemClickListener(item -> {
                    switch (item.getItemId()) {
                        case 1:
                            new BuildSettingsDialog(DesignActivity.this, sc_id).show();
                            break;

                        case 2:
                            new Thread(() -> {
                                FileUtil.deleteFile(q.projectMyscPath);
                                runOnUiThread(() ->
                                        SketchwareUtil.toast("Done cleaning temporary files!"));
                            }).start();
                            break;

                        case 3:
                            new CompileErrorSaver(sc_id).showLastErrors(DesignActivity.this);
                            break;

                        case 4:
                            if (FileUtil.isExistFile(q.finalToInstallApkPath)) {
                                installBuiltApk();
                            } else {
                                SketchwareUtil.toast("APK doesn't exist anymore");
                            }
                            break;

                        case 5:
                            showCurrentActivitySrcCode();
                            break;

                        case 6:
                            toJavaEditor();
                            break;

                        default:
                            return false;
                    }

                    return true;
                });

                popupMenu.show();
            }
        }
    }

    @Override
    public boolean dispatchTouchEvent(android.view.MotionEvent event) {
        if (canvasQuickEdit == null) {
            canvasQuickEdit = new com.sketchware.ai.editor.CanvasQuickEdit(this);
        }
        canvasQuickEdit.onTouchEvent(event);
        return super.dispatchTouchEvent(event);
    }

    /** Double-tap a widget on the canvas to edit its text. */
    private com.sketchware.ai.editor.CanvasQuickEdit canvasQuickEdit;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.design);
        if (!j()) {
            finish();
        }
        // v1.9.9: opening a project needs a sign-in when app-control.json requires it
        if (!com.sketchware.ai.github.AuthGuard.check(this)) {
            finish();
            return;
        }

        if (savedInstanceState == null) {
            sc_id = getIntent().getStringExtra("sc_id");
        } else {
            sc_id = savedInstanceState.getString("sc_id");
        }
        com.sketchware.ai.editor.DesignTheme.load(sc_id);
        // v1.9.0: the canvas opens at the project's target device (Project Configuration); the header's Device switches it
        com.sketchware.ai.editor.ViewportViewEditor.select(com.sketchware.ai.project.DeviceTargets.of(
                new mod.hey.studios.project.ProjectSettings(sc_id)));

        r = new DB(getApplicationContext(), "P1");
        t = new DB(getApplicationContext(), "P12");

        Toolbar toolbar = findViewById(R.id.toolbar);
        a(toolbar);
        // Title/subtitle live in the header's own marquee TextViews (see design.xml).
        d().a("");
        TextView headerTitle = findViewById(R.id.ob_editor_title);
        TextView headerSubtitle = findViewById(R.id.ob_editor_subtitle);
        headerSubtitle.setText("#" + sc_id + " · main.xml");
        headerTitle.setSelected(true);
        headerSubtitle.setSelected(true);
        findViewById(R.id.layout_main_logo).setVisibility(View.GONE);
        d().d(true);
        d().e(true);
        toolbar.setNavigationIcon(R.drawable.ob_ic_back);
        toolbar.setNavigationContentDescription("Back to projects");
        com.sketchware.ai.ui.ObsidianWindow.apply(this);
        toolbar.setNavigationOnClickListener(Helper.getBackPressedClickListener(this));
        toolbar.setPopupTheme(R.style.ThemeOverlay_ToolbarMenu);
        com.sketchware.ai.ui.CompactToolbar.apply(toolbar, headerTitle, headerSubtitle);
        // Replaced empty anonymous class with null
        getSupportFragmentManager().a((Xf.c) null);
        drawer = findViewById(R.id.drawer_layout);
        drawer.setDrawerLockMode(1 /* DrawerLayout#LOCK_MODE_LOCKED_CLOSED */);
        coordinatorLayout = findViewById(R.id.layout_coordinator);
        runProject = findViewById(R.id.btn_execute);
        runProject.setText(Helper.getResString(R.string.common_word_run));
        runProject.setOnClickListener(this);
        findViewById(R.id.btn_compiler_opt).setOnClickListener(this);
        xmlLayoutOrientation = findViewById(R.id.img_orientation);
        projectFileSelector = findViewById(R.id.file_selector);
        projectFileSelector.setScId(sc_id);
        projectFileSelector.setOnSelectedFileChangeListener((i, projectFileBean) -> {
            if (projectFileBean != null) {
                // Header subtitle follows the open file: "#630 · main.xml".
                headerSubtitle.setText("#" + sc_id + " · " + (i == 0 ? projectFileBean.getXmlName() : projectFileBean.getJavaName()));
            }
            if (i == 0) {
                if (viewTabAdapter != null && projectFileBean != null) {
                    int orientation = projectFileBean.orientation;
                    if (orientation == ProjectFileBean.ORIENTATION_PORTRAIT) {
                        xmlLayoutOrientation.setImageResource(R.drawable.ic_screen_portrait_grey600_24dp);
                    } else if (orientation == ProjectFileBean.ORIENTATION_LANDSCAPE) {
                        xmlLayoutOrientation.setImageResource(R.drawable.ic_screen_landscape_grey600_24dp);
                    } else {
                        xmlLayoutOrientation.setImageResource(R.drawable.ic_screen_rotation_grey600_24dp);
                    }
                    viewTabAdapter.a(projectFileBean);
                }
            } else if (i == 1) {
                if (eventTabAdapter != null) {
                    if (projectFileBean != null) {
                        eventTabAdapter.setCurrentActivity(projectFileBean);
                        eventTabAdapter.refreshEvents();
                    } else {
                        return;
                    }
                }
                if (componentTabAdapter != null && projectFileBean != null) {
                    componentTabAdapter.a(projectFileBean);
                    componentTabAdapter.d();
                }
            }
        });
        viewPager = findViewById(R.id.viewpager);
        viewPager.setAdapter(new ViewPagerAdapter(getSupportFragmentManager(), this));
        viewPager.setOffscreenPageLimit(3);
        viewPager.a(new ViewPager.e() {

            @Override
            public void a(int i) {
            }

            @Override
            public void a(int i, float v, int i1) {
            }

            @Override
            public void b(int i) {
                if (currentTabNumber == 1) {
                    if (eventTabAdapter != null) {
                        eventTabAdapter.c();
                    }
                } else if (currentTabNumber == 2 && componentTabAdapter != null) {
                    componentTabAdapter.c();
                }
                if (i == 0) {
                    if (viewTabAdapter != null) {
                        viewTabAdapter.c(true);
                        xmlLayoutOrientation.setVisibility(View.VISIBLE);
                        projectFileSelector.setFileType(0);
                        projectFileSelector.syncState();
                    }
                } else if (i == 1) {
                    if (viewTabAdapter != null) {
                        xmlLayoutOrientation.setVisibility(View.GONE);
                        viewTabAdapter.c(false);
                        projectFileSelector.setFileType(1);
                        projectFileSelector.syncState();
                        if (eventTabAdapter != null) {
                            eventTabAdapter.refreshEvents();
                        }
                    }
                } else if (i == 2) {
                    if (viewTabAdapter != null) {
                        viewTabAdapter.c(false);
                        xmlLayoutOrientation.setVisibility(View.GONE);
                        projectFileSelector.setFileType(1);
                        projectFileSelector.syncState();
                        if (componentTabAdapter != null) {
                            componentTabAdapter.d();
                        }
                    }
                } else {
                    // v1.8.8 Code tab
                    if (viewTabAdapter != null) {
                        viewTabAdapter.c(false);
                        xmlLayoutOrientation.setVisibility(View.GONE);
                        projectFileSelector.setFileType(1);
                        projectFileSelector.syncState();
                    }
                    if (codeTab != null) codeTab.refresh();
                }
                currentTabNumber = i;
            }
        });
        viewPager.getAdapter().b();
        // Event and Component tabs are classic light layouts: re-colour them for the Obsidian
        // ground (the View tab's editor is tagged "obsidian" and left untouched).
        com.sketchware.ai.ui.ObsidianAdapter.adaptLive(viewPager);
        View propertyPanel = findViewById(R.id.view_property);
        if (propertyPanel != null) com.sketchware.ai.ui.ObsidianAdapter.adaptLive(propertyPanel);
        ((TabLayout) findViewById(R.id.tab_layout)).setupWithViewPager(viewPager);
    }

    @Override
    public boolean onCreateOptionsMenu(Menu menu) {
        getMenuInflater().inflate(R.menu.design_menu, menu);
        // v1.9.0: canvas device viewports (phone, foldable, tablet, Wear OS, TV)
        MenuItem device = menu.add(Menu.NONE, MENU_DEVICE, 105, "Device");
        device.setIcon(R.drawable.ob_ic_devices_menu);
        device.setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS);
        return true;
    }

    /** v1.9.0: menu id of the header's Device action (not a resource: no new pinned id). */
    private static final int MENU_DEVICE = 0x5D1E;

    /** v1.9.0: the canvas viewports, each with its size and Material 3 window size class; the current one checked. */
    private void showDevicePicker() {
        View anchor = findViewById(MENU_DEVICE);
        if (anchor == null) anchor = findViewById(R.id.toolbar);
        PopupMenu popupMenu = new PopupMenu(new android.view.ContextThemeWrapper(this, R.style.Ob_PopupTheme), anchor);
        Menu menu = popupMenu.getMenu();
        String current = com.sketchware.ai.editor.ViewportViewEditor.selected();
        String[] targets = com.sketchware.ai.project.DeviceTargets.ALL;
        for (int i = 0; i < targets.length; i++) {
            MenuItem choice = menu.add(Menu.NONE, i, i, com.sketchware.ai.project.DeviceTargets.viewport(targets[i]).describe());
            choice.setCheckable(true);
            choice.setChecked(targets[i].equals(current));
        }
        menu.setGroupCheckable(Menu.NONE, true, true);
        popupMenu.setOnMenuItemClickListener(choice -> {
            int index = choice.getItemId();
            if (index < 0 || index >= targets.length) return false;
            com.sketchware.ai.editor.ViewportViewEditor.select(targets[index]);
            String target = new mod.hey.studios.project.ProjectSettings(sc_id)
                    .getValue(com.sketchware.ai.project.DeviceTargets.SETTING, com.sketchware.ai.project.DeviceTargets.PHONE);
            mod.SketchwareUtil.toast(com.sketchware.ai.project.DeviceTargets.viewport(targets[index]).describe()
                    + (targets[index].equals(target) || targets[index].equals(com.sketchware.ai.project.DeviceTargets.PHONE)
                    ? "" : ". Preview only: set the target device in Project Configuration for the manifest."));
            return true;
        });
        popupMenu.show();
    }

    @Override
    public boolean onOptionsItemSelected(MenuItem item) {
        int itemId = item.getItemId();
        if (itemId == MENU_DEVICE) {
            showDevicePicker();
            return true;
        }
        if (itemId == R.id.design_actionbar_titleopen_drawer) {
            if (!drawer.f(Gravity.END)) {
                drawer.h(Gravity.END);
            }
        } else if (itemId == R.id.design_option_menu_title_save_project) {
            k();
            new ProjectSaver(getApplicationContext()).execute();
        }

        return super.onOptionsItemSelected(item);
    }

    @Override
    public void onPostCreate(Bundle savedInstanceState) {
        super.onPostCreate(savedInstanceState);
        k();

        HashMap<String, Object> projectInfo = lC.b(sc_id);
        d().a("");
        ((TextView) findViewById(R.id.ob_editor_title)).setText(yB.c(projectInfo, "my_ws_name"));
        q = new yq(getApplicationContext(), wq.d(sc_id), projectInfo);

        try {
            new ProjectLoader(getBaseContext(), savedInstanceState).execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (!j()) {
            finish();
        }
        // "Build again" in the compile log's AI Diagnostic sheet: run the same build as Run.
        if (CompileLogActivity.consumeRebuildRequest(sc_id) && runProject != null) {
            runProject.post(() -> {
                if (runProject.isEnabled()) runProject.performClick();
            });
        }

        long freeMegabytes = GB.c();
        if (freeMegabytes < 100L && freeMegabytes > 0L) {
            warnAboutInsufficientStorageSpace();
        }
    }

    @Override
    public void onSaveInstanceState(Bundle outState) {
        outState.putString("sc_id", sc_id);
        projectFileSelector.onSaveInstanceState(outState);
        super.onSaveInstanceState(outState);
        if (!j()) {
            finish();
        }

        if (unsavedChangesSaver != null && !unsavedChangesSaver.isCancelled()) {
            unsavedChangesSaver.cancel(true);
        }

        if (!B) {
            unsavedChangesSaver = new UnsavedChangesSaver(getApplicationContext());
            unsavedChangesSaver.execute();
        }
    }

    /**
     * Show a dialog asking about saving the project before quitting.
     */
    private void showSaveBeforeQuittingDialog() {
        aB dialog = new aB(this);
        dialog.b(Helper.getResString(R.string.design_quit_title_exit_projet));
        dialog.a(R.drawable.exit_96);
        dialog.a(Helper.getResString(R.string.design_quit_message_confirm_save));
        dialog.b(Helper.getResString(R.string.design_quit_button_save_and_exit), v -> {
            if (!mB.a()) {
                dialog.dismiss();
                try {
                    k();
                    new SaveChangesProjectCloser(getApplicationContext()).execute();
                } catch (Exception e) {
                    e.printStackTrace();
                    h();
                }
            }
        });
        dialog.a(Helper.getResString(R.string.common_word_exit), v -> {
            if (!mB.a()) {
                dialog.dismiss();
                try {
                    k();
                    new DiscardChangesProjectCloser(getApplicationContext()).execute();
                } catch (Exception e) {
                    e.printStackTrace();
                    h();
                }
            }
        });
        dialog.configureDefaultButton(Helper.getResString(R.string.common_word_cancel),
                Helper.getDialogDismissListener(dialog));
        dialog.show();
    }

    /**
     * Show a dialog warning the user about low free space.
     */
    private void warnAboutInsufficientStorageSpace() {
        aB dialog = new aB(this);
        dialog.b(Helper.getResString(R.string.common_word_warning));
        dialog.a(R.drawable.break_warning_96_red);
        dialog.a(Helper.getResString(R.string.common_message_insufficient_storage_space));
        dialog.b(Helper.getResString(R.string.common_word_ok),
                Helper.getDialogDismissListener(dialog));
        dialog.show();
    }

    private void askIfToRestoreOldUnsavedProjectData() {
        B = true;
        aB dialog = new aB(this);
        dialog.a(R.drawable.data_backup_96);
        dialog.b(Helper.getResString(R.string.design_restore_data_title));
        dialog.a(Helper.getResString(R.string.design_restore_data_message_confirm));
        dialog.b(Helper.getResString(R.string.common_word_restore), v -> {
            if (!mB.a()) {
                boolean g = jC.c(sc_id).g();
                boolean g2 = jC.b(sc_id).g();
                boolean q = jC.d(sc_id).q();
                boolean d = jC.a(sc_id).d();
                boolean c = jC.a(sc_id).c();
                if (g) {
                    jC.c(sc_id).h();
                }
                if (g2) {
                    jC.b(sc_id).h();
                }
                if (q) {
                    jC.d(sc_id).r();
                }
                if (d) {
                    jC.a(sc_id).h();
                }
                if (c) {
                    jC.a(sc_id).f();
                }
                if (g) {
                    jC.b(sc_id).a(jC.c(sc_id));
                    jC.a(sc_id).a(jC.c(sc_id).d());
                }
                if (g2 || g) {
                    jC.a(sc_id).a(jC.b(sc_id));
                }
                if (q) {
                    jC.a(sc_id).b(jC.d(sc_id));
                    jC.a(sc_id).c(jC.d(sc_id));
                    jC.a(sc_id).a(jC.d(sc_id));
                }
                projectFileSelector.syncState();
                B = false;
                dialog.dismiss();
            }
        });
        dialog.a(Helper.getResString(R.string.common_word_no), v -> {
            B = false;
            dialog.dismiss();
        });
        dialog.setCancelable(false);
        dialog.show();
    }

    private void showCurrentActivitySrcCode() {
        ProgressDialog progress = new ProgressDialog(DesignActivity.this, com.sketchware.remod.R.style.SketchwareAI_GlassAlertDialog);
        progress.setMessage("Generating source...");
        progress.setCancelable(false);
        progress.show();

        new Thread(() -> {
            String filename = projectFileSelector.getFileName();
            final String source = new yq(getApplicationContext(), sc_id).getFileSrc(filename, jC.b(sc_id), jC.a(sc_id), jC.c(sc_id));

            AlertDialog.Builder dialogBuilder = new com.sketchware.ai.ui.ObAlertBuilder(DesignActivity.this)
                    .setTitle(filename)
                    .setCancelable(false)
                    .setPositiveButton("Dismiss", null);

            runOnUiThread(() -> {
                if (isFinishing()) return;
                progress.dismiss();

                CodeEditor editor = new CodeEditor(DesignActivity.this);
                editor.setTypefaceText(Typeface.MONOSPACE);
                editor.setEditable(false);
                editor.setTextSize(14);
                editor.setText(!source.equals("") ? source : "Failed to generate source.");
                editor.getComponent(Magnifier.class).setWithinEditorForcibly(true);

                if (filename.endsWith(".xml")) {
                    editor.setColorScheme(CodeEditorColorSchemes.GITHUB);
                    editor.setEditorLanguage(CodeEditorLanguages.XML);
                } else {
                    editor.setColorScheme(new EditorColorScheme());
                    editor.setEditorLanguage(new JavaLanguage());
                }

                AlertDialog dialog = dialogBuilder.create();
                dialog.setView(editor,
                        (int) getDip(24),
                        (int) getDip(8),
                        (int) getDip(24),
                        (int) getDip(8));
                dialog.show();
            });
        }).start();
    }

    /**
     * Opens {@link LogReaderActivity}.
     */
    void toLogReader() {
        Intent intent = new Intent(getApplicationContext(), LogReaderActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("sc_id", sc_id);
        startActivity(intent);
    }

    /**
     * Opens {@link ManageCollectionActivity}.
     */
    void toCollectionManager() {
        launchActivity(ManageCollectionActivity.class, REQUEST_CODE_COLLECTION_MANAGER);
    }

    /**
     * Opens {@link AndroidManifestInjection}.
     */
    void toAndroidManifestManager() {
        launchActivity(AndroidManifestInjection.class, null,
                new Pair<>("file_name", projectFileSelector.currentJavaFileName));
    }

    /**
     * Opens {@link ManageCustomAttributeActivity}.
     */
    void toAppCompatInjectionManager() {
        launchActivity(ManageCustomAttributeActivity.class, null,
                new Pair<>("file_name", projectFileSelector.currentXmlFileName));
    }

    /**
     * Opens {@link ManageAssetsActivity}.
     */
    void toAssetManager() {
        launchActivity(ManageAssetsActivity.class, null);
    }

    /**
     * Shows a {@link CustomBlocksDialog}.
     */
    void toCustomBlocksViewer() {
        CustomBlocksDialog.show(this, sc_id);
    }

    /**
     * Opens {@link ManageJavaActivity}.
     */
    void toJavaManager() {
        launchActivity(ManageJavaActivity.class, null,
                new Pair<>("pkgName", q.packageName));
    }

    /**
     * Opens the Library Resolver (v1.8.8; it replaces {@link ManageLocalLibraryActivity}).
     */
    void toLocalLibraryManager() {
        launchActivity(com.sketchware.ai.library.LibraryResolverActivity.class, null);
    }

    /**
     * Opens {@link ManageNativelibsActivity}.
     */
    void toNativeLibraryManager() {
        launchActivity(ManageNativelibsActivity.class, null);
    }

    /**
     * Opens {@link ManagePermissionActivity}.
     */
    void toPermissionManager() {
        launchActivity(ManagePermissionActivity.class, null);
    }

    /**
     * Opens {@link ManageProguardActivity}.
     */
    void toProGuardManager() {
        launchActivity(ManageProguardActivity.class, null);
    }

    /**
     * Opens {@link ManageResourceActivity}.
     */
    void toResourceManager() {
        launchActivity(ManageResourceActivity.class, null);
    }

    /**
     * Opens {@link ManageStringfogActivity}.
     */
    void toStringFogManager() {
        launchActivity(ManageStringfogActivity.class, null);
    }

    /**
     * Opens {@link ManageFontActivity}.
     */
    void toFontManager() {
        launchActivity(ManageFontActivity.class, REQUEST_CODE_FONT_MANAGER);
    }

    /**
     * Opens {@link ManageImageActivity}.
     */
    void toImageManager() {
        launchActivity(ManageImageActivity.class, REQUEST_CODE_IMAGE_MANAGER);
    }

    /**
     * Opens {@link ManageLibraryActivity}.
     */
    void toLibraryManager() {
        launchActivity(ManageLibraryActivity.class, REQUEST_CODE_LIBRARY_MANAGER);
    }

    /**
     * Opens {@link ManageViewActivity}.
     */
    void toViewManager() {
        launchActivity(ManageViewActivity.class, REQUEST_CODE_VIEW_MANAGER);
    }

    /**
     * Opens {@link ManageSoundActivity}.
     */
    void toSoundManager() {
        launchActivity(ManageSoundActivity.class, REQUEST_CODE_SOUND_MANAGER);
    }

    /** v1.8.8: the current activity's Java code in the Java editor. */
    private void toJavaEditor() {
        String javaName = projectFileSelector == null ? null : projectFileSelector.currentJavaFileName;
        if (javaName == null || javaName.isEmpty()) {
            SketchwareUtil.toast("Open an activity first");
            return;
        }
        startActivityForResult(com.sketchware.ai.editor.JavaEditorActivity.intent(getApplicationContext(), sc_id, javaName),
                REQUEST_CODE_JAVA_EDITOR);
    }

    /**
     * Opens {@link SrcViewerActivity}.
     */
    void toSourceCodeViewer() {
        String current = "";
        if (viewPager.getCurrentItem() == 0) {
            try {
                current = viewTabAdapter.d().getXmlName();
            } catch (Exception ignored) {
            }
        } else if (viewPager.getCurrentItem() == 1) {
            try {
                current = eventTabAdapter.getCurrentActivity().getJavaName();
            } catch (Exception ignored) {
            }
        }
        launchActivity(SrcViewerActivity.class, REQUEST_CODE_SOURCE_CODE_VIEWER, new Pair<>("current", current));
    }

    @SafeVarargs
    private final void launchActivity(Class<? extends Activity> toLaunch, Integer optionalRequestCode, Pair<String, String>... extras) {
        Intent intent = new Intent(getApplicationContext(), toLaunch);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("sc_id", sc_id);
        for (Pair<String, String> extra : extras) {
            intent.putExtra(extra.first, extra.second);
        }

        if (optionalRequestCode == null) {
            startActivity(intent);
        } else {
            startActivityForResult(intent, optionalRequestCode);
        }
    }

    private class BuildAsyncTask extends MA implements OnCancelListener, BuildProgressReceiver {

        private final BuildingDialog dialog;
        private boolean canceled = false;

        public BuildAsyncTask(Context context) {
            super(context);
            DesignActivity.this.a((MA) this);
            dialog = new BuildingDialog(DesignActivity.this);
            maybeShow();
            dialog.setIsCancelableOnBackPressed(false);
        }

        /**
         * Reverts c (the "Run"-Button) to its original state,
         * usually called after compilation was successful.
         * <p>
         * This closes the dialog, reverts u (the "Run"-Button)'s text and clickable property,
         * and clears the FLAG_KEEP_SCREEN_ON flag.
         */
        @Override
        public void a() {
            dismiss();
            runProject.setText(Helper.getResString(R.string.common_word_run));
            runProject.setClickable(true);
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }

        /**
         * Shows a Toast about APK build having failed, closes the dialog,
         * reverts u (the "Run"-Button) and clears the FLAG_KEEP_SCREEN_ON flag.
         *
         * @param str Ignored parameter, for some reason
         */
        @Override
        public void a(String str) {
            runOnUiThread(() -> {
                dismiss();
                SketchwareUtil.toastError("APK build failed");
                runProject.setText(Helper.getResString(R.string.common_word_run));
                runProject.setClickable(true);
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @Override
        protected void onProgressUpdate(String... values) {
            setProgress(values[0]);
        }

        @Override
        public void b() {
            if (canceled) {
                cancel(true);
            } else {
                try {
                    publishProgress("Deleting temporary files...");
                    com.sketchware.ai.buildmap.BuildMap.begin(sc_id, q.projectMyscPath);
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.PREPARE);
                    FileUtil.deleteFile(q.projectMyscPath);
                    try {
                        // The editor's working copy on disk is what this build is made from (the same call
                        // the editor makes when it goes to the background): the build's record can then say
                        // later whether the project changed since.
                        jC.a(sc_id).k();
                    } catch (RuntimeException e) {
                        LogUtil.e("DesignActivity$BuildAsyncTask", "Couldn't write the working copy", e);
                    }

                    q.c(a);
                    q.a();
                    /* Extract project type template */
                    q.a(a, wq.e("600"));
                    if (yB.a(lC.b(sc_id), "custom_icon")) {
                        q.a(wq.e()
                                + File.separator + sc_id
                                + File.separator + "icon.png");
                    }

                    kC kC = jC.d(sc_id);
                    kC.b(q.resDirectoryPath + File.separator + "drawable-xhdpi");
                    kC = jC.d(sc_id);
                    kC.c(q.resDirectoryPath + File.separator + "raw");
                    kC = jC.d(sc_id);
                    kC.a(q.assetsPath + File.separator + "fonts");
                    // An enabled local library whose classes.jar is gone is put back before the sources are
                    // generated (they import the library's package) and before anything is compiled.
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.LIBRARIES);
                    com.sketchware.ai.project.BuildWarnings.carry(com.sketchware.ai.project.LibraryIntegrity.restore(
                            sc_id, text -> publishProgress(text)));

                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.GENERATE);
                    generateProjectDebugFiles();
                    q.f();
                    q.e();

                    Dp mDp = new Dp(this, a, q);
                    com.sketchware.ai.project.BuildWarnings.begin(q);

                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.LIBRARIES);
                    mDp.maybeExtractAapt2();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("Extracting built-in libraries...");
                    mDp.getBuiltInLibrariesReady();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("AAPT2 is running...");
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.RESOURCES);
                    mDp.compileResources();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.KOTLIN);
                    KotlinCompilerBridge.compileKotlinCodeIfPossible(this, mDp);
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("Java is compiling...");
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.JAVA);
                    mDp.compileJavaCode();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    /* Encrypt Strings in classes if enabled */
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.STRINGFOG);
                    StringfogHandler stringfogHandler = new StringfogHandler(q.sc_id);
                    stringfogHandler.start(this, mDp);
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    /* Obfuscate classes if enabled */
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.PROGUARD);
                    ProguardHandler proguardHandler = new ProguardHandler(q.sc_id);
                    proguardHandler.start(this, mDp);
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress(mDp.getDxRunningText());
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.DEX);
                    mDp.createDexFilesFromClasses();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("Merging DEX files...");
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.DEX_MERGE);
                    mDp.getDexFilesReady();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("Building APK...");
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.PACKAGE);
                    mDp.buildApk();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    publishProgress("Signing APK...");
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.SIGN);
                    mDp.signDebugApk();
                    if (canceled) {
                        cancel(true);
                        return;
                    }

                    int warningCount = com.sketchware.ai.project.BuildWarnings.count();
                    com.sketchware.ai.buildmap.BuildMap.task(com.sketchware.ai.buildmap.BuildMap.INSTALL);
                    com.sketchware.ai.buildmap.BuildMap.succeeded(warningCount);
                    String report = warningCount > 0 ? com.sketchware.ai.project.BuildWarnings.report() + "\n\n"
                            + com.sketchware.ai.buildmap.BuildMap.report() + "\n" : "";
                    com.sketchware.ai.doctor.BuildHistory.record(new File(wq.b(sc_id)), projectFingerprint(),
                            com.sketchware.ai.buildmap.BuildMap.appVersion(), report,
                            com.sketchware.ai.buildmap.BuildMap.lastDurationMs());
                    if (warningCount > 0) {
                        runOnUiThread(() -> indicateBuildWarnings(report, warningCount));
                    }
                    installBuiltApk();
                    // v2.1.7: the first successful Run: its tutorial, once
                    runOnUiThread(() -> com.sketchware.ai.guide.Tutorials.afterFirstBuild(DesignActivity.this));
                } catch (MissingFileException e) {
                    runOnUiThread(() -> {
                        boolean isMissingDirectory = e.isMissingDirectory();

                        aB dialog = new aB(DesignActivity.this);
                        if (isMissingDirectory) {
                            dialog.b("Missing directory detected");
                            dialog.a("A directory important for building is missing. " +
                                    "Sketchware AI can try creating " + e.getMissingFile().getAbsolutePath() +
                                    " if you'd like to.");
                            dialog.configureDefaultButton("Create", v -> {
                                dialog.dismiss();
                                if (!e.getMissingFile().mkdirs()) {
                                    SketchwareUtil.toastError("Failed to create directory / directories!");
                                }
                            });
                        } else {
                            dialog.b("Missing file detected");
                            dialog.a("A file needed for building is missing. " +
                                    "Put the correct file back to " + e.getMissingFile().getAbsolutePath() +
                                    " and try building again.");
                        }
                        dialog.b("Dismiss", Helper.getDialogDismissListener(dialog));
                        dialog.show();
                    });
                } catch (com.sketchware.ai.project.RebuildRequested restart) {
                    // A missing library was enabled for the project: build once more, from the start.
                    com.sketchware.ai.buildmap.BuildMap.restarted();
                    new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                        if (!isDestroyed()) new BuildAsyncTask(getApplicationContext()).execute();
                    }, 400);
                } catch (Throwable tr) {
                    buildFailed(tr);
                }
            }
        }

        /**
         * v1.9.8: a failed build never takes the editor down: everything here is guarded, and the log is saved even
         * when the snackbar can't be shown. A failure on a missing or damaged built-in library file (the app's own
         * cache) has that library unpacked again and the build starts over once.
         */
        private void buildFailed(Throwable tr) {
            String failure;
            try {
                LogUtil.e("DesignActivity$BuildAsyncTask", "Failed to build project", tr);
                failure = tr instanceof zy ? tr.getMessage() : Log.getStackTraceString(tr);
                if (failure == null) failure = String.valueOf(tr);
            } catch (Throwable t) {
                failure = String.valueOf(tr);
            }
            try {
                String repaired = com.sketchware.ai.project.BuiltInCache.retryAvailable()
                        ? com.sketchware.ai.project.BuiltInCache.recover(
                        mod.jbk.build.BuiltInLibraries.EXTRACTED_COMPILE_ASSETS_PATH, failure) : null;
                if (repaired != null && com.sketchware.ai.project.BuiltInCache.claimRetry()) {
                    com.sketchware.ai.buildmap.BuildMap.restarted();
                    new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                        if (isDestroyed()) return;
                        // carried only into the build that really starts over
                        com.sketchware.ai.project.BuildWarnings.carryNote("The first attempt of this build stopped on a "
                                + "missing or damaged file of built-in library " + repaired + " in the app's cache; the "
                                + "library was unpacked again and the build started over.");
                        new BuildAsyncTask(getApplicationContext()).execute();
                    }, 400);
                    return;
                }
            } catch (Throwable t) {
                LogUtil.e("DesignActivity$BuildAsyncTask", "Built-in library recovery failed", t);
            }
            try {
                failure = failure + com.sketchware.ai.project.BuildWarnings.failureAppendix();
                com.sketchware.ai.buildmap.BuildMap.failed(failure);
                failure = failure + "\n\n" + com.sketchware.ai.buildmap.BuildMap.report() + "\n";
                com.sketchware.ai.doctor.BuildHistory.record(new File(wq.b(sc_id)), projectFingerprint(),
                        com.sketchware.ai.buildmap.BuildMap.appVersion(), failure,
                        com.sketchware.ai.buildmap.BuildMap.lastDurationMs());
            } catch (Throwable t) {
                LogUtil.e("DesignActivity$BuildAsyncTask", "Couldn't record the failed build", t);
            }
            try {
                indicateCompileErrorOccurred(failure);
            } catch (Throwable t) {
                LogUtil.e("DesignActivity$BuildAsyncTask", "Couldn't show the compile log", t);
            }
        }

        /** The project's state at the end of this build (after any repair the build stored in it). */
        private String projectFingerprint() {
            try {
                jC.a(sc_id).k();
            } catch (RuntimeException ignored) {
            }
            return com.sketchware.ai.doctor.BuildHistory.fingerprint(
                    com.sketchware.ai.project.ProjectImages.sketchwareRoot(), sc_id);
        }

        /**
         * Dismiss this dialog, if DesignActivity hasn't been destroyed.
         */
        private void dismiss() {
            if (!isDestroyed()) {
                if (dialog.isShowing()) {
                    dialog.dismiss();
                }
            }
        }

        /**
         * Updates the dialog's progress text.
         *
         * @param progressText The new text to display as progress
         */
        public void setProgress(String progressText) {
            runOnUiThread(() -> {
                if (dialog.isShowing()) {
                    dialog.setProgress(progressText);
                }
            });
        }

        /**
         * Try to set this dialog's OnCancelListener as this, then show, unless already showing.
         */
        private void maybeShow() {
            if (!dialog.isShowing()) {
                dialog.setOnCancelListener(this);
                dialog.show();
            }
        }

        @Override
        public void onCancel(DialogInterface dialogInterface) {
            if (!dialog.isCancelableOnBackPressed()) {
                dialog.setIsCancelableOnBackPressed(true);
                maybeShow();
                publishProgress("Canceling build...");
                canceled = true;
            }
        }

        @Override
        public void onCancelled() {
            super.onCancelled();
            runOnUiThread(() -> {
                runProject.setText(Helper.getResString(R.string.common_word_run));
                runProject.setClickable(true);
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
            dismiss();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }

        @Override
        public void onPreExecute() {
            super.onPreExecute();
            runProject.setText("Building");
            runProject.setClickable(false);
            r.a("P1I10", true);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }

        @Override
        public void onProgress(String progress) {
            publishProgress(progress);
        }
    }

    private class ProjectLoader extends MA {

        private final Bundle savedInstanceState;

        public ProjectLoader(Context context, Bundle savedInstanceState) {
            super(context);
            DesignActivity.this.a(this);
            this.savedInstanceState = savedInstanceState;
        }

        @Override
        public void a() {
            if (savedInstanceState != null) {
                projectFileSelector.onRestoreInstanceState(savedInstanceState);
                if (savedInstanceState.getInt("file_selector_current_file_type") == 0) {
                    xmlLayoutOrientation.setVisibility(View.VISIBLE);
                } else {
                    xmlLayoutOrientation.setVisibility(View.GONE);
                }
            }

            projectFileSelector.syncState();
            h();
            // v1.8.8: the Code tab reads the project only once it is loaded
            projectReady = true;
            if (codeTab != null) codeTab.refresh();
            if (savedInstanceState == null) {
                checkForUnsavedProjectData();
            }
        }

        @Override
        public void a(String str) {
            h();
        }

        @Override
        public void b() {
            loadProject(savedInstanceState != null);
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }
    }

    private class DiscardChangesProjectCloser extends MA {

        public DiscardChangesProjectCloser(Context context) {
            super(context);
            DesignActivity.this.a(this);
        }

        @Override
        public void a() {
            h();
            finish();
        }

        @Override
        public void a(String str) {
            h();
            finish();
        }

        @Override
        public void b() {
            jC.d(sc_id).v();
            jC.d(sc_id).w();
            jC.d(sc_id).u();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }
    }

    private class ProjectSaver extends MA {

        public ProjectSaver(Context context) {
            super(context);
            DesignActivity.this.a(this);
        }

        @Override
        public void a() {
            bB.a(a, Helper.getResString(R.string.common_message_complete_save), bB.TOAST_NORMAL).show();
            saveVersionCodeInformationToProject();
            // v2.0.3: signed in to GitHub: the saved project goes up in the background when it changed
            com.sketchware.ai.github.CloudSync.get(getApplicationContext()).projectSaved(sc_id, false);
            h();
            jC.d(sc_id).f();
            jC.d(sc_id).g();
            jC.d(sc_id).e();
        }

        @Override
        public void a(String str) {
            bB.b(a, Helper.getResString(R.string.common_error_failed_to_save), bB.TOAST_NORMAL).show();
            DesignActivity.this.h();
        }

        @Override
        public void b() {
            jC.d(sc_id).a();
            jC.b(sc_id).m();
            jC.a(sc_id).j();
            jC.d(sc_id).x();
            jC.c(sc_id).l();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }
    }

    private class SaveChangesProjectCloser extends MA {

        public SaveChangesProjectCloser(Context context) {
            super(context);
            DesignActivity.this.a(this);
        }

        @Override
        public void a() {
            bB.a(a, Helper.getResString(R.string.common_message_complete_save), bB.TOAST_NORMAL).show();
            saveVersionCodeInformationToProject();
            // v2.0.3: Save & exit (or Back with "Automatically save"): the project goes up to GitHub in the background
            com.sketchware.ai.github.CloudSync.get(getApplicationContext()).projectSaved(sc_id, true);
            h();
            finish();
        }

        @Override
        public void a(String str) {
            bB.b(a, Helper.getResString(R.string.common_error_failed_to_save), bB.TOAST_NORMAL).show();
            h();
        }

        @Override
        public void b() {
            jC.d(sc_id).a();
            jC.b(sc_id).m();
            jC.a(sc_id).j();
            jC.d(sc_id).x();
            jC.c(sc_id).l();
            jC.d(sc_id).h();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }
    }

    private class UnsavedChangesSaver extends MA {

        public UnsavedChangesSaver(Context context) {
            super(context);
            DesignActivity.this.a(this);
        }

        @Override
        public void a() {
        }

        @Override
        public void a(String var1) {
        }

        @Override
        public void b() {
            jC.a(sc_id).k();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }

        @Override
        public void onCancelled() {
            super.onCancelled();
        }
    }

    private class ViewPagerAdapter extends gg {

        private final String[] labels;

        public ViewPagerAdapter(Xf xf, Context context) {
            super(xf);
            labels = new String[]{
                    Helper.getResString(R.string.design_tab_title_view),
                    Helper.getResString(R.string.design_tab_title_event),
                    Helper.getResString(R.string.design_tab_title_component),
                    "Code"};
        }

        @Override
        // PagerAdapter#getCount()
        public int a() {
            return 4;
        }

        @Override
        // PagerAdapter#getPageTitle(int)
        public CharSequence a(int position) {
            return labels[position];
        }

        @Override
        // FragmentPagerAdapter#instantiateItem(ViewGroup, int)
        public Object a(ViewGroup container, int position) {
            Fragment fragment = (Fragment) super.a(container, position);
            if (position == 0) {
                viewTabAdapter = (jr) fragment;
            } else if (position == 1) {
                eventTabAdapter = (rs) fragment;
            } else if (position == 2) {
                componentTabAdapter = (br) fragment;
            } else {
                codeTab = (com.sketchware.ai.editor.CodeTabFragment) fragment;
            }

            return fragment;
        }

        @Override
        // FragmentPagerAdapter#getItem(int)
        public Fragment c(int position) {
            if (position == 0) {
                return new jr();
            } else if (position == 3) {
                return new com.sketchware.ai.editor.CodeTabFragment();
            } else {
                return position == 1 ? new rs() : new br();
            }
        }
    }
}
