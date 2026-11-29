package com.besome.sketch.editor.manage.library;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.view.View;
import android.widget.LinearLayout;

import androidx.appcompat.widget.Toolbar;

import com.besome.sketch.beans.ProjectLibraryBean;
import com.besome.sketch.editor.manage.library.admob.AdmobActivity;
import com.besome.sketch.editor.manage.library.admob.ManageAdmobActivity;
import com.besome.sketch.editor.manage.library.compat.ManageCompatActivity;
import com.besome.sketch.editor.manage.library.firebase.ManageFirebaseActivity;
import com.besome.sketch.editor.manage.library.googlemap.ManageGoogleMapActivity;
import com.besome.sketch.lib.base.BaseAppCompatActivity;
import com.sketchware.remod.R;

import java.lang.ref.WeakReference;

import a.a.a.MA;
import a.a.a.aB;
import a.a.a.jC;
import a.a.a.mB;
import a.a.a.qu;
import mod.hey.studios.util.Helper;

public class ManageLibraryActivity extends BaseAppCompatActivity implements View.OnClickListener {

    private static final int REQUEST_CODE_ADMOB_ACTIVITY = 234;
    private static final int REQUEST_CODE_APPCOMPAT_ACTIVITY = 231;
    private static final int REQUEST_CODE_FIREBASE_ACTIVITY = 230;
    private static final int REQUEST_CODE_GOOGLE_MAPS_ACTIVITY = 241;
    /** v1.8.5: tag of the Material 3 row (not a ProjectLibraryBean type) */
    private static final int TAG_MATERIAL3 = -3;
    private static final int TAG_M3_DARK = -4;
    private static final int TAG_M3_DYNAMIC = -5;
    private qu material3ItemView;
    /** v1.8.6: Material 3 options, shown while Material 3 is on. */
    private qu darkThemeItemView;
    private qu dynamicColorItemView;

    private String sc_id;
    private LinearLayout libraryItemLayout;

    private ProjectLibraryBean firebaseLibraryBean;
    private ProjectLibraryBean compatLibraryBean;
    private ProjectLibraryBean admobLibraryBean;
    private ProjectLibraryBean googleMapLibraryBean;

    private String originalFirebaseUseYn = "N";
    private String originalCompatUseYn = "N";
    private String originalAdmobUseYn = "N";
    private String originalGoogleMapUseYn = "N";

    private void addLibraryItem(ProjectLibraryBean libraryBean) {
        qu libraryItemView = new qu(this);
        libraryItemView.a(R.layout.manage_library_common_item);
        libraryItemView.setTag(libraryBean.libType);
        libraryItemView.setData(libraryBean);
        libraryItemView.setOnClickListener(this);
        libraryItemLayout.addView(libraryItemView);
    }

    private void toCompatActivity(ProjectLibraryBean compatLibraryBean, ProjectLibraryBean firebaseLibraryBean) {
        Intent intent = new Intent(getApplicationContext(), ManageCompatActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("compat", compatLibraryBean);
        intent.putExtra("firebase", firebaseLibraryBean);
        startActivityForResult(intent, REQUEST_CODE_APPCOMPAT_ACTIVITY);
    }

    private void initializeLibrary(ProjectLibraryBean libraryBean) {
        switch (libraryBean.libType) {
            case ProjectLibraryBean.PROJECT_LIB_TYPE_FIREBASE:
                firebaseLibraryBean = libraryBean;
                break;

            case ProjectLibraryBean.PROJECT_LIB_TYPE_COMPAT:
                compatLibraryBean = libraryBean;
                break;

            case ProjectLibraryBean.PROJECT_LIB_TYPE_ADMOB:
                admobLibraryBean = libraryBean;
                break;

            case ProjectLibraryBean.PROJECT_LIB_TYPE_GOOGLE_MAP:
                googleMapLibraryBean = libraryBean;
                break;
        }

        for (int i = 0; i < libraryItemLayout.getChildCount(); i++) {
            qu libraryItemView = (qu) libraryItemLayout.getChildAt(i);
            if (libraryBean.libType == (Integer) libraryItemView.getTag()) {
                libraryItemView.setData(libraryBean);
            }
        }
    }

    private void toAdmobActivity(ProjectLibraryBean libraryBean) {
        Intent intent;
        if (!libraryBean.reserved1.isEmpty()) {
            intent = new Intent(getApplicationContext(), ManageAdmobActivity.class);
        } else {
            intent = new Intent(getApplicationContext(), AdmobActivity.class);
        }

        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("sc_id", sc_id);
        intent.putExtra("admob", libraryBean);
        startActivityForResult(intent, REQUEST_CODE_ADMOB_ACTIVITY);
    }

    private void toFirebaseActivity(ProjectLibraryBean libraryBean) {
        Intent intent = new Intent(getApplicationContext(), ManageFirebaseActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("sc_id", sc_id);
        intent.putExtra("firebase", libraryBean);
        startActivityForResult(intent, REQUEST_CODE_FIREBASE_ACTIVITY);
    }

    private void toGoogleMapActivity(ProjectLibraryBean libraryBean) {
        Intent intent = new Intent(getApplicationContext(), ManageGoogleMapActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("sc_id", sc_id);
        intent.putExtra("google_map", libraryBean);
        startActivityForResult(intent, REQUEST_CODE_GOOGLE_MAPS_ACTIVITY);
    }

    private void saveLibraryConfiguration() {
        jC.c(sc_id).b(compatLibraryBean);
        jC.c(sc_id).c(firebaseLibraryBean);
        jC.c(sc_id).a(admobLibraryBean);
        jC.c(sc_id).d(googleMapLibraryBean);
        jC.c(sc_id).k();
        jC.b(sc_id).a(jC.c(sc_id));
        jC.a(sc_id).a(jC.b(sc_id));
        jC.a(sc_id).a(firebaseLibraryBean);
        jC.a(sc_id).a(admobLibraryBean, jC.b(sc_id));
        jC.a(sc_id).b(googleMapLibraryBean, jC.b(sc_id));
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode == RESULT_OK) {
            switch (requestCode) {
                case REQUEST_CODE_FIREBASE_ACTIVITY:
                    ProjectLibraryBean libraryBean = data.getParcelableExtra("firebase");
                    initializeLibrary(libraryBean);
                    if (libraryBean.useYn.equals("Y") && !compatLibraryBean.useYn.equals("Y")) {
                        libraryBean = compatLibraryBean;
                        libraryBean.useYn = "Y";
                        initializeLibrary(libraryBean);
                        showFirebaseNeedCompatDialog();
                    }
                    break;

                case REQUEST_CODE_APPCOMPAT_ACTIVITY:
                    initializeLibrary(data.getParcelableExtra("compat"));
                    bindMaterial3Item();
                    break;

                case REQUEST_CODE_ADMOB_ACTIVITY:
                    initializeLibrary(data.getParcelableExtra("admob"));
                    break;

                case REQUEST_CODE_GOOGLE_MAPS_ACTIVITY:
                    initializeLibrary(data.getParcelableExtra("google_map"));
                    break;

                default:
            }
        }
    }

    @Override
    public void onBackPressed() {
        k();
        try {
            new Handler().postDelayed(() -> new SaveLibraryTask(this).execute(), 500L);
        } catch (Exception e) {
            e.printStackTrace();
            h();
        }
    }

    @Override
    public void onClick(View v) {
        if (!mB.a()) {
            int vTag = (Integer) v.getTag();
            switch (vTag) {
                case ProjectLibraryBean.PROJECT_LIB_TYPE_FIREBASE:
                    toFirebaseActivity(firebaseLibraryBean);
                    break;

                case ProjectLibraryBean.PROJECT_LIB_TYPE_COMPAT:
                    toCompatActivity(compatLibraryBean, firebaseLibraryBean);
                    break;

                case ProjectLibraryBean.PROJECT_LIB_TYPE_ADMOB:
                    toAdmobActivity(admobLibraryBean);
                    break;

                case ProjectLibraryBean.PROJECT_LIB_TYPE_GOOGLE_MAP:
                    toGoogleMapActivity(googleMapLibraryBean);
                    break;

                case TAG_MATERIAL3:
                    toggleMaterial3();
                    break;

                case TAG_M3_DARK:
                    toggleSetting(com.sketchware.ai.project.ModernProjectDefaults.SETTING_M3_DARK_THEME);
                    break;

                case TAG_M3_DYNAMIC:
                    toggleSetting(com.sketchware.ai.project.ModernProjectDefaults.SETTING_M3_DYNAMIC_COLOR);
                    break;
            }
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!super.j()) {
            finish();
        }
        // v2.0.0: the Library Manager needs a sign-in when app-control.json requires it
        if (!com.sketchware.ai.github.AuthGuard.check(this)) {
            finish();
            return;
        }
        // v2.1.7: libraries are a pro feature: a sign-in first (closed without it: the screen closes)
        if (com.sketchware.ai.github.SignInGate.allow(this, com.sketchware.ai.github.SignInGate.Feature.LIBRARIES, null, null, this::finish)) {
            com.sketchware.ai.guide.Tutorials.remindOnce(this, "libraries", "New here? Watch: adding libraries");
        }

        if (savedInstanceState == null) {
            sc_id = getIntent().getStringExtra("sc_id");
        } else {
            sc_id = savedInstanceState.getString("sc_id");
        }

        setContentView(R.layout.manage_library);
        Toolbar toolbar = findViewById(R.id.toolbar);
        a(toolbar);
        findViewById(R.id.layout_main_logo).setVisibility(View.GONE);
        d().a(Helper.getResString(R.string.design_actionbar_title_library));
        d().e(true);
        d().d(true);
        toolbar.setNavigationOnClickListener(Helper.getBackPressedClickListener(this));
        libraryItemLayout = findViewById(R.id.contents);
    }

    @Override
    public void onPostCreate(Bundle savedInstanceState) {
        super.onPostCreate(savedInstanceState);
        if (savedInstanceState == null) {
            compatLibraryBean = jC.c(sc_id).c();
            if (compatLibraryBean == null) {
                compatLibraryBean = new ProjectLibraryBean(ProjectLibraryBean.PROJECT_LIB_TYPE_COMPAT);
            }
            originalCompatUseYn = compatLibraryBean.useYn;

            firebaseLibraryBean = jC.c(sc_id).d();
            if (firebaseLibraryBean == null) {
                firebaseLibraryBean = new ProjectLibraryBean(ProjectLibraryBean.PROJECT_LIB_TYPE_FIREBASE);
            }
            originalFirebaseUseYn = firebaseLibraryBean.useYn;

            admobLibraryBean = jC.c(sc_id).b();
            if (admobLibraryBean == null) {
                admobLibraryBean = new ProjectLibraryBean(ProjectLibraryBean.PROJECT_LIB_TYPE_ADMOB);
            }
            originalAdmobUseYn = admobLibraryBean.useYn;

            googleMapLibraryBean = jC.c(sc_id).e();
            if (googleMapLibraryBean == null) {
                googleMapLibraryBean = new ProjectLibraryBean(ProjectLibraryBean.PROJECT_LIB_TYPE_GOOGLE_MAP);
            }
            originalGoogleMapUseYn = googleMapLibraryBean.useYn;
        } else {
            firebaseLibraryBean = savedInstanceState.getParcelable("firebase");
            originalFirebaseUseYn = savedInstanceState.getString("originalFirebaseUseYn");
            compatLibraryBean = savedInstanceState.getParcelable("compat");
            originalCompatUseYn = savedInstanceState.getString("originalCompatUseYn");
            admobLibraryBean = savedInstanceState.getParcelable("admob");
            originalAdmobUseYn = savedInstanceState.getString("originalAdmobUseYn");
            googleMapLibraryBean = savedInstanceState.getParcelable("google_map");
            originalGoogleMapUseYn = savedInstanceState.getString("originalGoogleMapUseYn");
        }

        addLibraryItem(compatLibraryBean);
        addLibraryItem(firebaseLibraryBean);
        addLibraryItem(admobLibraryBean);
        addLibraryItem(googleMapLibraryBean);

        material3ItemView = new qu(this);
        material3ItemView.a(R.layout.manage_library_common_item);
        material3ItemView.setTag(TAG_MATERIAL3);
        material3ItemView.setOnClickListener(this);
        libraryItemLayout.addView(material3ItemView);
        darkThemeItemView = optionItem(TAG_M3_DARK);
        dynamicColorItemView = optionItem(TAG_M3_DYNAMIC);
        bindMaterial3Item();
    }

    private qu optionItem(int tag) {
        qu item = new qu(this);
        item.a(R.layout.manage_library_common_item);
        item.setTag(tag);
        item.setOnClickListener(this);
        libraryItemLayout.addView(item);
        return item;
    }

    /** v1.8.5: the project's Material 3 theme (ModernProjectDefaults.SETTING_MATERIAL3), shown like a library. */
    private boolean isMaterial3() {
        return com.sketchware.ai.project.ModernProjectDefaults.material3(new mod.hey.studios.project.ProjectSettings(sc_id));
    }

    private void bindMaterial3Item() {
        if (material3ItemView == null) return;
        boolean compat = compatLibraryBean != null && "Y".equals(compatLibraryBean.useYn);
        boolean on = compat && isMaterial3();
        material3ItemView.l.setImageResource(R.drawable.ob_ic_material3);
        material3ItemView.m.setText("Material 3");
        material3ItemView.n.setText(compat
                ? "Always on with AppCompat: Material 3 theme and widgets, colours made from the project colours"
                : "Material 3 theme and widgets. Needs AppCompat and Design: tap to turn them on");
        material3ItemView.o.setText(on ? "ON" : "OFF");
        material3ItemView.o.setSelected(on);
        // v1.9.5: nothing to switch while AppCompat is on (ModernProjectDefaults.material3)
        material3ItemView.setClickable(!on);

        mod.hey.studios.project.ProjectSettings settings = new mod.hey.studios.project.ProjectSettings(sc_id);
        boolean dark = com.sketchware.ai.project.ModernProjectDefaults.m3DarkTheme(settings);
        boolean dynamic = com.sketchware.ai.project.ModernProjectDefaults.m3DynamicColor(settings);
        bindOption(darkThemeItemView, on, R.drawable.ob_ic_dark_theme, "Dark theme", dark
                ? "The app follows the phone's dark mode with Material 3 dark colours. Colours you picked yourself stay as they are"
                : "The app always stays light, also when the phone uses dark mode", dark);
        bindOption(dynamicColorItemView, on, R.drawable.ob_ic_dynamic_color, "Dynamic colour", dynamic
                ? "Android 12 and newer: colours from the phone's wallpaper replace the project colours"
                : "Off: the app uses the project colours. On: Android 12 and newer use the wallpaper's colours", dynamic);
    }

    private static void bindOption(qu item, boolean shown, int icon, String title, String description, boolean on) {
        if (item == null) return;
        item.setVisibility(shown ? View.VISIBLE : View.GONE);
        item.l.setImageResource(icon);
        item.m.setText(title);
        item.n.setText(description);
        item.o.setText(on ? "ON" : "OFF");
        item.o.setSelected(on);
    }

    /** Flips a true/false Material 3 project setting (ModernProjectDefaults) and shows the new state. */
    private void toggleSetting(String key) {
        mod.hey.studios.project.ProjectSettings settings = new mod.hey.studios.project.ProjectSettings(sc_id);
        boolean on = "true".equals(settings.getValue(key, "false"));
        settings.putValue(key, on ? "false" : "true");
        settings.saveNow();
        bindMaterial3Item();
    }

    private void setMaterial3(boolean on) {
        mod.hey.studios.project.ProjectSettings settings = new mod.hey.studios.project.ProjectSettings(sc_id);
        settings.putValue(com.sketchware.ai.project.ModernProjectDefaults.SETTING_MATERIAL3, on ? "true" : "false");
        settings.saveNow();
        com.sketchware.ai.editor.DesignTheme.load(sc_id);
        bindMaterial3Item();
    }

    private void toggleMaterial3() {
        boolean compat = compatLibraryBean != null && "Y".equals(compatLibraryBean.useYn);
        if (compat) {
            // v1.9.5: Material 3 is always on with AppCompat (the row isn't clickable then)
            return;
        } else {
            // Material 3 is a Material Components theme: it needs the AppCompat and Design libraries
            aB dialog = new aB(this);
            dialog.a(R.drawable.ob_ic_material3);
            dialog.b("Material 3");
            dialog.a("Material 3 needs AppCompat and Design. Turn on both?");
            dialog.b("Turn on", v -> {
                compatLibraryBean.useYn = "Y";
                initializeLibrary(compatLibraryBean);
                setMaterial3(true);
                dialog.dismiss();
            });
            dialog.a(Helper.getResString(R.string.common_word_cancel), Helper.getDialogDismissListener(dialog));
            dialog.show();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (!super.j()) {
            finish();
        }
    }

    @Override
    public void onSaveInstanceState(Bundle outState) {
        outState.putString("sc_id", sc_id);
        outState.putParcelable("firebase", firebaseLibraryBean);
        outState.putParcelable("compat", compatLibraryBean);
        outState.putParcelable("admob", admobLibraryBean);
        outState.putParcelable("google_map", googleMapLibraryBean);
        outState.putString("originalFirebaseUseYn", originalFirebaseUseYn);
        outState.putString("originalCompatUseYn", originalCompatUseYn);
        outState.putString("originalAdmobUseYn", originalAdmobUseYn);
        outState.putString("originalGoogleMapUseYn", originalGoogleMapUseYn);
        super.onSaveInstanceState(outState);
    }

    private void showFirebaseNeedCompatDialog() {
        aB dialog = new aB(this);
        dialog.a(R.drawable.widget_firebase);
        dialog.b(Helper.getResString(R.string.common_word_warning));
        dialog.a(Helper.getResString(R.string.design_library_firebase_message_need_compat));
        dialog.b(Helper.getResString(R.string.common_word_ok), Helper.getDialogDismissListener(dialog));
        dialog.show();
    }

    private static class SaveLibraryTask extends MA {

        private final WeakReference<ManageLibraryActivity> activity;

        public SaveLibraryTask(ManageLibraryActivity activity) {
            super(activity);
            this.activity = new WeakReference<>(activity);
            activity.a(this);
        }

        @Override
        public void a() {
            activity.get().h();
            // the saved AppCompat / Material 3 state decides how the design canvas draws widgets (v1.8.5)
            com.sketchware.ai.editor.DesignTheme.load(activity.get().sc_id);
            Intent intent = new Intent();
            intent.putExtra("sc_id", activity.get().sc_id);
            intent.putExtra("firebase", activity.get().firebaseLibraryBean);
            intent.putExtra("compat", activity.get().compatLibraryBean);
            intent.putExtra("admob", activity.get().admobLibraryBean);
            intent.putExtra("google_map", activity.get().googleMapLibraryBean);
            activity.get().setResult(RESULT_OK, intent);
            activity.get().finish();
        }

        @Override
        public void a(String idk) {
            activity.get().h();
        }

        @Override
        protected String doInBackground(Void... voids) {
            return a(voids);
        }

        @Override
        public void b() {
            try {
                activity.get().saveLibraryConfiguration();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}
