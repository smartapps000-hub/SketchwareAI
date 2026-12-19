# Sketchware AI - Core Engine Skill & Architecture Guidelines
Rules and proven workflow for Sketchware AI (com.sketchware.ai), the Sketchware Pro 6.4.0-rc05 fork: engine and build-repair changes, source map, testing on the Android runtime harness, release checks, and delivering the APK.


# Sketchware AI engine work

Sketchware AI is a fork of Sketchware Pro **v6.4.0-rc05** with package id `com.sketchware.ai`.
The owner works only on a phone, tests every release on a real device within hours, and wants
a working APK back, not a guide.

Repo: `/home/claude/work/Sketchware-Pro-6.4.0-rc05` (git). The base is the repo's first commit,
the upstream zip as is (`git rev-list --max-parents=0 HEAD`; its hash differs per rebuild, same tree).
Read `engineering/architecture-state.md`, `engineering/compatibility-matrix.md`, `engineering/known-errors.json`,
`engineering/test-fixtures.json`, `engineering/reference-index.json` and the latest `engineering/v<version>-verification.md`
in the repo first: they hold the verified state and are updated with every release. `README.md` (licence status, shipped
vs roadmap), `CREDITS.md` (every component's licence and where it was read) and `releases/v<version>/` (release notes,
SHA256SUMS) are part of the repo since v1.8.5.

**Workspaces are wiped between sessions. Since v1.8.6 the repository is on GitHub:
`https://github.com/smartapps000-hub/SketchwareAI` (public, owner's account). A fresh workspace: `add_repo`
smartapps000-hub/sketchwareai with push access, clone it to `/home/claude/work/Sketchware-Pro-6.4.0-rc05` (fetch enough
depth for the history you need), `echo sdk.dir=/opt/android-sdk > local.properties`, build. Its main branch is this fork's
linear history merged (`-s ours`) with the 3 commits the owner made on GitHub first (GPL text, Android .gitignore, an old
README). The old way still works when GitHub isn't reachable:** the upstream zip `Sketchware-Pro-6_4_0-rc05.zip`, sha256
`ac9c63106dd81879ece6178fc83bb0356dfb0aef6a5493eebf338008d2b1f0b8`, plus the latest `SketchwareAI-v<version>-patches.zip`
(on the repository's `binaries` branch since v1.8.6; before that 7z parts in the chat; parts or the extracted zip can
be uploaded, extract with `7z x`, apt package p7zip-full).

`Sketchware-Pro-7_0_0.zip` (sha256 `fd354c4d5d0c91a665d50694c4dd848e8856f1532e7ff189e95d4e7f58f87645`)
and 7.0.0-beta-01 are reading references only, never a base. Rebuilding from the zips: unzip the base, `git init` +
commit it, `git clean -fdX` (v1.8.6+: the base's ignored copies of `mod/**/build/**` and `testkey.keystore` must go, the
patches add them), `git am` the patches, copy `overlay/` (empty since v1.8.6), compare with `git diff --stat`. Plain
github.com URLs from the shell only work for a repo attached with `add_repo` (git through the session proxy); `gh api`
works through the proxy even though `gh auth status` calls the token invalid. Never start from scratch.

Releases so far: v1.0 to v1.6.x (64-bit aapt2, rebrand, project defaults, Obsidian glass UI,
library downloader), v1.7.0 to v1.7.2 (build auto-fix, missing-library resolver, engine 3),
v1.8.0 (source map, error origins with Open block / View source, build map, engineering records),
v1.8.1 (write-back of verified fixes into add-source-directly blocks, PNG sanitizer before AAPT2,
library integrity restore, `ObsidianDialogs`, opaque sheets),
v1.8.2 (missing library files never reach ECJ/D8, restore from archive / own .swb backup / exact
download, missing images restored at AAPT2 link, `BuildDoctor` + `BuildHistory`, export signed
v1+v2+v3, `build_config` path fix, D8 always on Android 8+, readable dialog inputs),
v1.8.3 (built-in libraries updated to the newest the API 33 toolchain could use; min SDK < 21: project DEX merged right
after MultiDex; DexMerger reserves 3x debug info; `tools/art-harness` and `tools/builtin-libs` kept in the repo),
v1.8.4 (projects compile against the bundled **android-34**; aapt2 2.19 for all four ABIs, 16 KB-aligned; built-in
libraries for compileSdk 34: Material 1.13.0, AppCompat 1.7.1, core 1.13.1, fragment 1.8.9, lifecycle 2.8.7 ...;
`ClassFileSanitizer` (D8 3.3.75 NPE on javac 21 class files); Material 3 AppTheme for new projects; `SketchFonts`
for custom TTF/OTF fonts and Telugu ink; AAB export packs local libraries' native libs; 16 KB `.so` warning; min SDK
< 21 DEX merge fixed for the bigger libraries; APK v1.8.4-6b29316, versionCode 174),
v1.8.5 (IDE on AGP 8.12 / Gradle 8.13 / compileSdk 34; D8/R8 8.11.18 with core library desugaring for projects
(`CoreLibDesugaring`, L8, fallbacks); aapt2 2.20 from android-16.0.0_r4 for all four ABIs; bundletool 1.18.3 with 16 KB
page alignment; AAB signing `BundleSigner` (SHA-256, jarsigner verifies it); Material 3 widgets (`M3Widgets`:
SketchButton, MaterialCheckBox/RadioButton, MaterialSwitch, outlined `SketchTextField`, `scanCode`); Export to Android
Studio as AGP 8.12 / Gradle 8.13 project with widget .aar + R.txt and the FCM / sign-in dependencies; rewarded-ad import
generated; README/CREDITS with the licence separation; APK v1.8.5-3bdb3d1, versionCode 175).
v1.8.6 (Material 3 colour roles from the project colour via Material Color Utilities (`M3Palette`, SchemeContent,
`sketch_m3_*`), DayNight for new projects (`m3_dark_theme`), dynamic colour opt-in (`m3_dynamic_color`), tinted pill
buttons, 8dp outlined fields (`AppTheme.TextField`), SketchTextField label measure fix, Build Settings clip fix, yq
re-reads settings per generation, canvas palette (`ItemLinearLayout` as source); repository complete (.gitignore
anchored, test key tracked), GPL-3.0 for the fork's own code (`COPYING`), pushed to GitHub (main + `binaries` branch);
APK v1.8.6-9bc690c, versionCode 176, sha256 `8cf18893...5e67382b`; patches zip sha256 `38319c54...1b8758`, 53 patches).
v1.8.7 (full-screen New Project screen `ui.NewProjectActivity` + `project.NewProjectSetup.create` (one creation path,
also used by fixtures 914-918), templates `project.ProjectPresets` (Empty, M3 Scaffold, Bottom Navigation, Drawer, Tabbed
ViewPager), colour presets `ThemePresets` + live preview `ThemePreviewView`; AppCompat switched on for new projects
(`ModernProjectDefaults.enableAppCompat`: before, Material 3 never applied to phone-made projects); canvas VideoView
measures like the phone (`ItemVideoView`); colors.xml keeps the ripple alpha; APK v1.8.7-b2bdd42, versionCode 177, sha256
`0f616950...c04c35d`; patches zip `089a0ea2...340567`, 55 patches; GitHub `main` 1b3bd75, `binaries` af27d39).
v1.8.8 (Java editor: generated Java back to blocks; Library Resolver replacing the local library manager; Code tab;
Export to Android Studio writes the project's local libraries; APK v1.8.8-f6b8e9f, versionCode 178, sha256
`0f3ca85d...a1ed56d`; patches zip `dae256be...b0fd0`, 59 patches; GitHub `main` 6f2c8de, `binaries` 4d936b0; see section
3c).
v1.8.9 (Java editor statements → real blocks (`StatementBlocks`); Library Resolver: field search without HTTP 400, Google
Maven/JitPack coordinate lookup, live search, automatic `import pkg.*` for local-library classes (`LibraryImports`),
offline (i) (`LibraryInfo`); MaterialCardView/MaterialToolbar in Material 3 projects; Project Configuration → Convert to
Material 3 & Modern Stack; APK v1.8.9-f975642, versionCode 179, sha256 `9023c26e...669c0cc`, 138,476,021 bytes;
patches zip `506aea6f...26c06b58`, 66 patches; GitHub `main` 7a5eaf5, `binaries` 09924a0; see section 3c).
v1.8.10-v1.8.13 (Library Resolver 3-5: cards, GitHub/JitPack links, three repositories only, no popup after an install,
highest version wins; nested getText, setHint on outlined fields; records in `engineering/v1.8.1x-verification.md`).
v1.9.0 (Java editor registers variables (`AutoVariables`: String/double/boolean → variables with set blocks, other types
custom variables; locals stay code when final, in adapter code, declared twice, captured by a listener/lambda/local class,
or used after a call that can re-fire a change event or MoreBlock); logic editor `</>` sheet in Material 3 dark colours
(`M3CodeScheme`) with Edit / Apply (`EventCodeSheet`, `EventCode`); Run build cache (`RClassCache`: R classes compiled and
dexed once per R.java set, markers list every file + size; `ResourceCache`: project .flat files and local-library
archives; 8 projects kept; Build Settings → Build cache); Target device (`DeviceTargets`: Wear OS / Android TV manifest,
canvas viewports `ViewportViewEditor`); Material Symbols in the icon screen (`SymbolIcons`); bundled android-37.0 jar
with FingerprintManager kept (`tools/builtin-libs/android_jar.py`); D8/R8 8.13.25; IDE build Gradle 9.8.2 / AGP 9.5.0 /
KGP 2.4.21, compileSdk 37, target 35 (edge-to-edge opt-out in AppTheme, enableOnBackInvokedCallback=false); Export to Android Studio on the same stack, compileSdk 37; APK v1.9.0-a52c25a, versionCode 190, sha256
`6008c1e1...e74d281f`, 142,270,119 bytes, target 35; patches zip and the GitHub `main` / `binaries` commits: the `binaries` README
(a zip can't list its own sum)).
v1.9.1 (owner's 1-2 Nov phone report + hotfix directive: `project.JavaResources` keeps the first copy of a Java-resource
path two library jars hold (ApkBuilder's DuplicateFileException stopped Package APK); `LibraryIntegrity.hasClasses`
(class-less -ktx jars need no DEX); `BuildMap` `failed with:` line; Run-build APK zip-aligned before signing (zipalign
-P 16 OK; signer unchanged, v1+v2+v3); `StatementBlocks` templates read from the generator (value blocks, list/map/view
statements, true/false blocks, Toast.makeText → Toast block, File blocks only when the activity has one: storage
permission); `literalBooleansToBlocks` when an event opens; `ui.ExportCards`; fixtures 919 sections 21-22, 930; APK
v1.9.1-a13b4c4, versionCode 191, sha256 `938247d0...7bdf389b`, 142,282,279 bytes).
v1.9.2 (generated toolbar / collapsing scrim `@color/colorPrimary` (dynamic colour made the app bar purple), `ui.ObLogicTopMenu`
(dark drag bar), source sheet one-line hint + keyboard; `engineering/v1.9.2-audit.md`; APK v1.9.2-07bd11c, versionCode
192, sha256 `d0a3cd12...827a0412`, 142,283,227 bytes).
v1.9.3 (`ObLogicTopMenu` item mapping from LogicTopMenu's bytecode (a→c,d,n Copy; b→a,b,m; c→g,h,p; d→e,f,o); value
blocks strParseInteger, toHashCode, stringMatches, reverse, stringSubSingle, ternaryString; audits
`engineering/v1.9.3-deep-audit.md`, `v1.9.3-ecosystem-audit.md`; APK v1.9.3-b77041f, versionCode 193, sha256
`f0206d35...af063dac`, 142,283,355 bytes).
v1.9.4 (owner's directives 2 Nov: permission system + web engine + safe int converter): `project.PermissionCode` (blocks
requestAutoPermission / requestCustomPermission / hasAutoPermission / getPermissionStatus, menu `permissionGroup`,
activity events onPermissionGranted / onPermissionDenied, generated `SketchPermission` (groups by API level and target,
one dialog at a time, request codes 7401-7408 / 7500), `onRequestPermissionsResult` in every activity of a project using
the blocks (super guarded `SDK_INT >= 23` without AppCompat), manifest entries with maxSdkVersion, deduped against
everything Ix wrote before (read back from the manifest text), note via `jq.permissionNote` → `BuildWarnings.begin`);
File blocks' READ/WRITE unchanged (maxSdkVersion there re-asked at every start on Android 11-12: review); `project.WebCode`
(webAllowDownloads / webSetDesktopMode / webClearCookiesAndCache / webEnableFileUpload, WebView events onDownloadStart /
onDownloadComplete via listener `webDownloadListener`, excluded from Hx's always-on WebView listeners; `SketchWeb`
helper, WRITE max 22 for downloads when min SDK < 23); `{host}` in block code = `<Activity>.this` (ExtraBlockCode, the
new blocks only); `AutoVariables.intUnsafe` (int → Number only for ++/--/+= k/-= k, + and - self-assignments, comparisons,
casts; shifts read as shifts); fixtures 931 web, 932 perm, 933 permplain, 919 section 23 (101 checks), h.CallPerm 22/22,
h.CallWeb 8/8; APK v1.9.4-e33064d, versionCode 194, sha256 `7cf2625e...18dd3a9d`, 142,299,995 bytes).
v1.9.5 (owner's 3 Nov directives: Material 3 only + v1.9.4 phone report): `ModernProjectDefaults.material3()` always true
(every AppCompat project Material 3; `m3DarkTheme()` true unless "false"; New Project row hidden, Library Manager row not
clickable with AppCompat on); `M3Widgets.progressIndicator` (Linear / Circular, circle forced indeterminate, kept plain when
code touches drawables / tints) and `styledButton` (injected `Widget.Material3.Button*` style → SketchButton, no default
textColor); field types stay the blocks' types (Material classes extend them); drawer category "Permission"
(`PermissionCode.PALETTE_ID` 100) + searchable picker (`ExtraMenuBean.permissionPicker`) + name→group aliasing
(`PermissionCode.groupOf`, `SketchPermission.group`); WebView initializer (DOM storage, database, JS windows, mixed content
COMPATIBILITY — not ALWAYS_ALLOW), default `onBackPressed` through WebView history (Hx default code, user event wins);
SketchWeb filter by file ending / `*`, Content-Disposition parsing, MIME from the ending, enqueue on a background thread;
a `*/*` in a generated doc comment once closed it (compile both helpers with javac -source 8 before a harness run);
render `V195Test` (Material's indicators draw only when attached: use the Paparazzi snapshot); review fixes: narrowed
aliases, DayNight only with M3 widgets on, manifest-editor themes keep plain widgets, own onBackPressed in add-source
blocks, RemoteViews; PERMCALL 39/39, WEBCALL 21/21; APK v1.9.5-bfa2ed6, versionCode 195, sha256 `bad13e48...6ac42adb1`,
142,306,831 bytes).
v1.9.6 (owner's 7 Nov directive "Chrome-grade web overhaul, ad/popup blocker, standalone downloader & Select-widget
permission UI"): SketchWeb is a real Java file in the IDE's resources (`app/src/main/resources/com/sketchware/ai/project/
SketchWeb.java.txt`, `package __PACKAGE__;`, `/*@ANDROIDX_FRAGMENT*/` marker; `WebCode.helperClass(pkg, appCompat)`
swaps in `MaterialAlertDialogBuilder` with AppCompat); download names never ".bin" (Content-Disposition → link query
parameter / path → MIME ending; still no ending → HEAD then 64-byte Range probe on the download thread: server name,
type or first bytes `extensionFromBytes`; own redirects, Cookie only on the same host + protocol); `hasExtension` = an
ending MimeTypeMap knows or 2-8 ASCII letters/digits in one case; script endings (php …) replaced; `safeName` (no
`/ \ : * ? " < > | % #`, 150 chars); blocks webSetAdBlock (125 domains, empty WebResourceResponse, Android 8+: wraps
`getWebViewClient()` in `SketchWeb.Client`), webSetPopupBlock (onCreateWindow only with a user gesture, address loaded in
the same view with Referer, a file answer downloaded, the throw-away WebView destroyed via a main-looper Handler: a
detached view's `post` never runs), webSetMixedContent (menu `mixedContentMode`), webSearchGoogle, webGetHistory
(`%m.listStr`), webSetUserAgent, `sketchDownloadFile` (File drawer; opcode prefixed: user packs use "downloadFile");
shared `SketchWeb.Chrome` wraps `getWebChromeClient()` on 8+; image long press "Download image"; exported receiver ends an
entry only at a final DownloadManager status; `ui.PermissionPicker` (#252528, 16dp, search, radio bubble, bold white /
#B0B0B0, one tap, window anchored at the top) and `ui.BlockGuide` (3 steps; tap on a drawer block in
`LogicEditorActivity.onTouch` ACTION_UP with `getBlockType() == 1`, or ⓘ rows); WEBCALL 56/56, PERMCALL 39/39,
JAVAEDIT 101/101; render `V196Test` (rows from `DumpItems`); two review passes; harness lanes can collide on
`cacheDir/compiledLibs` (aapt2 writes in place, the harness rebuilds every run: rerun alone); APK v1.9.6-a76e9dc,
versionCode 196, sha256 `86af1443...6b3975a8`, 142,325,713 bytes).
v1.9.7 (owner's 8 Nov "all-in-one" directive, scope agreed: HEAD-only probe + cache fix, 2-layer ad blocker + Back,
download type, block shapes; multi-tab / security sheet / PWA shortcut → v1.9.8; **declined**: an OAuth client secret in
the APK (he pasted one and revoked it; sign-in = PKCE later), anti-tamper kill switch, R8 full mode): `SketchWeb.probe`
= one HEAD (no GET: a one-time link is never spent; no post-download rename: DownloadManager keeps the old path);
`ResourceCompiler` built-in library cache via temp file + rename (the v1.9.6 lane collision is gone: lanes may share a
root again); ad block = `isAdHost` (125 domains, any request, stops navigation) + `isAdUrl` (21 `AD_HOST_WORDS` at the
start of a host label, paths `/pagead/` `/adx/`; sub-resources only via `isForMainFrame`) + `injectHidingCss`
(anchored class selectors, `evaluateJavascript`); `SketchWeb.goBack` (skips listed ad hosts only while that WebView's ad
block is on) is what the generated default `onBackPressed` calls (`Lx`), so every WebView project includes SketchWeb;
`sketchDownloadFile` fifth slot `%m.downloadType` (`ExtraMenuBean.downloadTypePicker`, `categoryExtensions`, fallback
ending applied after the HEAD answer, never blocks); `ui.BlockShapeView` (command notch + bump, boolean pointed, value
round; slots from `[hint]`) in `BlockGuide`; never write the any-type pattern (star slash star) in a template doc
comment (second time: the host javac of both helper variants caught it); harness `Uri` stub has `getHost()`;
WEBCALL 77/77, PERMCALL 39/39, JAVAEDIT 101/101; render `V197Test`; two review passes; APK v1.9.7-34fabe7,
versionCode 197, sha256 `067a92b3...ab90c488`, 142,331,909 bytes).
v1.9.7.1 (owner's 11 Nov "toolchain parity / generated apps M3 & Play audit, auto-fix" directives, released 12 Nov on
his word from cloud branch `ccr-c120dc8b-d2wodl`; record `engineering/v1.9.7.1-toolchain-m3-play-audit.md`): call-to-action surfaces `ob_cta*` / `ob_safe_cta*` #D34115 → #C64F14
(pressed #C83D13 → #BC4A12) with the label kept white (section 8); `BlockShapeView.readable` (guide blocks: white on a
deepened body); `Ix.legacyStorageMaxSdk` (READ / WRITE storage `maxSdkVersion="32"` for target 33+; lint's ScopedStorage
warning stays); generated `res/xml/sketch_network_security_config.xml` + `android:networkSecurityConfig` beside
`usesCleartextTraffic` (`jq.networkSecurityConfig`, `Ix.settleNetworkSecurityConfig` after the command blocks);
`.DebugActivity` declared for Run builds or an own file only; selected segment pills on their own `ob_seg_pill_on`
(same deeper orange; `ob_tile_orange` untouched); `Ix.settleCameraFeature` (after the command blocks: CAMERA in either
quote style and no camera feature tag → `required="false"` tag before `<application`; a project's own tag kept: two
differing ones stop Gradle's manifest merger); lint annotations in SketchWeb / SketchButton,
`SHOW_IMPLICIT` in SketchwareUtil (exported fixture 908: lint 14 → 3 errors; left: `SuspiciousIndentation` in the
activity template's `_getCheckedItemPositionsToArray`, two from the fixture's layout); measured: Run
build APKs verify v1 + v2 + v3 + v4 (`.idsig`), exported APKs v1 + v2 + v3, D8 8.13.25 writes DEX 039 at most;
JAVAEDIT 101/101, JAVAEDIT-OPEN 10/10, WEBCALL 77/77, PERMCALL 39/39, CAMTEST 7/7; two review passes; APK
v1.9.7.1-6e5d022, versionCode 198 (so v1.9.8 takes 199), sha256 `1ed71d07...c81a7e1292`, 142,334,438 bytes; APK only on
`binaries`, no patches zip (as since v1.9.1).
v1.9.8 (owner's 12 Nov directives "self-healing cache, Diagnose AI, GitHub login & database engine", then "no Client ID
box, one-tap login, integrity gate", then "compact cute card"; records `engineering/v1.9.8-verification.md`,
`v1.9.8-project-data-audit.md`): `project.BuiltInCache` (app start: version change moves cache/libs/{libs,dexs,archives,
desugar} + compiledLibs aside, staged leftovers listed before any build and deleted on a guarded thread; whole archives
unpacked staged; `Dp.verifyBuiltInLibraries` after `getBuiltInLibrariesReady` checks every used library's files against
libs.zip / dexs.zip sizes and re-unpacks (note, not warning); `recover` + one restart in DesignActivity /
ExportProjectActivity when a step names `/cache/libs/(libs|dexs)/<name>` with an error on the same line; Build Doctor
`BUILT_IN_CACHE`); Build Doctor rules (duplicate-class advice, M3 names, file names, class versions), `Ix.settleExported`
(exported="true" on filtered components, target 31+), storage note; `com.sketchware.ai.github` (Device Flow with the
public Client ID `Ov23liRZYoX7Y9YTJmfJ` in strings.xml — the owner's OAuth app "SketchwareAI" needs **Enable Device Flow**
ticked; token AES-GCM under an Android Keystore key; `CloudBackup` to private `SketchwareAI-Projects` via the Git Data
API; compact `GitHubScreen` (render `V198Test`), one tap copies the code and opens a Custom Tab; `AppControl` reads
`config/app-control.json` from main on raw.githubusercontent.com: notices only); `ProjectIds.free` for restores and new
projects, zip-slip refused. PKCE not possible (GitHub's token endpoint needs the secret). Declined again: native/Java
integrity gate (public test key: clones carry the same certificate), a remote switch that locks the IDE, 45-day expiry,
workspace locked until sign-in; not built: Google One-Tap / e-mail code (needs a Google OAuth client with a private
release key, newer AndroidX, a mail server), Discussions store. ART here can't open sockets (libcore IPv6): network code
runs in `tools/jvm-tests/GitHubClientTest` against a fake GitHub; the session proxy also refuses github.com/login/* from
the shell. CACHETEST 31/31, GITHUBTEST 22/22, DOCTORTEST 19/19, GITHUBCLIENT 20/20, JAVAEDIT 101/101; two review passes;
APK v1.9.8-90559c6, versionCode 199 (v1.9.9 takes 200), sha256 `42dd8414...9605195c`, 142,386,084 bytes.
v1.9.9 (owner's 12 Nov evening directive after the phone test: GitHub "you're all set", app "Sign-in didn't work";
record `engineering/v1.9.9-verification.md`): cause = v1.9.8 polled from the screen and gave up on the first
IOException while Chrome was in front (Android 15 cuts a background app's network). `github.SignIn` (app-wide; own
thread; network errors / 5xx while waiting = keep waiting until `expires_at`; code saved and resumed after a process
stop; `pollNow` on resume, never two checks closer than the interval; account read retried on 5xx/429/403; avatar
downloaded by SignIn). Auto-return: the Custom Tab is opened with `startActivityForResult(…, 7311)` and closed with
`finishActivity` when the token arrives (not an activity start: Android 15 refuses most background starts; the
"activity in the back stack of the foreground task" exception is gone from the docs); CLEAR_TOP | SINGLE_TOP start only
as fallback when no screen of the app is resumed (`ResumedCounter`); KEEP_ALIVE extra naming `KeepAliveService`
(best effort). `TokenStore` v2: GCM associated data = SHA-256(ANDROID_ID | signing-cert SHA-256 | GitHub user id);
v1 tokens = signed out. `AuthGuard.check` at MainActivity.onResume, New Project / MyProjectSetting (new), DesignActivity
(open + Run), ExportProjectActivity, BackupRestoreManager.restore/doRestore; required only when app-control.json says
`require_login` **and** was fetched online in this process **and** sign-in can work (`markUnavailable` for Device Flow
off / no Client ID / Keystore / no browser): never a permanent lock-out (review finding). Repository keeps
`"require_login": false` until the owner confirms sign-in on his phone; no account-name bypass (a backdoor). "Cloud Sync &
Account" (drawer + title), drawer-card look, every project with Back up / Restore, "Only on GitHub"; render `V199Test`.
`config/app-control.json` min 200 + v1.9.9 link (push `binaries` before `main`). GITHUBTEST 34/34, GITHUBCLIENT 26/26,
CACHETEST 31/31, DOCTORTEST 19/19, JAVAEDIT 101/101; two review passes (a restore-watcher crash, gate lock-out, a second
screen after the gate, a lost approval on 5xx: all fixed). APK v1.9.9-6071ad5, versionCode 200 (v1.9.10 takes 201),
sha256 `85d8d75a...28592d589`, 142,398,392 bytes. The relcheck API step's grep doesn't match api_level.py's output:
compare `MISSING|NOCLASS` lines by member (`apimembers.sh`: v1.9.8 vs v1.9.9 0 new).
v2.0.0 (owner's 13 Nov directive "in-app zero-Chrome GitHub auth, individual project sync/import, unified glass pill UI &
deep hardware-bound auth guard", with his Liquid Glass design files; record `engineering/v2.0.0-verification.md`):
`design/` (PDF + token sheet + tokens-to-resources map; read before visual changes). `github.GitHubInAppAuthDialog`
(GitHub's device page in the app's own WebView: https github.com main frames only, no JS bridge, Safe Browsing, cookies
kept while signed in and removed at sign-out; `fillScript` fills the code (8 one-letter boxes or one code box, never half,
never presses Continue / Authorize; jsdom test `tools/jvm-tests/fill-script-test.js`); one window at a time; closes on
the token). Custom Tab, `KeepAliveService`, finishActivity route removed. Scope `repo user:email` (primary e-mail).
`GitHubSession` (profile, sign-out, `recheckOnline` every 6 h: 401 = signed out for that token), drawer account card
(`main_drawer_header.xml` + `DrawerAccountCard`; "Cloud Sync & Account" item and list gone; `GitHubActivity` = gate only;
`GitHubScreen` → `GitHubViews`), `CloudSync` (project Back up → "On this phone" / "To GitHub"; new projects backed up when
signed in, offline pending; **background backups read the saved project with private hC.i()/eC.g()+e() instances via
`BackupFactory.setReadSavedDataOnly` / `CustomBlocksManager(sc_id, true)`: jC's getters empty the editor's live project
in place** (review HIGH); `BackupFactory.backup` serialised, `_cloud_temp`), `GitHubImport` + `GitHubImportDialog`
(Restore card → ".swb file" / "Import from GitHub": own backups or a pasted repository / folder / .swb link; a link never
copies local libraries), AuthGuard also at the block editor (`LogicEditorActivity.finish()` guarded), Library Manager /
Resolver and each export button, `AppControl.refresh` every 6 h; GitHub pills without the outer glow
(`ob_cta_pill_soft*`). Not built: owner-name bypass, "Open in browser" fallback (owner's call). GITHUBTEST 39/39,
GITHUBCLIENT 34/34, FILLSCRIPT 12/12, CACHETEST 31/31, DOCTORTEST 19/19, JAVAEDIT 101/101; three review passes; APK
v2.0.0-5148377, versionCode 201 (next 202), sha256 `d4ee6d84...30cb302c0`, 142,414,639 bytes.
v2.0.1 (owner's 13 Nov directive after the v2.0.0 phone test, screenshots: cut sign-in header, blank page after
"Continue with Google", GitHub "Too many requests", cut import texts, plain backup list; record
`engineering/v2.0.1-verification.md`): sign-in window two rows (`GitHubViews.authChrome`: ✕ · "GitHub Sign-In" · ⟳,
3dp orange loading line, code pill + status up to 5 lines, status under the code with font ≥ 1.15 or < 330dp; never
`setSingleLine` + centre gravity: it drew the code outside its pill), "Sign in via browser" card (code copied, Custom Tab
by intent extras, `onWindowFocusChanged` → `pollNow`), `onCreateWindow` (tap only, GitHub's address into the same view),
`recoverSoon`/`recover` (≤ 2 per 30 s) after a refused redirect, slow 20 s / stalled 60 s lines, GitHub 429 page →
one-minute countdown, `onRenderProcessGone` on main and popup WebViews (≤ 2 re-creations per 60 s); user agent unchanged
(removing "; wv" = bypassing Google's embedded-sign-in block: declined). `SignIn.pause` on close keeps the saved code;
an approval in flight still counts while its code is `rescuableCode`; ≥ 10 s between new codes, none for 60 s after a 429;
token saved before the e-mail read. `GitHubHttp`: 30 s / 120 s timeouts, GET retries (1/3/7 s + jitter) after IOException
or 502-504 (never `NoRetry`: local file, too large), Retry-After ≤ 10 s waited once, rate-limit pause **per credential**
(anon vs token; review HIGH: a signed-out import blocked the account) on `elapsedRealtime` from Retry-After or reset −
Date, 1 s-1 h; writes never retried; `download` returns a Response. Back up sheet (`ProjectBackupSheets`,
`GitHubViews.backupSheet`: the two classic boxes, remembered, both on at first; "Save on phone" =
`BackupRestoreManager.backupNow`, "Back up to GitHub" = `CloudSync.Options`, kept for a waiting backup; automatic backups
`Options.AUTOMATIC` = blocks on, libraries off), Restore sheet (local .swb / GitHub import); import sheet: short hint,
two-line rows, offline own-backup list (never creates the repository: `openIfExists` first); a linked backup's local
libraries only after asking ("Without libraries" first), copied ones get `imported_from_link.txt`
(`LibraryAutoResolve.FROM_LINK_MARK`: auto-repair never enables them, `LibraryInstaller.usable` false, `LibraryHeal`
replaces them only after the Maven download). Declined: Google Tink (Keystore AES-GCM already; protobuf-lite clash),
Credential Manager (no GitHub provider; token would go to a password cloud), an OkHttp rewrite (4.10.0 already in the
APK; HttpURLConnection is OkHttp on Android). Harness: `stubs/android/os/{Handler,Looper,SystemClock}` (post drops).
GITHUBCLIENT 48/48, GITHUBTEST 48/48, FILLSCRIPT 12/12, renders `V201Test` / `V201LargeFontTest`; three review passes.
APK v2.0.1-d450f80, versionCode 202 (next 203), sha256 `c723881f...4242408f5`, 142,434,970 bytes.
v2.0.2 (owner's 14 Nov directive after the v2.0.1 phone test, 7 screenshots: GitHub's home feed after signing in, blank
page after "Continue with Google", drawer "Sign in with Gi…" / "@cr…", Back up to GitHub not visibly running; record
`engineering/v2.0.2-verification.md`): `GitHubInAppAuthDialog.toDevicePageIfSignedIn` (GitHub landing pages "/",
/dashboard, /home, /feed, /explore, /welcome, /onboarding, /copilot, /notifications → device page; all but "/" only with
the `logged_in=yes` cookie; ≤ 3 a minute, 3 s apart, never during the 429 pause, never on the page Back reached:
`backPending` → `backUrl`, 10 s); Google / Apple: `isSocialSignIn` in `shouldOverrideUrlLoading` / `onPageStarted` +
injected `SOCIAL_SCRIPT` → `sketchware-ai://browser-sign-in` → `socialHandoff` → `openBrowser` (jsdom
`tools/jvm-tests/social-script-test.js`); Custom Tab by `startActivityForResult(…, 7311)` + keep-alive extra
(`KeepAliveService` back, stops itself on a start) and `finishActivity(7311)` on the token; `MainDrawer` closes the
drawer (`DrawerLayout.b()`). Drawer card: marquee name / @login / e-mail, Sign out under them. `GitHubProgress` (0-100%
sheet: backup via `CloudSync.upload(…, Progress)` with upload bytes, import via `GitHubImportDialog.startImport`; Hide =
toast at the end; after Home it stays at 100%; a gone screen = toast). `ProjectLinks` (`data/<sc_id>/github_backup.json`
{url, path, sc_id, login}: travels inside .swb backups, so a link counts only for its own project id and not under
another account; `onChanged` refreshes `GC`) + share button `ob_share_link` beside #id. Import ⓘ guide
(`GitHubViews.importGuide`), found backups / versions as rows. GitHub component `project.GitHubCode` (type **2026**, type
name "GitHub", class `SketchGitHub`, listener `gitHubListener`, six events, palette 101, seven blocks; helper
`resources/com/sketchware/ai/project/SketchGitHub.java.txt`, Java 7, framework + org.json, `explain()` per HTTP answer,
fragment `isAdded` by reflection; INTERNET; `GitHubCode.tokenWarning` (also `files/java`) → `BuildWarnings` on Run and
a two-line toast on exports; `BuildDoctor.gitHub`). Fixture 934 `github` (16 steps, 0 warnings; `h.CallGitHub`
GITHUBCALL 17/17; export built with Gradle), GITHUBTEST 51/51, GITHUBCLIENT 51/51, SOCIALSCRIPT 13/13, DOCTORTEST
21/21, render `V202Test`; three review passes (MEDIUM: a backup's end lost after Home / a re-created screen; LOWs:
share button late and carried by restored copies, silent import errors after Hide, device-page move during a 429 /
twice per landing / on Back, a second browser tab, a started keep-alive service, token warning Run-only, helper in
fragments; all fixed). Known limit: a user's own custom component named "GitHub" or with id 2026 is shadowed by the
built-in. APK v2.0.2-4d98560, versionCode 203 (next 204), sha256 `018a34b7...2e4ed537e7`, 142,463,769 bytes.
v2.0.3 (owner's 15 Nov directive "CRITICAL STABILITY & UX OVERHAUL" after the v2.0.2 phone test, 12 screenshots: signed
out by itself, blank "Getting a sign-in code…", backup stuck at 1% / failing at 90% with a 401, import list on
"Loading…", drawer text overlapping, black recents card; record `engineering/v2.0.3-verification.md`): **never
auto-logout**: only Sign out calls `TokenStore.clear()`; `token()` never deletes (bindings with "?" parts tried and
re-sealed by compare-and-set; writes under the shared `LOCK`, reads without), `problem()`; a 401 =
`GitHubSession.markRefused(context, note, sealedKey)` (card in `ob_error` + "Sign in again"; backups wait), also from
`recheckOnline`; `DeviceFlow.start(…, Tries)` 10 s / 15 s timeouts, three tries; the device page loads at once
(`devicePageAskedAt`, 15 s wait, `pageFailed` → reload, never fill an error page). FLAG_SECURE never set (the black
recents card = the browser / WebView task snapshot). Drawer card: top row picture · GitHub + state · Sign out, details
wrap (no marquee). `CloudSync` job queue (taps first, a second tap joins, `afterRunning` follow-ups, `finally` + Throwable,
pending on IOException / sign-in problems); backup after save (`projectSaved(scId, leaving)` from DesignActivity's
ProjectSaver / SaveChangesProjectCloser, System Settings key 2 `P12I_github_backup` default on, content `fingerprint` per
account, plain Save ≤ every 5 min, repack ≤ 3 when the fingerprint or `stamp` changes while packing). `SwbParts`: > 4 MiB =
4 MiB blobs `<swb>.parts/NNN` (git id checked, three tries incl. a 401 while GET /user works) + manifest
`<swb>.parts.json` (always written; share link = the .swb while one file); stale paths deleted with `sha: null` in the
same tree; download prefers the .swb at that commit, else parts by blob id (`application/vnd.github.raw`, checked
once against the real API with `gh api`), size + SHA-256 checked. Import list from the phone first (`LIST_LOCK`).
Public / Private + Share pills (`ob_github_pills` beside #id; icons `ob_ic_public`, `ob_ic_lock`): `PublicCopy` =
own repository `SketchwareAI-Public-<name>[-n]` created private (description "Sketchware AI public copy <id>:"),
uploaded, recorded public, then PATCH private:false (refused → record back to private); found by
`GET /repositories/{public_number}` (owner = login; renames followed; a copy private / gone on GitHub → record private
with a remark); `SketchwareAI-Projects` refused by name in any case by every PATCH; public link = repository page;
`github_backup.json` fields only for its own sc_id and account, dropped by every .swb restore. GitHub blocks #1F6FEB
(*has token* #2EA043), guide buttons "Open GitHub token page" / "Create GitHub sample project", `GitHubSample` "GitHub
API Demo" (seeded once from `GC.onCreateView`; fixture spec `ghsample` 935). Fixtures 909 (fonts: `pip install fonttools
brotli`, npm) and 910 (`sdkmanager "ndk;28.2.13676358"`) ran again for the first time since v1.9.0. Four review passes
(HIGH: a project named "Projects" could publish the backup repository, same-name projects shared a copy, New Project
re-picking its id lost the icon; MEDIUM: published before the upload, Private could falsely succeed, renamed copies,
early-page failure; all fixed). Known limits: a public copy is forgotten when the project is backed up under another
account (stays public), a copy moved to an organisation counts as gone, v2.0.2 can't import backups in parts, the 401's
root cause unknown. APK v2.0.3-0d1ab27, versionCode 204 (next 205), sha256 `b70a700d...7d3c6406`, 142,497,857 bytes.
v2.0.4 (owner's 15 Nov directive "CRITICAL ARCHITECTURE, UI & PERFORMANCE (v2.0.4 / versionCode 205)" with 12 v2.0.3
screenshots, re-sent after worker restarts; the last version governs: its "multi-device discovery" replaced a
single-device lock / auto-logout, which was **not built**; record `engineering/v2.0.4-verification.md`):
`github.ProjectRepo` = one private repository per project `SketchwareAI-<name>` (`-2`…, "Projects" → `-App`, topic
`sketchware-ai` always kept, description mark), found by repository number; versions = releases `v<name>-<code>` with a
hidden facts line in the body, assets uploaded raw to uploads.github.com (16 MiB parts + `.swb.parts.json`, the APK built
since the last backup), draft → publish, same tag = update (APK kept without a newer one), ≤ 5 versions, ★ Standard never
pruned, tags removed; downloads by the asset redirect without the token; `listOwn` discovery; `SketchwareAI-Projects`
read only. `ProjectLinks` record: repo, repo_number, visibility, tag, fingerprint, apk_time, standard_tag (v2.0.3 public
copies adopted); `linkRestored` (never two projects in one repository). `project.ProjectDiffAnalyzer` (offline snapshots
`data/<id>/snapshots/v<name>_<code>_snapshot.json`, ✨ / 🛠 / ⬆️ notes, CHANGELOG, README, description, topics),
`PublishDetails`, `PublishActivity` (Private pill; Public pill → Edit public details / Switch to Private), `CloudSync`
rewritten (lanes work / imports, keys, Cancel = interrupt + disconnect, Retry only when retryable, per-job remark,
staged imports under `ProjectIds.RESTORE_LOCK`), `CloudSyncService` (dataSync FGS, FOREGROUND_SERVICE +
FOREGROUND_SERVICE_DATA_SYNC asked for by the owner; never stopped before startForeground: flags tied to the instance, a
start count, stops inside the lock), `GitHubProgress` (Hide / Cancel / Open on GitHub, Retry / Close), full-screen
`GitHubBackupsActivity` (GitHub tab with version chips Latest #1 / ★ Standard #2, older backups; On this phone .swb
list), `GitHubLinkActivity` (github.com/*/SketchwareAI-*, sketchwareai://import; Android 12+ needs Open by default),
`RepoCache` + `discover` after sign-in; cards: project name one line to #id, package left + pills right; drawer 14sp /
11sp with copy buttons. GitHub component: `name()` strips @ and links (a block field starting with "@" is a block link
upstream: typed "@user" → ""), listFiles / listReleases / downloadFile / showList / describe + four events; GitHub API
Demo with a ListView. Never `setSingleLine` on a centred pill (`GitHubViews.oneLine`; the v2.0.4 renders showed empty
labels again). Renders now run the real Restore / Publish screens (`tools/layoutlib-renders/setup_v204.sh`,
`V204Test`: window-less stand-in base, Environment replaced by a folder, `drawable-v24` glass files not copied).
`mk.sh` compiles UTF-8. GITHUBCLIENT 104/104, GITHUBTEST 78/78, GITHUBCALL 23/23; three review passes (HIGH: a service
stopped before startForeground, a shared link crashing the restore screen before storage access; MEDIUM: APK deleted on a
same-version backup, two restores picking one id, Switch to Private undone by a running Publish, a stopping service
wiping the next start's flags; all fixed). APK v2.0.4-208a80a, versionCode 205 (next 206), sha256 `ab092877...e8868e004`,
142,574,278 bytes.
v2.0.5 (owner's 16 Nov directive "CRITICAL BUG-FIX, DIAGNOSTICS & UX HARDENING (v2.0.5 / versionCode 206)" with 9
v2.0.4 phone screenshots, sent with a "v2.1.0 / versionCode 206" overhaul directive: its bug fixes are here, the overhaul
(HoneyDrop bottom bar, full-screen tabs, Play Store / Community, single-device lock, update gate) is **next, versionCode
207**, not built; record `engineering/v2.0.5-verification.md`): `CloudSync` a tap pauses a running automatic BACKUP
(`deferred`, `requeueDeferred` after the taps' jobs), waiting line names the running job + percent, watchdog (`STALL_MS` 5
min → stopped + Retry, `ABANDON_MS` 20 s → thread left, new worker; never while `packing` / restoring); cancels kept per
thread (`GitHubHttp.CANCELLED`, `isCancelled`, `endJob`: Android's okio clears the interrupt flag); checkpoint resume
(`backups/staging/resume/<id>.swb|.json`, key = data fingerprint + list entry + resources + libraries + custom blocks read
before packing, 7 days; `ProjectRepo` reuses the draft with the same tag + SHA-256, skips assets already uploaded,
`PART_BYTES` 8 MiB); refused only on an exact 401 from GET /user (`CloudBackup.refusesSignIn`), quiet waiting while
refused, `failedSignIn` → Sign in again reruns; `SyncDoctor` "What to do" per failure; `GitHubProgress` two rows +
POST_NOTIFICATIONS once / Turn on; `RepoViewerActivity` (Open on GitHub everywhere; APK downloads on a static queue);
`GitHubViews.input` (editTextStyle: focusable fields) + `linkBox` (Paste pill); Public details Save on its own thread
(`CloudSync.saveDetails`; a running backup re-reads them); carousel `ordered` / `badgeOf` (★ Pinned front, New, "+N
older"); `ProjectNameValidator` 64; `Demos` (mark holds its sc_id) + `DemoCards` row in `GC`; analyzer format 2
(MoreBlocks, variables, lists, parts, own files; README screen table); drawer card bottom row Sign in again / Sign out.
GitHub's OAuth limit: 10 tokens per user / app / scope, an 11th revokes the oldest unused (else least used) one.
Renders `setup_v205.sh` + `V205Test` / `V205LargeFontTest` (font 1.3). A test meeting a paused job: use a tap job when
the check means "waits behind a running job". GITHUBCLIENT 107/107, GITHUBTEST 91/91, GITHUBCALL 23/23, CACHETEST 31/31,
DOCTORTEST 21/21, JAVAEDIT 101/101, JAVAEDIT-OPEN 15/15; three review passes (HIGH: Demo row not drawn on the first load;
MEDIUM: cancels lost to a cleared interrupt flag, stale resume content, interrupted NIO dropping the checkpoint, false
refusal after a 5xx, details overwritten by a running backup, a malformed demo.json crashing the projects screen; all
fixed). APK v2.0.5-1bc8cc1, versionCode 206 (next 207), sha256 `9c68de5f...506f194ea`, 142,612,018 bytes.
v2.1.0 (owner's 16 Nov "MASTER DIRECTIVE (v2.1.0 / versionCode 207)" with 7 v2.0.5 phone screenshots; record
`engineering/v2.1.0-verification.md`): Home without drawer / FAB (`main.xml` root CoordinatorLayout `clipChildren=false`,
`MainDrawer.java` unused): `ui.HoneyDropBar` (six tabs, Canvas drop / waves / honey pill #FF6D24→#FFB347→#FFD166,
760 ms, `res/raw/honey_drop.wav` via SoundPool only with ringer normal + switch on, `frameForTests` for renders, one tap at
a time) → full-screen tabs (`ui.TabScreens` close guard "Do you want to close X?", Back on Home = finish; Create =
`GC.openCreate` → NewProjectActivity as a tab; `ui.SettingsActivity` holds the drawer's items, account card, sound and
backup switches, App updates badges); `GitHubViews.fitOneLine` (Android 8+ autosize; bar 6-9.5sp, Restore tabs 9-12sp:
whole at font scale 1.3 on 360 dp). Restore projects tabs GitHub | Demo | On this phone (Demo row off Home), compact
cards, Paste imports at once. `GitHubHttp.quick` (10 s, one try) + saved viewer page. 401 asked twice (3 s), refusal
note with the sign-in's history. CloudSync lanes work / work2 (taps) / auto / imports, a project's jobs share a lane,
`combined` notification ("N GitHub jobs"), paused job requeued in the lock that frees the lane. `PlayStore` (topic
`sketchwareai-playstore`, `playstore/listing.json` + screenshots, cache, publish after asking: public + topic +
Discussions, `SketchwareAI-Projects` refused) + `PlayStoreActivity` + `CommunityActivity` (smartapps000-hub/SketchwareAI
Discussions; **off on GitHub until the owner switches them on**) via `GitHubGraphQL`. `SingleDeviceGuard`
(`.device-session.json`: SHA-256(install id in no-backup | login) + sign-in time; claim recorded locally first, `decide`
claim / keep / signout; reverses v2.0.3's never-auto-logout for this case only). `AppControl` gate: 3.5 s → update
(`force_update` only with a link; `AppUpdater` in-app download into `cacheDir/updates`, provider `cache-path`,
SHA-256 from `update_sha256`) → `passGate` (AuthGuard, device check); `latest_version_*`, `coming_soon`. Render harness
`setup_v210.sh` + `V210Test` (window-less base takes `Activity activity` parameters by sed). JVM `V210ClientTest`
(JDK HttpServer fake): V210CLIENT 27/27; GITHUBTEST 102/102, GITHUBCLIENT 107/107, CACHETEST 31/31, DOCTORTEST 21/21,
JAVAEDIT 101/101, JAVAEDIT-OPEN 15/15; two review passes (HIGH: Publish NPE, the device check signing out the phone that
just signed in; MEDIUM: shared picture list, publish cut off by leaving, update gate gaps, update APK in shared storage,
mark time = write time; all fixed). Permissions unchanged. APK v2.1.0-ed691a0, versionCode 207 (next 208), sha256
`e2330d1c...b0f0b08edb`, 142,693,495 bytes.
v2.1.1 (owner's 21 Nov "DIRECTIVE (v2.1.1 / versionCode 208)" with 10 v2.1.0 screenshots, then seven corrections the same
day; record `engineering/v2.1.1-verification.md`): **default APK icon** (only for projects without an own icon; template
`assets/resource/600/res.zip` → `drawable-xhdpi/app_icon.png`, also the IDE preview `ob_app_icon_placeholder.png`; made by
`tools/icons/make_default_app_icon.py`): Android Studio's round legacy icon element for element (132 px circle on 144, K =
132/74 px per unit, grid, 45° long shadow, robot with eye holes, drop shadow) in glass: frosted slate-obsidian #23262E →
#16181E + faint #FF6D24 tint, interior hairline grid only (0.5 unit, 9 %; no 19/89 edge lines), dark cast shadow #040406
58 % → 0, robot = light frosted white glass, top gloss, **no border** (owner: "this is final"; a squircle, a rim, an orange
spotlight and a solid white robot were each rejected). Home cards keep the 2-letter monogram. `RepoIcons` (playstore/icon.png
per repository, git blob id skip, 7-day refresh, `.none` 24 h, kept without a token). `HoneyDropBar` clear glass (no gold:
teardrop + micro droplets, crater + icon dip, crown/jet/beads, icon onto a glass crest, full-width waves, 1150 ms, opens at
0.40; new synthesized `honey_drop.wav`, `tools/sound/make_honey_drop.py`). Play Store: search at the top (phone filter, GitHub
search, @creator), version lines from `listing.json` ("Re-published vX (c) • Update #N"), app page hero → counters (Downloads
from asset counts; Likes / Shares / Views = ❤️ 🚀 👀 reactions on a "📊 … · Play Store" discussion; the 👀 is automatic and
public) → one row of 48 dp capsules (Install APK orange / .SWB / Demo / GitHub) → description, What's new → screenshots →
reviews; creator page; publish form + pictures staged per repository (`files/publish_staging/<n>`), a publish = `CloudSync`
STORE job under `Job.login`; Community feed built in the app (no 404 links). 401: store jobs wait and `resumeAfterSignIn`
reruns them only for the same account; Sign out forgets them; backup rules leave the sign-in prefs out of Android backup /
transfer. `config/app-control.json`: min 208, latest 208, `force_update` true (v2.1.0 phones must update in-app). Renders
`setup_v211.sh` + `V211Test` / `V211LargeFontTest` / `V211BarTest`. V211CLIENT 13/13, V210CLIENT 27/27, GITHUBCLIENT 107/107;
ART suite in the record; three review passes. APK v2.1.1-491ab6c, versionCode 208 (next 209), sha256 `c623ae92...b45018b4f`,
142,804,337 bytes.
v2.1.2 (owner's 21 Nov "CRITICAL PERFORMANCE, UX & BUG-FIX DIRECTIVE (v2.1.2 / versionCode 209)" with 17 v2.1.1 phone
screenshots; record `engineering/v2.1.2-verification.md`): **tabs kept behind Home** (`TabScreens`: no close question;
Back = Home via `FLAG_ACTIVITY_REORDER_TO_FRONT`, Home re-opens tabs with it (`reopen`), `onNewIntent` takes the tab marks
or, for a stray inner page, finishes it and asks again; Create closes (`EXTRA_CLOSES`); Back on Home = `moveTaskToBack`,
in another app's task `finishAffinity`; `GitHubLinkActivity` never CLEAR_TOP). Zero-lag: `GC.a` reads the list on an
executor (generation number, `LAST_LIST` copies), memos in `ProjectLinks.read` (cleared on writes / `listChanged`),
`PlayStore.cached`, `GitHubSession.profile` (+ `warmUp`), `AppControl.cached`. Update: `UpdateCard` (heading glow, "vA → vB",
`update_reason`, ≤ 3 `update_notes`; required = no Later, not dismissible), `AppUpdater` without Cancel (Hide; Hide +
Retry), `UpdateNotice` (progress while hidden, "Tap to install" also when the app is in the background); app-control
`status_message_max_version_code` (v2.1.1's own dialog gets the text). Sign-in: no update path signs out; the one-phone
rule compared installs: marks now carry `device_key` (hash of ANDROID_ID | login; legacy marks: the model), a mark of this
phone never signs it out; `SessionLog` (no_backup, sign-ins / sign-outs with reason / installs / updates) → the signed-out
card's line. `OtpAssist` code bar on github.com `/sessions/verified-device` (Open Gmail, Paste & fill) and
`/sessions/two-factor…` (digits only; GitHub's own submit after 0.5 s unless the page sent it). Upload: it already streamed
fixed-length with 64 KB writes; `UploadSpeed` (last ~8 s, "handed to the network · waiting for GitHub to confirm", a
background-slowness note), one asset up to 25 MiB (`SINGLE_MAX_BYTES`, `partsFor`). Letters in the app (`MonogramDrawable`,
`PlayStoreActivity.monogramTile`), the round icon only in APKs. Play Store title without subtitle, slim Publish row, hero
rows apart, four counters on `ob_pill16` (press foreground), Like always answers; Restore `slimCard` for Demo / phone, no
Demo paragraph; `HoneyDropBar` corners sampled along their arcs (no step above Home). Renders `setup_v212.sh` +
`V212Test` / `V212LargeFontTest`; jsdom `otp-script-test.js` (OTPSCRIPT 11/11); GITHUBTEST 124/124, V211CLIENT 13/13,
V210CLIENT 27/27, GITHUBCLIENT 107/107; three review passes. APK v2.1.2-2dbb401, versionCode 209 (next 210), sha256 `ef44b98e...7566418c`, 142,824,153 bytes.
v2.1.3 (owner's 22 Nov phone review of v2.1.2, 11 screenshots, Telugu; record `engineering/v2.1.3-verification.md`):
`UpdateCard` "UPDATE AVAILABLE" 26sp in `ob_error`, REQUIRED tag, KEY FEATURES numbered (`update_notes`), BUGS FIXED · MORE
EFFICIENT with ticks (new app-control `update_fixes`), Later / Update as glass pills (`ob_amber_pill_state`, icon + label
centred; the v2.1.2 → v2.1.3 step still shows v2.1.2's card). Backups: `ProjectRepo.sendAll` sends parts and the APK 4 at a
time on helper threads (`GitHubHttp.adopt` / `disown`, a job's cancel reaches them; a cancel that closed the socket is
`Cancelled`), parts from 3 MiB of `partBytesFor` (2 MiB up to 96 MiB, then about 48 parts, 16 MiB at most: GitHub's write
limits; every version since v2.0.4 restores any part up to 16 MiB), resumed drafts keep only this backup's files;
`CloudSync.runWithRetries` (BACKUP / IMPORT, network failures only `isNetwork`: 5 / 15 / 30 s and up to 2 min for a
network each, then Retry); `CloudSyncService.clearFinished` (the old "Didn't work" notice goes at a tap and when the job
starts; end notices `finishedId` 21000 + 12 bits); `GlassNotice` (RemoteViews card, `ob_notification_glass(_big)`, plain
shapes only: checked with `RemoteViews.apply` in layoutlib); decimal MB. Restore: `groupCard` (phone .swb by
`backups/<project>/`, demos by name; Restore / Open in the title row; selector + ★ Pin in `sketchware_ai_restore_pins`;
demos' Public / Private + Share when linked, else Delete). Play Store: Publish in the header, slim hero (orange one-line
title, @creator / version / Follow pills, counters inside), Install APK · .SWB · GitHub · Review, "About this app" two lines;
Follow = PUT / DELETE /user/following (scope `user:follow` added to `DeviceFlow.SCOPE`; older tokens: "Sign in again to
follow"). Speed: `HoneyDropBar.OPEN_AT` 0.14, 150 ms tab fades (`ob_tab_in/hold/out`), New Project reads `lC.b()/c()` (each
decrypts every list file) off the main thread under `ProjectIds.RESTORE_LOCK` with the folders, id kept in
`onSaveInstanceState`. `OtpAssist.pageKind` "login" (code bar on GitHub's sign-in pages). Gson 2.15.0. Renders
`setup_v213.sh` + `V213Test`. GITHUBTEST 137/137, GITHUBCLIENT 112/112, V210CLIENT 27/27,
V211CLIENT 13/13, JAVAEDIT 101/101, JAVAEDIT-OPEN 15/15, CACHETEST 31/31, DOCTORTEST 21/21; three review passes. APK
v2.1.3-e1bcdcb, versionCode 210 (next 211), sha256 `4ecff3af...5bbba4`, 142,870,987 bytes.
v2.1.4 (owner's 22 Nov review of v2.1.3, 10 screenshots, Telugu; record `engineering/v2.1.4-verification.md`): the sign-in
code bar follows GitHub's page (`OtpAssist.PROBE_SCRIPT` every 1.5 s in front + each page finish: code field, "Send a code
via email", "sent to" address; `SEND_SCRIPT` = E-mail me a code; recovery / passkey pages vetoed); a code copied while away
(any text clip; description checked first, no "pasted" notice otherwise) fills itself on return; `OtpNotifications`
(NotificationListenerService, opt-in via Android's Notification access, Android 8-14 only: Android 15 hides one-time codes
from such listeners; armed only while a window waits, `requestUnbind` otherwise; codes after "code"/"verification" only,
posted after the page offered one, never twice per window). Sign-out after update = GitHub ended the token (no app path
changes it): `token_print` in the refusal note + "Why? GitHub's security log" (refusals only). Publish: one-line step 1
with Change, `project.StoreDescription` writes the description from the project, Done stays ("Done · See it in the
store") → the list with the app first (`PlayStore.notePublished` / `withRecent` / `refreshCache` under one lock, 24 h,
`forgetRecent` on Private). Follow always (followers from GET /users, own app "👥 N", creator page Follow), creator levels
`PlayStore.badge` (Verified / Trusted / Not verified / Official, rules on tap), country `Countries.fromLocation` (GitHub
Location only). Renders `setup_v214.sh` + `V214Test`; jsdom OTPSCRIPT 24/24; GITHUBTEST 150/150, V211CLIENT 15/15,
V210CLIENT 27/27, GITHUBCLIENT 112/112, CACHETEST 31/31, DOCTORTEST 21/21, JAVAEDIT 101/101, JAVAEDIT-OPEN 15/15; three
review passes. JVM client tests need the harness's android/os + util stubs (SystemClock, Handler, Looper, Build,
Environment, Base64, Log) before android.jar. APK v2.1.4-23ec136, versionCode 211 (next 212), sha256 `0687a5a7...26bab0a4`,
142,903,627 bytes.
v2.1.5 (owner's 23 Nov review of v2.1.4, 12 screenshots, Telugu; record `engineering/v2.1.5-verification.md`): country by
itself (`PlayStore.phoneCountry`: SIM / network / region, no permission; Publish line "🌍 Country on your store page … ·
Change", fixed at Publish and named in Make it public?, Don't show per account; `creator_country` in listing.json; own page
"Show … on my store page" = `PlayStore.shareCountry`); levels `PlayStore.badge`: ✔ Verified 30 days + an app, ★ Trusted a
year + 3 apps / 10 followers / 50 downloads. Follow like Subscribe: fixed 108 dp pill (orange Follow → glass ✓ Following,
bounce), state per account in prefs `playstore_follows` (`knownFollowing`, `tapFollow`: taps of 2 min kept), scrolling
@creator / version pills (`GitHubViews.MarqueeText` + `ob_pill16_tap_state`: selected to scroll without a pressed look),
followers / following lists (`PlayStore.people`), "From creators you follow" first; `FollowWatch` JobService (72150, 4 h,
network, not persisted, after a Follow in the app; news = a new app / version published to the store after the creator's
first look, by the store page's `published_at`, first looks on GitHub's clock `GitHubHttp.serverNow`; ids 30000+); Android
13+ notification question at a Follow (7420, ≤ every 3 days, Settings when refused for good). Sign-in codes: clipboard
listener while the window is open (Gmail's notification Copy code fills on return), `OtpAssist.isDeviceCode`, Paste & fill
explains, GitHub Mobile's page "mobile" (path or probe's fifth part on /sessions) with E-mail me a code (only GitHub's own app
can answer that request). JSON power pack `project.JsonCode` (19 blocks, operators drawer, guide) + generated `SketchJson`
(resource `SketchJson.java.txt`, Android's org.json, Java 7, never throws: BOM, deep nesting, NaN in arrays; setters never
empty the variable; soft reader cache). Fixture 936 `json` (16 steps, 0 warnings; `h.CallJson` JSONCALL 15/15; lane item
`jsoncall`), SKETCHJSON 38/38 (AOSP org.json on the JVM), GITHUBTEST 160/160, V211CLIENT 17/17, OTPSCRIPT 27/27; renders
`setup_v215.sh` + `V215Test` / `V215LargeFontTest` (layoutlib asserts on the telephony service: the render copy skips it);
three review passes. A container restart stops background lanes: run the suite in chunks. APK v2.1.5-c9bb9ae, versionCode
212 (next 213), sha256 `392da6f2...34789c38`, 142,931,648 bytes.
v2.1.6 (owner's 28 Nov "FINAL PUBLIC RELEASE DIRECTIVE (v2.1.6 / versionCode 213)" with four screenshots: the 401 card,
a 6-digit code in GitHub's 8-digit field, another account's security log; record `engineering/v2.1.6-verification.md`):
"GitHub + JSON Live Demo" (`project.JsonSample`, kind `githubjson`, first in Demo by `Demos.rank`, seeded once, Make
pills for a missing demo; ids picked under `RESTORE_LOCK`, the current version not made twice; fixture spec `jsonsample`
937 + lane item `jsgen` / `h.CallJsonDemo` JSONDEMO 9/9); Settings → Notifications switch per account
(`PlayStore.setNoticesSwitch`, `notices_off_<login>`, ticked only when notices come, asks for / opens notification
settings); code length from the page (`OtpAssist` `wanted()`: pattern, minlength = maxlength, placeholder, box count;
maxlength alone = upper bound; probe sixth part 0/6/8; `fillScript` answers `length:8`; `codeFrom(text, length)`);
"Signed in here as @login" before the security log; `SignInPrompt` (sign-in window by itself once per refusal on Home /
Settings / GitHub screens after the gate, from `markRefused` and on resume; per-window `closedByUser()`, three closes);
`GitHubProgress.failedSignIn` opens it once per sheet; `SignatureGuard` (cert SHA-256 a40da80a…bf5dc; another key: no
sign-in, no token request (`NoRetry`), no updater, no required card, no sign-in gate; unreadable = allowed);
`GitHubHttp.tokenAllowed` (https api / uploads.github.com only); `update_urls` (Release asset first) +
`AppUpdater.downloadFirst`; **debug buildType `debuggable false`** (every DEX merged: 18 instead of 44, APK about 12 MB
smaller; `kotlinc`'s private MessageCollectorAdapter renamed `JavacMessageWriter` for D8's duplicate check; `lint {
checkReleaseBuilds = false }`); linkcheck keys methods by signature (D8's release-mode API outlines share the name `m`).
Audit: no app path ends the token on an update; GitHub ended it (its security log says how). CLAUDE.md section 12 feature
map; component inventory section 0b. GITHUBTEST 171/171, OTPSCRIPT 42/42, JSONDEMO 9/9, GITHUBCLIENT 112/112,
V210CLIENT 27/27, V211CLIENT 17/17; renders `setup_v216.sh` + `V216Test` / `V216LargeFontTest`; three review passes.
Creating the GitHub Release is refused by the session's proxy: the owner makes it. APK v2.1.6-4d14af8, versionCode 213
(next 214), sha256 `844fe2c0...2d662aad`, 130,423,825 bytes.
v2.1.7 (owner's 28-29 Nov "MASTER BUILD & RELEASE DIRECTIVE (v2.1.7 / versionCode 214)" + "Continue and finalize v2.1.7";
record `engineering/v2.1.7-verification.md`): **private release key** (`release-private.jks`, PKCS12, alias
`sketchware-ai-release`, RSA 4096, cert SHA-256 `29377c7e…258f7c`) through **APK Signature Scheme v3 key rotation**: v2 block
= the public test key (Android 8.0-8.1 read only v2, so installed versions update there), v3 block = the private key with
the lineage test key → private key (`--rotation-min-sdk-version 28`, rollback off); `tools/release/sign-release.sh` signs
the Gradle APK after the build (`SWAI_KEYSTORE`, `SWAI_KEYSTORE_PASS_FILE`, `SWAI_LINEAGE` from outside the tree; refuses
paths inside the repository); **the keystore, its password and the lineage are never in git** (owner's rule; `.gitignore`
`*.jks *.p12 *.pass *.lineage /keys/`); a lost key = API 28+ phones can never update again in place: the owner keeps
backups. `SignatureGuard`: Android 9+ the current signer must be the private key; below 9 the test key or the private key
(`verdict(sdk, sha)`). `TokenStore` binds sign-ins to the **original** certificate (`signingCertificateHistory[0]`, the
test key): binding to the current signer would have signed everyone out after the update. **Sign-in gates**
(`github.SignInGate`): one own project free; a second project (New Project's Create, the old settings screen), Run / Export
of any other own project, Library Manager / Resolver, custom components (`ComponentsMaker`), JSON power pack / GitHub
blocks dropped from the drawer, imports (`CloudSync.importProject`, `.swb` restore) open a glass sheet → in-app sign-in →
the action goes on; demos never ask; signed-in users never (offline too: the saved sign-in is read on the phone); no gate
offline, for an untrusted copy, when sign-in is unavailable, or with app-control `"gate_after_first_project": false`
(only an explicit false). **Tutorials** (`com.sketchware.ai.guide`): `Creator` (app-control links, checked by kind:
`youtube_channel_url` @aitechapp `?sub_confirmation=1`, course `youtube_playlist_id` **PLf1QWi3vk_Qg** (13-character id,
"Sketchware AI Full Course (2027)", empty on 29 Nov), `youtube_channel_rss_url` channel UCJ3CJgGZfWunvRcegqX0Xtg,
`whatsapp_channel_url` 0029Va9o1HZCsU9NCUeaWl0E (the owner's official channel; his Anu Fonts videos link to the same
channel), `website_url` aitechapp.in, `analytics_url`, `tutorials` per topic); `Tutorials` (feed every 6 h: course first,
while it is empty the channel feed's titles naming Sketchware only; Home cards: beginner on a fresh install
(`beginner_guide_shown`), update video once per video (`last_seen_update_video_url` / `_version`), demo, new course video,
users question; `first_build_guide_shown`, `next_step_shown` (+ Subscribe), `reminded_<topic>`; "▶ Watch Tutorial" pills
only with a link (a topic's video, else the course once it lists a video: never an empty playlist); `UsersCounter` (opt-in,
random UUID in no-backup, `{"id","kind","v"}`, GET `{"total_users","active_today"}`; backends `tools/analytics/index.php` +
`worker.js`, password dashboards). Settings: proof banner, account, Official creator & support (YouTube, WhatsApp, site,
course, Share), App Users, …, "Sketchware Pro community (legacy)" last. Play Store course banner. `aitechapp.in/import?url=…
|repo=…` (autoVerify; `config/assetlinks.json` for the owner's site, both certificates) and `.swb` links on github.com /
raw.githubusercontent.com: GitHub links only. Update links may also be `*.r2.dev` / aitechapp.in (SHA-256 still decides).
app-control: min 214 **not forced** until the owner has seen v2.1.7 install over v2.1.6 on his phone (then
`force_update: true`). `.github/workflows/auto-release.yml` (tag `v*` or Run workflow): pulls the one APK from `binaries`
by `git lfs pull --include` (never the whole LFS history), makes the Release with `Sketchware_AI_<tag>.apk` +
`Sketchware_AI_latest.apk` + SHA256SUMS. In-repo skill `.claude/skills/sketchware-ai-engine/SKILL.md`. Renders
`setup_v217.sh` + `V217Test` / `V217LargeFontTest`. GITHUBTEST 182/182, JAVAEDIT 101/101, CACHETEST 31/31, DOCTORTEST 21/21, JSONCALL 15/15, GITHUBCALL 23/23, GITHUBCLIENT
112/112, V210CLIENT 27/27, V211CLIENT 17/17; three review passes. APK v2.1.7-f0f2aa6, versionCode 214 (next 215), sha256
`92b04eca...13852a6`, 130,443,429 bytes; signer API 26-27 test key, 28+ private key.
v2.1.8 (owner's 29 Nov "v2.1.8 / versionCode 215" directive, 4 variants, variant 1 "100% GitHub-native" governs: no
Firebase / Cloudflare / server; record `engineering/v2.1.8-verification.md`): **8-hour sign-out fixed**: the owner's OAuth
app issues expiring user tokens (8 h + a ~6-month refresh token); `DeviceFlow.Poll` keeps `refreshToken` / `expiresIn` /
`refreshExpiresIn` (`waitForGrant`), `DeviceFlow.refresh(clientId, refresh)` (grant_type=refresh_token, **no client
secret**: device-flow tokens), `TokenStore` seals the refresh token like the token (`saveSession`, `refreshToken()`,
`expiresAt()`, compare-and-set `renew(expectedSealedKey, …)`, `dropRefresh`, `clear()` removes all), `TokenRefresher`
(static LOCK; `renewIfDue` an hour ahead: Home resume (`renewIfDueAsync`), `CloudSync.session()`, the 6-h re-check;
`renewAfterRefusal` after a 401; GitHub's own refresh-token errors = REFUSED + `dropRefresh`, 5xx / no answer =
TRY_LATER 2 min; never on the main thread; harness seams `TokenStore.keysForTests`, `TokenRefresher.anyThreadForTests` /
`networkForTests`); `GitHubSession.markRefused` returns boolean and renews first (only a failed renewal marks "refused");
`CloudSync` code `renewed` = the job runs again once (same account only, `renewedSince`); `noteRenewed` keeps
`token_print` true; a token without expiry behaves as before. `WelcomeSignIn` (once per install, `welcome_signin_shown`,
after the start-up gate from `AppControl.passGate` / Home resume, only while `SignInGate.signInWorks`, never over another
window); gate words "100% Free — Unlock Advanced Features" / "Sign In (100% Free)", "advanced feature" (never "pro").
`UsersCounter` = GitHub's download count of `install.bin` on the `app-stats` pre-release (one GET per device, done-flag
`install_ping_done_<16 hex of SHA-256(ANDROID_ID + salt)>` in `sketchware_ai_users` (Android backup keeps it), retry
30 min, Settings switch on by default; Home question gone); `stats_url` → `{total_users, latest_apk_downloads}`;
`Creator` keys `install_ping_url` (this repository's release assets only, "" = off), `stats_url` (its raw files /
Pages), `share_url` (aitechapp.in only), `share_text` (`{url}`); Share never a raw GitHub link; `tools/analytics` removed.
`.github/workflows/update-stats.yml` (hourly + release + manual: app-stats release, `stats.json` + `tools/stats/index.html`
on `gh-pages` (commit only when a count changes), "Total App Users" between `<!-- app-users -->` marks in the newest
release's notes; README shields badges read stats.json); `auto-release.yml` also on a push to main changing
`config/app-control.json` (its `latest_version_name`, skipped when that release exists; then `gh workflow run
update-stats.yml`). Settings headings wrap (2 lines), the Update pill on its own row, App Users badge = users only.
Design skill in `.claude/skills/design-skill/` (the zip copy: it has `watch-hours-roadmap.md`). Monetization roadmap and
the 3-minute teaser were delivered as files, not committed. History check (owner's question): one Client ID ever
(`Ov23liRZYoX7Y9YTJmfJ`, 57a5f90), an OAuth App (`gho_`, no expiry unless opted in); the refresh request can't be tried
from a session (the proxy answers github.com/login/* itself). Three review passes (MEDIUMs: early renewal ending a used
token, a Cancel losing a rotated pair, zero users from an API error, any failed renewal marking the sign-in, renewal on
three paths only, a waiting job never resumed, unknown refresh errors waiting for ever; all fixed). GITHUBTEST 192/192,
GITHUBCLIENT 113/113, V210CLIENT 27/27, V211CLIENT 17/17, JAVAEDIT 101/101, JAVAEDIT-OPEN 17/17, CACHETEST 31/31, DOCTORTEST
21/21, JSONCALL 15/15, GITHUBCALL 23/23, JSONDEMO 9/9; renders `setup_v218.sh` + `V218Test` / `V218LargeFontTest`
(a render stand-in `TokenRefresher` and `Profile.tokenKind`). app-control: min 215, **forced since 30 Nov** (owner's word, no
new APK); download short link `https://is.gd/SketchwareAI`, fallback `https://tinyurl.com/sketchware-ai-download`, both →
`releases/latest/download/Sketchware_AI_latest.apk` (follows every release; `tinyurl.com/sketchware-ai-apk` is a broken
alias, never use it); `share_text` puts the short link first and `{url}` as "Website:": v2.1.8's `share_url` accepts
aitechapp.in only, so its Share always names the site once (v2.1.9: allow the short-link hosts); update-stats cron :17 and
:47 (GitHub's schedule is best effort: one run in its first nine hours); GITHUBTEST 193/193 on the v2.1.8 APK. APK v2.1.8-e7117dd,
versionCode 215 (next 216), sha256 `4888d5c4...e12fd856`, 130,410,661 bytes; signer API 26-27 test key, 28+ private key.
Local branch
`main` = GitHub main; `fork-linear` is the pre-merge
linear branch. Built files: branch `binaries` (up to v1.8.8 per release `v<version>/` with the APK and patches zip as two
7z parts each; since v1.8.9 one full APK `apk/Sketchware_AI_v<version>.apk` and `v<version>/SketchwareAI-v<version>-patches.zip`
with Git LFS (section 7); sums in its README and `releases/v<version>/SHA256SUMS`). A zip can't hold its own sha256: give
it in the reply, the `binaries` README and here, never in the source tree. Leftover branch `upload-tmp` (points into
main's history) could not be deleted from here: the owner can delete it on GitHub.

## 0. Prove the fix on the path the owner uses, and say exactly what ran

Several "fixed" items came back from the device still broken because the code was right but
the real path was never exercised. He calls that fake. Before saying something works:

- Reproduce the exact user path, and separate "new project" from "existing or imported
  project" in every answer.
- When a device log is cut off, ask for the full text (Compile log, then Copy) instead of
  guessing. A failed build's log ends with the Auto-fix report, "Where the errors come
  from" and the Build map: ask for those lines.
- Run engine code on the **Android runtime harness** (section 9), with the classes inside
  the built APK, not only on the desktop JVM. It runs the whole Run build, Export AAB and (since v1.8.5) Export to
  Android Studio on fixture projects written by the IDE's own classes. Build an exported project with Gradle
  (`gradle-export-check.sh`, section 9) and dexdump its APK: v1.8.5's first export compiled but lacked library R classes.
- Activities (logic editor, compile log, source viewer, design editor, Project Configuration), the arm64 aapt2 on a
  phone, and installing/starting an app cannot be run here. Layouts, themes and text rendering can be checked with
  layoutlib (`tools/layoutlib-renders`, section 9b): render every generated-widget change in the state users see it
  (empty field with hint, wrap_content width, checked state, background set from code). Say plainly which of these a
  change touches and that it was not run.
- The owner's phone projects #644, #623, #606 are never in the workspace. When he asks to
  "run the harness on #644/#623/#606", run the fixtures that reproduce their failure kinds
  (unreachable code / damaged PNG / missing library) plus the full-build fixtures, say so in
  one line, and list the three projects under "device checks".
- For code that can't be run, have a separate agent review the diff for crashes and
  behaviour changes **before the final build and suite**. If it can't run or stops early (rate limit, session limit),
  retry it; never treat a missing report as a pass, and a self-review is only a stopgap. Findings so far: v1.8.0 a
  stale-log mis-mapping, a source file hidden by `.gitignore`, an export leak; v1.8.4 a theme-switch inflate crash and a
  line-shifting regex (cost a rebuild and a second suite); v1.8.5 the Material inflater tinting every Button background,
  DayNight hiding user colours, the design editor's shared project cache filled from the backup, MaterialSwitch breaking
  `Switch`-typed code; v1.8.6 settings read once per DesignActivity session (Material 3 switched on mid-session made
  aapt2 fail on `AppTheme.TextField`); v1.8.7 "Legacy Dx" offered on Android 8+ where the build forces D8, version names
  without a dot crashing the old version dialog; v1.8.8 a multi-line field stored with a line break (eC's project file is
  line-based: everything after it lost on reload), lines outside members silently dropped, the Code tab reading project
  data on the UI thread during the editor's load, D8-only installs on Android 7.1-, `*:*` exclusions ignored; v1.8.9
  automatic imports made names ambiguous against on-demand imports the check didn't index (built-in libraries, import
  blocks), the Java editor refused saves when an automatic import went away, Convert to Material 3 wrote the unsaved working
  copy's library state into the saved data (and ran on the UI thread), statements in block comments / under braceless
  if-else-loops mapped to blocks, a block hung under the Finish Activity cap block, the generator unpacking android.jar
  while a build reads it.
  A subagent's report arrives through its tool result; if it is lost from context, it is in
  `/root/.claude/projects/<cwd>/<session>/subagents/agent-*.jsonl` (the input of its last tool call).
- "Tested on Android 12" means only: engine classes ran on the API 31 ART runtime without
  the Android framework. Never turn that into a claim about other Android versions, about
  generated APKs, or about a phone. Keep `engineering/compatibility-matrix.md` current.
  The owner's primary device baseline is Android 15 (API 35); fixtures on his phone are
  projects #644, #623, #606.
- Project #639 (Vehicle_Parking, Bluetooth permission MoreBlock with unreachable code) is a
  regression fixture only. Nothing in the engine may special-case a project id, block name
  or class. The real project file was never supplied; the fixture is a reconstruction.

## 1. UI scope

Layouts, navigation, logic canvas and screen structure stay 6.4.0-rc05; 7.0.0-beta-01 is a
source of engine ideas and readable code only. The logic editor (2-column block drawer, block
shapes, canvas) and the view editor are upstream's own precompiled classes; they are used, not
rebuilt (the palette `Icon*` and canvas `Item*` classes in `dev/aldi/sayuti/editor/view/` are source; since v1.8.5 also
`com.besome.sketch.editor.view.item.ItemButton/ItemEditText/ItemSwitch/ItemCheckBox`, removed from the jar with the same
public fields; v1.8.6 also `ItemLinearLayout`, whose screen root shows the M3 window background in DesignActivity panes and
is refreshed by `DesignTheme.load`). On top sits the approved visual layer, "Obsidian liquid glass": `res/values/colors_ob.xml`,
`styles_ob.xml` (`Ob.Text.*`), drawables `ob_*` (with `drawable-v24` glass versions),
`com.sketchware.ai.ui` (`GlassDrawable`, `GlassScreens.SCREENS` lists the legacy screens that get the glass window,
`ObAlertBuilder`, `ObsidianDialogs`, `ObsidianInputs`, `ObsidianPropertyPanel`, `ThemeMode`). Reuse those resources for
anything new: pill `ob_pill16_state`, accent pill `ob_amber_pill`, card `ob_accent_box`, CTA `ob_cta_state`, press
animator `sw_press`, toggle rows `ob_toggle_row`.

**Design reference (since v2.0.0): `design/README.md`** with the owner's Liquid Glass PDF and token sheet in
`design/liquid-glass/` (13 Nov 2026: "save to GitHub to follow design"). Read it before any visual change; it maps
each token to its resource and records the deviations (CTA deepened in v1.9.7.1; GitHub cards without the orange outer
glow, `ob_cta_pill_soft*`, in v2.0.0).

Tokens (verified in `colors_ob.xml`; re-checked in the v1.8.4 APK's resource table; v1.8.5's resources.arsc is identical):
`ob_bg #0B0B0D`, `ob_orange #F4511E`, `ob_amber #FF7A29`, `ob_accent #FFB877`, `ob_accent_2 #FF9A4D`,
`ob_text #F5F5F7`, `ob_text_2 #A1A1AA`, `ob_error #FF8A65`, `ob_divider #24FFFFFF`; glass corner
radius 22dp (`GlassDrawable`: `22 * density`); call-to-action button gradient `#D34115 -> #C64F14` since v1.9.7.1
(`ob_cta*`, `ob_safe_cta*`, and the selected segment pill `ob_seg_pill_on`; `#E8501C -> #F97316` before), label pure
white; tiles (`ob_tile_orange`), FAB and toolbar keep `#F4511E` based gradients.

- Colours in the user's *project* are semantic and never recoloured.
- The design canvas and block editor are excluded from dark rendering so previews stay true.
- Adding a control: prefer an existing dialog or screen (Project Configuration = `ob_project_config.xml` rows bound in
  `ProjectSettingsDialog`). A new screen needs the owner's ask.
- No button may exist that does nothing or says "coming soon".
- Dialog and button labels must always be fully visible; sheets and dialogs are fully opaque. A dialog root with
  `clipChildren=false` lets its ScrollView content draw over the buttons (v1.8.6 Build Settings bug).
- Canvas items: never reset a background in `onAttachedToWindow` (ViewPane sets image backgrounds before attaching);
  only undo a tint you set yourself. Never call the caching `jC.b/c/d(sc_id)` getters outside the editor's own load
  (they prefer the backup and the editor then reuses that copy): read with own `new iC/hC(sc_id)` + `g()?h():i()`.
  Exception by design: screens started from DesignActivity after its load (`isProjectReady()`; Java editor, Code tab)
  use `jC.a/b/c` to work on the editor's live copy, and write the working copy with `jC.a(sc_id).k()`. Fragments in the
  design editor's pager are created at once (offscreen limit 3): never touch jC from their onResume before the load.

## 2. Source facts that decide how changes must be made

- **Most of the core is precompiled** in `app/libs/*.jar` (`a.a.a.Fx` block-to-code, `eC`
  project data, `hC`, `lC`, `oB`, `kC` resources incl. fonts, `Rs` block view, `BlockPane`, `ViewEditor`, `ViewPane`).
  Read them with `javap -c -p` (run `unset JAVA_TOOL_OPTIONS` first) or the readable 7.0.0
  source. Change behaviour from source classes that call into them (e.g. post-process generated text in
  `Jx.formattedCode`, which feeds both the normal and the source-map generation), or by subclassing.
  `eC.d` = all blocks (javaName -> event -> BlockBean list: `opCode`, `parameters`), `eC.c` = views per xml,
  `eC.e/f/g` = variables, lists, more blocks (`e`: Pair(type, value), 6 = custom declaration, 9 = custom import;
  `g`: Pair(name, spec)); `eC.i` = events. eC's file format is line based (`@<java>_var` section, one `type:value` per
  line; a line starting with `@` starts a section; one bad line drops the rest of the section): a stored value must
  never contain a line break. To replace a jar class with source, write it faithful to the bytecode
  and `zip -d` the class from the jar (keep the old jar in the scratchpad).
- **Keep `namespace "com.sketchware.remod"`**; only `applicationId` is `com.sketchware.ai`.
  New code goes in `com.sketchware.ai.*` (storage, migration, project, editor, diagnostic,
  doctor, ui, sourcemap, buildmap, library).
- **Source packages named `build`** (`mod/hey/studios/build`, `mod/jbk/build` and the flavours' copies: BuildSettings,
  BuildSettingsDialog(+Bridge), DexCompiler, ResourceCompiler, BuiltInLibraries, AppBundleCompiler): until v1.8.5
  upstream's unanchored `build/` rule hid them and they shipped as `overlay/` files; since v1.8.6 `.gitignore` anchors the
  Gradle build folders and they are tracked like everything else. Still never create a new package folder named `build`.
- **Resource IDs are load-bearing.** The jars hard-code about 7,900 IDs, pinned by
  `public-stable-ids.txt` (repo root, keyed `com.sketchware.ai:`, " = " separated). Gradle doesn't track the file:
  run `clean` after touching it. After every build expect 0 mismatches against the APK (98 entries never appear).
  AGP 8 needs `android.nonTransitiveRClass=false` and `android.nonFinalResIds=false` for the precompiled jars.
- **Storage is the original layout, `/.sketchware/`**: project data in
  `/.sketchware/data/<sc_id>/{logic,view,file,library,resource,project_config,build_config,local_library}`
  (logic/view/file are AES/CBC/PKCS5, key = iv = `sketchwaresecure`), native libs in `data/<sc_id>/files/native_libs/<abi>`,
  the open project's working copy in `/.sketchware/bak/<sc_id>/`, generated project in `/.sketchware/mysc/<sc_id>/`
  (deleted at the start of every Run build and every export), local libraries in `/.sketchware/libs/local_libs/<name>/`
  (`jni/<abi>/*.so` packaged too), fonts in `/.sketchware/resources/fonts/<sc_id>/<name>.ttf` (every font is stored
  with `.ttf`, OTF included: Android reads both by content; copied lower-case to `assets/fonts/`).
  `MyProjectSettingActivity` empties the data folder when a project is created: new-project defaults are written after
  that call (`ModernProjectDefaults.applyToNewProject`, the only call site).
- Block ids are the logic editor's view tags: kept across load/save, unique per event. A
  block is identified by activity + `<targetId>_<eventName>` + id. The logic editor opens
  with extras `sc_id`, `id`, `event`, `project_file`, `event_text` (plus `focus_block_id`,
  `focus_block_op`, `focus_line` for Open block).
- Two flavors: `minApi26` (shipped) and `minApi21`. Shared code guards API 26+ calls.
- `FileUtil.writeFile` is atomic. Keep new writers atomic (temp file, rename); per-run temp names when two builds
  (Run and Export) can run at once; clean temp output in `finally`.
- Generated-app helper classes (SketchwareUtil, FileUtil, SketchFonts, SketchTextField, SketchButton ...) are compiled
  by ECJ for projects with min SDK as low as 19 and Java 1.7/8/11: no lambdas, no try-with-resources, no APIs above the
  project's min without a `Build.VERSION` guard, ASCII source.

## 3. Build engine (what exists; details in engineering/architecture-state.md)

- `a.a.a.Dp.compileJavaCode()` order: origin session, pre-compile dead-code pass, library
  integrity (unusable libraries left out of the build's list, kept in the project), ECJ
  (Java 11, fallback 1.8), library rounds, `AutoHealLoop`, report. On failure the generated
  files are restored. Repairs never change a file's line count.
- Repairs are build-copy-only, **except** repairs inside add-source-directly blocks: after a
  build that compiled with them, `sourcemap.BlockWriteBack` stores them in the block(s) once
  regeneration proves the block's lines equal the repaired lines; a repair spanning several
  blocks is stored in all or none. History in `data/<sc_id>/autofix_history.json`. Ordinary
  blocks are never modified.
- `com.sketchware.ai.project`: `AutoHeal` (ECJ log parser, located edits, rollback),
  `JavaTokens` (dead code after JLS 14.22), `AutoHealLoop`, `ClassIndex` (imports from the
  classpath), `LibraryAutoResolve` / `LibraryHeal` (enable an installed local library,
  download known Maven coordinates, link sub-dependencies, D8), `LibraryIntegrity`
  (restore classes.jar: archive in folder -> project's own .swb backup -> exact coordinate from
  `source.json` or curated tables; never search a repository by name), `PngSanitizer`,
  `ResourceResolver` / `ProjectImages` / `SvgVector` (missing images at AAPT2 link),
  `ProjectBackups`, `ReleaseSigner` (APK export v1+v2+v3), `BuildWarnings`, since v1.8.4 `ClassFileSanitizer`
  (removes nameless MethodParameters entries; run on built-in jars when packaged and on a library jar before D8 in
  LibraryHeal.dex / LibraryDownloader), `FontCode` (font blocks -> `SketchFonts.apply`, helper source), `NativeAlignment`
  (16 KB warning for 64-bit `.so`), since v1.8.5 `CoreLibDesugaring` (L8 library DEX, cache, `reset()`),
  `BundleSigner` (AAB JAR signature, apksig, SHA-256), `M3Widgets`, `GradleExport`, and since v1.8.6 `M3Palette`.
- **Desugaring (v1.8.5)**: `DexCompiler` runs D8 8.11.18 with the desugar_jdk_libs_nio 2.1.5 configuration
  (`assets/libs/desugar.zip` -> `cacheDir/libs/desugar`, checked by exact sizes) and a keep-rule consumer; if the code
  uses any `j$` class, L8 builds `bin/dex/desugar_jdk_libs.dex` for the min SDK, cached per min SDK + keep rules +
  android.jar size (run name key + thread + nanoTime, temp output deleted in `finally`). If D8-with-config or L8 fails
  (also OOM), the project is dexed again without it, a warning says so, and the extracted zip copy is deleted so the next
  build re-extracts. Library jars are D8 *library* input (API conversions keep library calls working). R8 8.x has no
  public `CompilationFailedException(String, Throwable)`: use `initCause`.
- DEX: debug builds with min SDK >= 21 add library DEX files unmerged; min SDK < 21 or a non-debug build (export)
  merges them with the bundled dx `DexMerger` (`Dp.getDexFilesReady`). Min SDK < 21 merges the project's own DEX right
  after MultiDex (its Application must be in classes.dex for Android 4.x). The project's own D8 output can be several
  files (the libraries' R classes pass 64K fields); `DexOrder.codeFirst` merges the files holding code right after
  MultiDex. `DexMerger.WriterSizes` reserves 3x the debug info *written per code item* (D8 shares identical
  debug_info_items, the merger writes one per use).
- `com.sketchware.ai.sourcemap`: a second, throw-away generation with marker comment blocks
  around every statement block gives each block's line range (`mysc/<sc_id>/sourcemap.json`). The map is kept only
  when the marked text minus markers equals the normal generation and the file on disk has its hash; a log is resolved
  only with the map it names. Otherwise the answer is "generated source only": **never show a block that isn't
  proven.** Anything rewriting generated code must keep every line where it is.
- `com.sketchware.ai.buildmap.BuildMap`: per-task status and time, in the failed log and in
  `mysc/<sc_id>/buildmap.json`.
- `com.sketchware.ai.doctor`: `BuildDoctor` (diagnosis by failed step, changes labelled
  permanent/temporary, Build again only when the project fingerprint changed), `BuildHistory`.
  Not yet: strategy ids, skipping repeated failed fingerprints, repair memory on disk.
- The owner's phase order is fixed: source map, build map, Build Doctor (strategy ids, skip
  repeated failed fingerprints), error dashboard, verified repair memory, dependency and
  library intelligence, then developer-tools controller, Project Brain, Git/GitHub,
  extensions, Android Studio import. Later phases are not started by bypassing
  earlier ones, and one release does not attempt everything (README "Advanced Roadmap (v1.9 - v2.0)" lists unbuilt
  items; nothing unbuilt goes under "Shipped").
- Standing rules: offline first, no cloud model in the build; network for Maven artifacts from Google Maven, Maven
  Central and JitPack, and (owner's 12 Nov directive) GitHub sign-in / cloud backup when the user uses them plus one read
  of `config/app-control.json` at start (v2.0.0: again every 6 h while the app is used, and the token re-checked with
  GET /user, both in the background); never download or run scripts, Gradle hooks or unsigned plugins; never put
  tokens or secrets in the APK or project; never add permissions silently. A tamper/licence "security kit", a remote
  switch that stops the IDE and a build expiry are out of scope (asked again 12 Nov; reasons in v1.9.8-verification.md).
- Signing: APK export = `ReleaseSigner` / `ApkSigner` (the owner: keep it untouched; unchanged); AAB export =
  `BundleSigner` since v1.8.5 (the owner's go; JAR signature only, SHA-256, `jarsigner` on JDK 17: "jar verified.").
  Upstream's kellinwood ZipSigner (SHA-1, "treated as unsigned") is no longer used for AABs.

## 3c. Java editor, Library Resolver, Code tab (v1.8.8; details in architecture-state.md)

- `com.sketchware.ai.editor`: `EditMarkers` + `EditMap` (a throw-away generation with `/*@SWED` markers around every
  event and block, through `SourceMapMarkers.wrap` and `Hx`'s empty-event hook; used only when marked minus markers =
  the normal generation; an empty event is matched with or without its blank line), `JavaMembers` (members, imports,
  stray lines, `hasComment` outside literals), `LineDiff` (Myers, O(D²) trace, `slide` for pure runs next to equal
  lines), `JavaToBlocks` (changed runs inside an event → one add-source block per run in the same stack; fields → type
  6 one line; imports → type 9; `public void _name(final T _p)` → MoreBlock; generated parts refused with their line;
  proof by regenerating and comparing, `Snapshot` restored on any Throwable), `JavaEditSession`, `JavaEditorActivity`
  (request 241), `CodeTabFragment`.
- `com.sketchware.ai.library`: `MavenResolver` (Google Maven, Maven Central, JitPack; POM rules like Gradle; built-ins
  from `BuiltInCoordinates` never downloaded; major-version mismatch with a built-in → note in the plan), `MavenSearch`
  (search.maven.org), `LibraryInstaller` (`<artifact>_V_<version>`, staged + renamed, D8 on 8+ / Dx below), `LibraryNeeds`
  (`needs.json`; `Dp` adds the built-in libraries local libraries need, `GradleExport` their coordinates),
  `LibraryResolverActivity` (Required / All / Updates / Cache, + Add).
- Export to Android Studio (`GradleExport.writeLocalLibraries`, v1.8.8): enabled local libraries with a recorded
  coordinate (needs.json, else source.json) become `implementation` lines; others go to `app/libs` as
  `local-<name>.jar` / `.aar` (with R.txt from `textSymbols`); JitPack is added to settings.gradle only when needed.
  Upstream never exported local libraries. A local library's `packageName` (list entry, from its `config` file) is its R
  package: the generated code imports `<pkg>.*` and the on-phone build makes an empty R class there, so a wrong package
  compiles on the phone and fails in Gradle. The installer writes it only from an .aar manifest; the export empties an
  import of a package with no class and no res.
- v1.8.9: `StatementBlocks` maps one statement line (depth 0, not in a block comment, the previous code line ending in
  `;` `{` `}`) to the block whose `Fx` output is exactly that line (setText, setHint, setVisible, setEnable, setClickable,
  setChecked, requestFocus, doToast, setTitle, setVarString/Int/Boolean, increaseInt/decreaseInt, intentSetScreen,
  intentPutExtra, startActivity; finishActivity only as the last line); parameter types from `lq.a(op)`, views by class
  info, intents = components of type 1, variables by eC type; String params unescaped, String variables as `getVar` blocks.
  `setHint` on a Material 3 outlined field can't be saved (routeHints rewrites it; refused, nothing changed).
- v1.8.9 `LibraryImports` (from `Jx.formattedCode`, so normal, marked and source-map generations agree): `import pkg.*;`
  after the last import for local-library packages whose public classes the code uses by simple name (comments, strings,
  text blocks ignored), never when a used name is also reachable on demand (android.jar incl. nested `View.*`, built-in
  library jars under `EXTRACTED_BUILT_IN_LIBRARIES_PATH`, java.lang, androidx.annotation, other library packages), and
  nothing at all when an on-demand package can't be indexed or android.jar isn't unpacked. The generator never unpacks
  android.jar (a build may be reading it): on a fresh install the first build's auto-fix adds single imports (warnings).
  `JavaToBlocks.useLibraryPackages`: such lines are generated, not custom imports. `LibraryInfo`: pom.xml (kept in the
  folder by `LibraryInstaller.keepPom`, else the cache), manifest permissions, every package (a.b.* doesn't cover a.b.c).
  `MavenSearch.solrQuery`/`normalize`: search.maven.org answers HTTP 400 to a raw colon; `g:a[:v]` and Gradle lines become
  `g:"g" AND a:"a"`; no hit or a failure → `maven-metadata.xml` from Google Maven and JitPack (JitPack paths are
  case-sensitive: keep the typed case). `Ox`: MaterialCardView (`Widget.Material3.CardView.Elevated` unless the inject has a
  style; theme surface colour, the canvas preview still white) and MaterialToolbar (no icon tint) only when `material3`.
  `ModernProjectDefaults.convertToModern`: data (`i()`→`l()`) and working copy (`g()`→`h()`→`k()`) separately, off the
  UI thread; the dialog fields set target 37 / min 21 / Material 3.
- Android's regex is ICU: an unescaped `}` is a syntax error on ART and fine on the JVM. Run every new regex on the ART
  harness with the APK's classes, not only in a JVM test.
- v1.8.8 needed three full suite runs (a URL field refused as a comment; then the export gap). Before starting the full
  suite on a release with a new feature, run that feature's own fixture end to end first, including Export AAB and
  Export to Android Studio with a Gradle build of the export: those are the paths a new feature is most likely to miss.

## 4. Apps built with Sketchware AI

Android 17 is **API 37**; Android 16 is API 36. Verify Play deadlines with a web search
before stating them. Defaults live in `ModernProjectDefaults`: new projects target 37, min
21, D8, Java 11, Material 3 AppTheme (`material3_theme`), dark theme on (`m3_dark_theme`), dynamic colour off
(`m3_dynamic_color`); old projects keep their stored values and are never raised silently (no key = MaterialComponents
Bridge theme). The bundled `android.jar` is **API 37** since v1.9.0 (platform android-37.0 rev 2; `FingerprintManager`
and `Context.FINGERPRINT_SERVICE` copied back from android-34 by `tools/builtin-libs/android_jar.py`, every other entry
the platform's; API 34 in v1.8.4-v1.8.13). Java 17 is not possible with ECJ 3.26 (`engineering/java17-path.md`).
Whether a generated APK runs on some Android version depends on that project's min/target, its APIs and libraries;
a compile here proves none of it.

Material 3 theme (v1.8.6): `Theme.Material3.DayNight.NoActionBar` when `m3_dark_theme` is true (written for new
projects; absent = `Theme.Material3.Light.NoActionBar`, so v1.8.4/v1.8.5 projects stay light), project colours exact in
colorPrimary/colorPrimaryVariant/colorSecondary(=accent)/statusBar in both modes; every other M3 role from `M3Palette`
(Material Color Utilities `SchemeContent` of the primary colour, jar `app/libs/material-color-utilities-1.13.0.jar`
from material-1.13.0.aar, Apache-2.0; `values/m3_colors.xml` + `values-night/m3_colors.xml`, resources `sketch_m3_*`
because Material owns `m3_*`); on-primary/on-secondary white when contrast >= 3, else tone 10.
`viewInflaterClass` **AppCompatViewInflater** (never MaterialComponentsViewInflater: it makes every `<Button>` a
MaterialButton, which tints any own background, property colour, image or `setBackground` from code, with the primary
colour). PopupOverlay `ThemeOverlay.Material3` (DayNight) / `.Light`. FAB in the accent colour, icon on-secondary.
`m3_dynamic_color` (off by default): `DynamicColors.applyToActivityIfAvailable(this)` before `super.onCreate` in each
generated activity. User-picked colours, icons and setTextColor results stay as set at night (known limit; the Library
Manager's Dark theme row says so). The owner chose DayNight by default and dynamic colour as an opt-in switch; both
switches are Library Manager rows shown only while Material 3 is on (New Project screen: rows too, dynamic colour off).
24 Oct 2026 he confirmed a "purple toolbar" report was dynamic colour matching the wallpaper and that dynamic colour must
stay off by default so project colours are exact. 2 Nov 2026 he confirmed it again (off by default), chose a *safe* int → Number converter
(only when every use behaves the same as a double) and the web blocks as the next feature (`engineering/v1.9.3-ecosystem-audit.md` section 6). An empty wrap_content VideoView fills the rest of the screen in black
(a SurfaceView): explain it, don't "fix" the theme.
Material 3 widgets (since v1.8.5, `M3Widgets`, decided once per generation): the generator writes Material classes as
tags: plain filled Button -> `<package>.SketchButton` (MaterialButton that drops its tint once a different background
is set from code), CheckBox/RadioButton -> MaterialCheckBox/MaterialRadioButton, Switch -> MaterialSwitch (+ Java field
types), plain EditText -> outlined TextInputLayout around `<package>.SketchTextField` (setHint routed to the label,
CharSequence and int overloads; visibility forwarded to the box; a wrap_content field measures at least its hint; layout
and transform attributes move to the box). `scanCode` reads the project's blocks/add-source/custom variables first and
keeps widgets plain when code uses the `Switch` type or thumb/track, moves a field or touches its layout params or
parent, or sets a button drawable/tint/icon; an injected `visibility` keeps an EditText plain. v1.8.6: a plain Button
whose only own background is an opaque colour is a SketchButton with `app:backgroundTint` (pill kept; default label
white/#1D1B20 by contrast) unless code calls `<id>.getBackground(`; outlined fields use the generated `AppTheme.TextField`
(8dp corners, the owner's ask; the M3 spec default is 4dp); SketchTextField measures the hint like the collapsed label
(bodySmall 12sp, letter spacing 0.4sp, box typeface + `fontWeightAdjustment`, +2dp). `yq` re-reads ProjectSettings at
every generation (DesignActivity keeps one yq; Library Manager switches write settings mid-session). Default text colours
become theme attributes (`colorOnSurface`, `colorOnSurfaceVariant` for hints, `colorOnPrimary` on a filled button). Not
applied when the user replaced styles.xml or an activity's Java file, nor in replaced layouts. Palette in M3 projects
(`editor.DesignTheme`): TextInputLayout `?attr/textInputOutlinedStyle`, MaterialButton no style. Never inject an explicit
`Widget.Material3.*` style: under a MaterialComponents theme (project switched back off) it throws InflateException
(ThemeSwitchTest in layoutlib). `FontCode` rewrites only whole-name receivers on one line
(`tools/jvm-tests/FontCodeRewriteTest`); any rewrite of generated code must keep every line where it is.
Material 3 Expressive: Material 1.13 has some Expressive components (MaterialButtonGroup, MaterialSplitButton,
LoadingIndicator, Docked/FloatingToolbarLayout) but no Expressive theme; the palette doesn't offer them yet (roadmap).

## 5. Toolchain facts (check live versions before quoting them)

In the app: D8/R8/L8 **8.13.25** (the newest 8.x; 9.x has no `setDesugaredLibraryKeepRuleConsumer`) + desugar_jdk_libs(_nio) 2.1.5 for projects, ECJ 3.26 (minApi26), embedded kotlinc
1.7.10 (reads Kotlin metadata up to 1.8; the IDE pins kotlin-stdlib 1.7.10 with `kotlin.stdlib.default.dependency=false`),
bundletool **1.18.3**, aapt2 **2.20** (android-16.0.0_r4, static, all four ABIs, 16 KB LOAD alignment; same resource tables
as 2.19; build-tools 37.0.0 ships aapt2 2.20 too). The IDE's own build (v1.9.0): **Gradle 9.8.2, AGP 9.5.0, KGP 2.4.21,
compileSdk 37**, target 35 (since v1.9.0: `android:windowOptOutEdgeToEdgeEnforcement` in AppTheme and the Bridge theme,
`android:enableOnBackInvokedCallback="false"`; target 36+ = forced edge-to-edge and no `onBackPressed` on Android 16+:
its own migration, engineering/v1.9.0-audit.md),
IDE minSdk 26, JDK 17, coreLibraryDesugaring in the IDE. AGP 9's built-in Kotlin compiles the IDE's Kotlin files (no
kotlin-android plugin); Kotlin 2.4 compiles language/API version 2.0 at the oldest, the IDE still ships kotlin-stdlib 1.7.x
for the embedded kotlinc: `tools/linkcheck/kotlin_stdlib.py <apk>` must end with `TOTAL unresolved kotlin references: 0`.
`android.nonFinalResIds=false` is deprecated (removed in AGP 10). Gradle 9.6+ can't run any AGP 8.x. Export to Android
Studio writes the same stack (compileSdk 37); AGP 9.5 needs Android Studio Rabbit 2 (2026.2.2)+.
The bundled ProGuard 7.2.2 and the `ClassFileSanitizer` path stay (D8/R8 3.3.75 crashed with an NPE "String.length()" on
class files with nameless `MethodParameters` entries: javac 21 output, AndroidX since 2024, concurrent-futures >= 1.2,
error_prone >= 2.48). MDC-Android 1.14.0 (Material 3 Expressive, the last View feature release) needs min SDK 23 and
API 35 (androidx.core 1.16): its own migration. Compose (Material 2 or 3) can't be built on the phone (Kotlin 2.x Compose
plugin, compileSdk 37+, min 23).

Gradle here: Maven Central answers 429 often. The repo uses `RepositoriesMode.FAIL_ON_PROJECT_REPOS`, so put the
Google mirror first only in settings and buildscript repositories, with an init script
(`/root/.gradle/init.d/mirror.gradle`): a closure `front(repos, name)` that creates
`repos.maven { name = n; url = 'https://maven-central.storage-download.googleapis.com/maven2/' }`, removes it and
`repos.add(0, it)`; call it for `settings.pluginManagement.repositories`, `settings.dependencyResolutionManagement.repositories`
(in `settingsEvaluated`) and `buildscript.repositories` (in `allprojects`). No JDK 17 / 7z package until
`apt-get update` has run. SDK: cmdline-tools from dl.google.com, then sdkmanager.

## 5a. Built-in libraries (what a project gets without downloading)

`app/src/main/assets/libs/{libs.zip,dexs.zip,android.jar.zip,desugar.zip}` + `mod/jbk/build/BuiltInLibraries.java`. Extracted to `cacheDir/libs` when an asset's **size** differs from
the extracted copy (`Dp.hasFileChanged`), so a new archive must differ in size. Rules for an
update (`tools/builtin-libs`: coords.py -> solve.py -> package.py (sanitizes, dexes with the IDE's D8) -> genjava.py
-> check_graph.py; `BuiltInLibraries.orig.java` in the work dir = the previous release's file):
- Newest stable that passes, read from the published artifact: `minCompileSdk` <= 34 (bundled android.jar), library
  minSdk <= 21, Kotlin metadata <= 1.8, class files <= 55, dexable by the bundled D8 after the sanitizer. Material declares
  minCompileSdk 1 but its values-v34 resources need android-34: link the res set before shipping (compare-abis.sh).
- Same major for libraries the generated code is written against: OkHttp 3, Okio 1, Glide 4, Lottie 3.
- Dependency lists only grow: keep every dependency an entry had (project code may use a class that arrived
  transitively, e.g. SwipeRefreshLayout via legacy-support-core-ui); the new closure must be a superset of the old one
  for every component (`check_graph.py`, BAD 0).
- List an R package only when the library's `res/` holds a real resource. Licences are read from each POM (parent POM
  when empty) and recorded in the verification file.
- Held (not updated; newer ones need minSdk 23 and/or newer generated manifest code): Firebase, Play services (Ads
  20.1.0, Maps, Auth 19.0.0), FCM 19.0.0, OneSignal 3.14.0, Audience Network 5.9.0, YouTube player, OTPView, CodeView,
  PatternLockView, WaveSideBar.
- Kept on purpose: swiperefreshlayout 1.2.0-alpha01, slidingpanelayout 1.1.0 (1.2 drags androidx.window), circleimageview,
  listenablefuture. Dropped: error_prone_annotations, jspecify (annotation-only), empty -ktx/-jdk7/-jdk8 jars.
- Export to Android Studio (`GradleExport`) mirrors the built-in set: Maven coordinates where they exist (plus FCM
  messaging/iid, play-services-auth, OneSignal, Audience Network), otherwise `app/libs/<name>.aar` from libs.zip with an
  R.txt (`textSymbols`: aapt2 text-symbol format, values 0, enum/flag ids, styleable children android_ first; identical
  to aapt2's for the four libraries); the manifest copy loses its `package` attribute; compileSdk 37 (v1.9.0; 36 before).
- Known gaps from upstream: BadgeView generates `com.allenliu.badgeview.BadgeView` (no library has it); Ads 20.1.0 has
  two optional `androidx.work.Worker` classes and WorkManager was never bundled. (The rewarded-ad import is generated
  since v1.8.5.)
- After any library change check fixture 907's classes.dex with dexdump.

## 5b. Sign-in and telemetry (reviewed, not built)

See `engineering/auth-telemetry-review.md`. Blockers: the Firebase project's
`google-services.json` for package `com.sketchware.ai`; a private release keystore (the public
test key must never be registered for OAuth); first ship sign-in as optional, make it mandatory only after the phone
confirms it. Facts checked Oct 2026 (re-verify before building): Android developer verification applies to sideloaded
apps on certified devices (first countries from 30 Sep 2026, global in 2027): package name and signing key must be
registered. Analytics, Crashlytics and Performance collect by default: ship them off, enable after consent. App Check
Play Integrity rejects sideloaded installs unless its advanced settings drop PLAY_RECOGNIZED/LICENSED. Account deletion
(in-app and web) is needed once accounts exist. Devices without Google Play services can't use Credential Manager's
Google sign-in: they need another path.

## 6. Building the APK here

1. JDK **17**, SDK at `/opt/android-sdk` (`platforms;android-37.0` and `platforms;android-34` (+30, 26 for the API scan;
   34 is the source of the restored fingerprint classes), `build-tools;36.1.0` (AGP 9.5 installs 36.0.0 itself);
   `ndk;28.2.13676358` only to rebuild aapt2), `local.properties` with `sdk.dir=/opt/android-sdk`.
2. Bump `versionCode` and `versionName` in `app/build.gradle`, **commit, then build** (the
   version name carries the git hash).
3. `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ./gradlew --no-daemon -q clean
   assembleMinApi26Debug compileMinApi21DebugJavaWithJavac`. Output:
   `app/build/outputs/apk/minApi26/debug/app-minApi26-debug.apk`, signed with
   `testkey.keystore` (SHA-1 61:ed:37:...:af:81, same every release, so it installs over the last one; v2 signature).
4. Since v2.1.7 the release APK is that APK re-signed by `tools/release/sign-release.sh <apk> <out>` (v2 = test key, v3 =
   the owner's private key with the rotation lineage; key, password file and lineage from outside the repository).

Cloud sessions (claude.ai/code, repo at `/home/user/SketchwareAI`): the owner's **Default** environment refuses
`dl.google.com`, `maven.google.com` and `jitpack.io` (no SDK, no Google Maven, no ART image). His environments
"Sketchware Ai" (open network) and "apk-build-google-hosts" (those three hosts, saved for this repository) work: a
session on Default can move to the second with `switch_environment`. JDK 17 comes from `apt-get install
openjdk-17-jdk-headless`; `repo.maven.apache.org` answers 429, so the init script must *replace* its URL with the GCS
mirror (a JitPack-only artifact otherwise fails on the 429 instead of falling through). The machine is suspended
between turns: a background job only advances while a turn is running, so wait with a foreground
`timeout 580 bash -c 'until grep -q … ; do sleep 15; done'` (three ART lanes of four or five fixtures: about 25
minutes of such waits on 4 CPUs). Such a session may push only its own `ccr-…` branch: `main` and `binaries` need the
owner's word (v1.9.7.1: he gave it after the build; then fast-forward `main` to the branch and push, and add the APK to
`binaries` with Git LFS as in section 7; the clone is shallow: `git fetch --unshallow origin main` first when the full
history is needed). The LFS push ends with a POST to `lfs.github.com` (verify): "apk-build-google-hosts" allows it
since 12 Nov; on another limited environment the upload finishes and the push still fails with "Forbidden" until that
host is allowed. A review subagent can stop on the 5-hour usage limit: resume it with SendMessage after the reset.
`gradle-export-check.sh` with `LINT=1` also runs `lintDebug` on an exported project (run it for every export change).

Network: Google Maven, Maven Central (GCS mirror), JitPack, `dl.google.com`, `android.googlesource.com`,
services.gradle.org, registry.npmjs.org, pypi work. github.com from the shell: git only for repos attached with
`add_repo`, `gh api` reads (and git pushes of branches) through the proxy; other GitHub sources: ask for zips. The static
aapt2 (`app/src/main/jniLibs/<abi>/libaapt2.so`) is built with `tools/aapt2-static/build.sh` (all four
ABIs; android-16 needs abseil + protobuf's own CMake, an aconfig header stub, static liblog); `compare-abis.sh` checks them
(qemu-user-static for ARM); the NOTICE step writes `assets/licenses/aapt2-NOTICE.txt` (update it whenever the tag or a
library changes). Don't replace them with v7's 4 KB-aligned binaries.

## 7. Release checks and delivery

All of these, on the final APK, before calling it done:

- `aapt2 dump badging` (package, version, min 26, target 35, compileSdk 37), `apksigner verify` (v2 + v3 since v2.1.7:
  API 26-27 the test key, API 28+ the private key 29377c7e…), `tools/linkcheck/kotlin_stdlib.py <apk>` (0 unresolved),
  `zipalign -c -P 16 4`, every ELF in the APK (also inside nested zips) LOAD-aligned 0x4000,
  `tools/linkcheck/run.sh <apk>` ending in `TOTAL risky calls: 0` (then delete its `/tmp/tmp.*` dir by exact path; set
  `PLATFORM_JAR` to `platforms/android-30/android.jar` when android-36 is not installed), `tools/linkcheck/api_level.py`
  on the dexdump against android-26 (compare with the previous release by member signature, not by whole line), pinned
  resource IDs 0 mismatches (`aapt2 dump resources` prints `resource 0x7f.. type/name` under `type <t>`; compare with
  `public-stable-ids.txt`; 98 pinned names never appear). When only DEX files differ from an already checked build
  (compare zip entry CRCs), resources/assets/ELF results carry over; say so.
- The Android-runtime suite of section 9 with the final APK (not with override classes). If a fix changes the APK,
  rebuild and run the whole suite again on the new APK (two lanes in parallel on the 2-CPU sandbox, after one fixture
  has extracted the libraries; start lanes as tracked background jobs, not nohup). A background job is stopped after 2
  hours: run a lane in chunks of about five fixture builds (about 20 min each with two lanes) and start the next chunk
  when one ends. Never `pkill -f`/`pgrep -f` a pattern that appears in your own command line (it kills the calling
  shell): find processes with `ps -eo pid,comm` and kill by PID.
- `git format-patch <base>..HEAD`, `git am` in a worktree at `<base>`, same tree hash.
- **Round trip:** unzip the upstream zip as the worktree, commit it, `git clean -fdX`, `git am`, copy the (now empty)
  overlay; upstream + patches must equal the working `app/src` (`diff -rq --strip-trailing-cr`, 0 lines) and the tree
  hash. `/home/claude/package189.sh` did all of it for v1.8.9 (`R=` the checkout to package; `BASE=216c013`; write such
  scripts with literal paths or `"${VAR:?}/${X:?}"`: `rm -rf $VAR/...` is refused by the shell's safety check; when
  copying a script or README for the next version, replace `v1.8.7` style strings only: a blanket `187→188` once
  rewrote the upstream zip's sha256 inside the README). `git status --short --ignored | grep '^!! app/src'` must stay empty.
- Update `engineering/` (architecture-state, test-fixtures, compatibility-matrix, known-errors, reference-index,
  component-library-inventory, `v<version>-verification.md` with no placeholder left), `README.md` (Shipped vs Advanced
  Roadmap; test claims exactly as run), `CREDITS.md` and `app/src/main/assets/oss.txt` when a component changes,
  `releases/v<version>/` (release notes + SHA256SUMS for the APK; the APK and patches zip go to the `binaries` branch,
  since v1.8.9 as single files with Git LFS: GitHub refuses normal files over 100 MB). Commit the docs before
  packaging so the round trip includes them.
- Patches zip `SketchwareAI-v<version>-patches.zip`: `patches/`, `overlay/`, `engineering/`, `releases/`, `README.txt`,
  `README.md`, `CREDITS.md`, `COPYING`.
- **Delivery = GitHub (owner's rule since v1.8.6: "stop uploading 7z parts and patch text into the chat").** Work on
  local branch `main` (= GitHub main) and push it (plain fast-forward). Through this session's proxy: branch pushes
  work; tag pushes and branch deletions are refused (the connection drops / "Write access to this GitHub API path is
  not permitted"); creating a GitHub release returns HTTP 403 "not permitted for this session type". Don't retry or
  route around those, and don't push work-in-progress branches (they can't be deleted again). Built files go to the
  orphan branch `binaries` instead. **Since v1.8.9 (owner: "Single Full APK", no 7z parts): Git LFS.** The LFS batch API
  and its S3 upload host are reachable through the proxy (`git-lfs` is installed): a worktree of `binaries`,
  `git lfs install --local`, `git lfs track "apk/*.apk" "v<version>/*.zip"` (patterns per release in `.gitattributes`),
  copy `apk/Sketchware_AI_v<version>.apk` and the patches zip, update the README table, commit, `git push github binaries`
  (278 MB uploaded in seconds), then download `https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/...`
  and compare sha256 (GitHub serves the LFS file there). GitHub Free LFS quota: 10 GiB storage and 10 GiB download per
  month (about 70 downloads of a 138 MB APK); tell the owner when releases accumulate. The APK is not shrunk: R8 on the
  IDE was rejected in v1.8.9 (20.5 MB of the 45 MB dex is the embedded Kotlin compiler, found by reflection and
  extension-point XML; other savings ≈ 25 MB, still over 100 MB). Up to v1.8.8: `7z a -bd -v75m -mx0` (parts under
  GitHub's 100 MB file limit), add them with `GIT_INDEX_FILE` + `git read-tree binaries` + `update-index --cacheinfo` +
  `commit-tree -p binaries`, update its README table (sha256 of parts and contents), push `binaries` (one commit and push
  for the APK parts, one for the patches parts + README). Patches for the zip: `git format-patch 216c013..HEAD ^4addcfe`
  (216c013 = the upstream zip commit; the repository has a second root, 76bcbe8, GitHub's first commit, so never use
  `git rev-list --max-parents=0` unquoted; the GitHub repository's 3 first commits are excluded; merges are skipped).
  Work on the next release in a worktree (`/home/claude/work/v189`) branched from main; after amending main's docs commit,
  move it with `git rebase --onto main <old docs commit> <branch>` (a plain rebase replays the old docs commit); when the
  release is done, `git merge --ff-only <branch>` on main and push.
  The first v1.8.6 push uploaded the 260 MB history in chunks of 10 commits to a temporary branch first. Check
  `git ls-remote github` and `gh api repos/smartapps000-hub/SketchwareAI/contents/<path>?ref=<branch>` afterwards; tell
  him he can make a tag/release on github.com himself if he wants one. Chat file sends only if he asks (they cap at
  30 MB: `7z a -bd -v28m -mx0`, extract once and `cmp`; he opens `.7z.001` in ZArchiver).
- Evidence images (renders) are sent as files; he reviews images, not explanations.
- Reply: what changed, how it was checked and where, what was not run, what to send back
  if it fails, and any decision only he can make. Short; detail goes in the delivered files.

## 8. Working with the owner

**Theme decisions are his (11 Nov 2026).** The main screen's dark + orange glass look is "my original theme, don't
change". For contrast on an orange button he chose: label pure white (#FFFFFF), orange deepened just enough for WCAG AA.
A near-black label on orange was built, shown and rejected the same day: never propose it again. When a contrast or
visual fix has more than one route, render both and ask before changing every screen; apply the same rule (keep the
label, deepen the surface) to other label-on-colour cases.

He writes very long directive specs (often pasted several times, sometimes cut off) and
sends screenshots with hand-drawn marks; the marks point at the real complaint. Read for
intent: past specs had wrong API/codename pairs and impossible asks. Requests like "compileSdk 34 toolchain"
mean the on-device toolchain user projects are built with, unless he names the IDE's own Gradle build; say which in one
line. Say when an attachment is cut off. Don't re-ask for files that are already in the workspace. Treat "you faked it"
as a signal to re-trace the exact path, not to argue. Correct factual slips once, explain a deviation in one line, and
never claim a library version, a device test, or a fix that was not exercised. No manual steps for him: the build must
do the repair itself. When he says to leave something untouched (v1.8.4/v1.8.5: APK signing), leave it and report what
the checks found in it. When a reviewed finding conflicts with something he asked for (v1.8.5: "light/night contrast" vs
DayNight hiding user colours), ship the safe behaviour, say why in one line, and put the choice to him. When he says
"finish the release first, then push", don't push or touch GitHub until he says so. Since v1.8.6 he wants every release
pushed to GitHub (section 7), not 7z parts in the chat. He suggested aider-chat/tree-sitter and the
mytechnotalent/rea repository: not needed (git diff/format-patch are exact; Material's own sources and Material Color
Utilities are public, nothing to reverse-engineer); say so in a line. No Android emulator can run here (no /dev/kvm):
layoutlib renders are the visual check. Agreed scope (23-24 Oct 2026): v1.8.7 New Project screen, v1.8.8 Java editor +
Library Resolver + Code tab; not doing Gradle on the phone, Kotlin blocks, Compose, GitHub commit from the app. 25 Oct 2026 (v1.8.9): "R8-shrink the
IDE / Blocks + libs + M3 tags / Offline from POM/AAR"; R8 turned out unsafe (section 7), single APK via Git LFS instead.

He sometimes sends the same "master architectural directive" (25 rules: 2-column drawer, puzzle FAB, touch thresholds
8/28/48dp, Liquid Glass tokens, AAPT2/ECJ/D8/apksig, target 37 / min 21, orphan-block tolerance, skill sync, licensing
audit) for this fork. Most of it describes AiTechApp; in this fork those parts are upstream's precompiled editors and
the existing toolchain. Don't rebuild or "skin" them: say so in one line and do the concrete steps. Licence facts
(README/CREDITS, agreed with him for v1.8.5): upstream is source-available, not open source (`LICENSE`: personal use);
the `kotlinc` module (from CodeAssist), `build-logic` and the minApi26 flavour (the shipped APK) are GPL-3.0; AOSP code
Apache-2.0; R8 BSD-3-Clause; desugar_jdk_libs GPL-2.0 with Classpath Exception; ECJ EPL-2.0; sora-editor LGPL-2.1;
fonts OFL-1.1; Material Color Utilities and Material icons Apache-2.0; other bundled libraries per their POMs. The fork's
own code is GPL-3.0 (his choice, v1.8.6; `COPYING`); upstream files keep `LICENSE`, so the repository as a whole is not
open source; README says so.
New code copies nothing from AiTechApp and nothing wholesale from 7.0.0; test fonts (OFL) are never committed or
shipped (make-test-fonts.py recreates them).

## 9. Android runtime harness (ART, API 31, no framework)

Everything is in the repo, `tools/art-harness` (README there):

1. `setup-art.sh <work dir>` once per workspace (needs debugfs from e2fsprogs): downloads the Android 12 x86_64 system
   image (`x86_64-31_r03.zip`), whose `system.img` is a GPT disk with a `super` partition: the script reads the liblp
   metadata, copies out the `system` logical partition, takes `/system/{bin,lib64,etc}` and the apexes
   `com.android.{art,runtime,i18n,tzdata,conscrypt,os.statsd}` (some are `.capex`: `original_apex` inside,
   `apex_payload.img` inside that) to `/system` and `/apex/<name>`. Delete the downloaded image files afterwards
   (several GB; v1.8.5 filled the disk).
2. `mk.sh` builds `out/stubs.zip` (framework stand-ins: Context, SharedPreferences, Environment, Build SDK_INT 31, Log,
   Uri, Base64 ...), `out/harness.zip` (`src/h`) and `out/android-dex.zip` (the bundled android.jar dexed; its other
   classes throw `Stub!`, add a stub when one is hit). `run.sh`'s classpath: stubs, harness, **the APK itself** (not only
   its dex: ECJ loads Java resources from it), android-dex; `art.sh` unsets `JAVA_HOME`/`JAVA_TOOL_OPTIONS` and runs
   dalvikvm64 `-Xint`. Don't rebuild these zips while an ART job runs (build into another file name and `mv` it over the
   old one: running jobs keep the old file). `Fixtures.java` writes projects with the IDE's own classes (`lC.a`, `wq.a`, `oB`,
   `ModernProjectDefaults.applyToNewProject`, managers from `jC.b/c/a/d`; views via `eC.a(xmlName, ViewBean)` —
   `eC.a(ProjectFileBean, ViewBean)` REMOVES; palette defaults from `IconDefaults`; save `kC.a(); hC.m(); eC.j(); kC.x();
   iC.l()`). `Main.build` is DesignActivity.BuildAsyncTask minus the Activity (prepare, LibraryIntegrity, generate
   `yq.b/f/e`, `Dp`, aapt2, built-in libraries, resources, Kotlin, Java, dex, merge, package, sign); `Main.exportAab`
   mirrors ExportProjectActivity's Export AAB (with `BundleSigner`); `Main.exportSource` = Export to Android Studio
   (`yq.h` + `GradleExport.writeWidgetLibraries` + since v1.8.8 `writeLocalLibraries`). Every step the real task has must
   be in them (v1.8.3 first missed Kotlin). The reflection helper `call` matches argument types exactly: pass a `File`
   where the method takes one (`projectMyscPath` is a String). `main` ends with `System.exit` (kotlinc leaves non-daemon
   threads).
3. Inputs once per workspace: `make-test-fonts.py out/fonts` (fixture 909; npm @fontsource, fontTools), and
   `make-native-fixture.sh out/native-fixture` (fixture 910; NDK clang).
4. `suite.sh <IDE apk> <tag> libs:901 held:902 plain:903 kotlin:904 autofix:905 typo:906 min19:907 m3:908
   telugu:909 jni:910 desugar:911 m3code:912 m3dark:913` (one log per fixture in `out/logs`; a spec name ends up in a
   package name, so never a Java keyword such as `native`), or `run.sh <apk> <root> create <spec> <id>` /
   `build <id> [resume step]` / `aab <id>` / `export <id>` (Export AAB with the test key; it deletes `mysc/<id>`, so copy
   the debug APK and `mysc/<id>/sourcemap.json` first; output `<root>/signed_aab/<name>.aab`). Projects live in the shared
   `/storage/emulated/0/.sketchware`, so a side test uses its own id (e.g. 921) and its own root; an AAB and an export of
   the same id must not run at the same time (both write `mysc/<id>`).
   v1.8.9 suite scripts: `/home/claude/harness189.sh` (rebuild `out/harness189.zip` from the worktree's harness sources
   after every Fixtures/JavaEdit change: a lane once ran the old zip and reported 51 checks instead of 54),
   `run189.sh`, `lane189.sh <apk> <tag> <out> spec:id ... aab:id export:id je:id jeopen:id,id,...` (lanes of about 6
   fixtures: a background job stops after 2 h; a fresh `<tag>` = a fresh cache dir, i.e. a fresh install), `loadlane188.sh`
   with `LF=<folder of built APKs>`. Fixtures 922 `escpos` (local library ESCPOS from `out/native-fixture/escpos`, code
   without import blocks) and `libinfo <folder> <coordinate>` (LibraryInfo text). bundletool `validate` from the scratchpad
   jar needs its dependencies on the classpath (guava, protobuf-java, dagger, javax.inject, jose4j, failureaccess,
   aapt2-proto, auto-value-annotations, slf4j-api, gson, jsr305 from the Gradle cache) and main class
   `com.android.tools.build.bundletool.BundleToolMain`.
   Check AABs with `/home/claude/bt/check-aab.sh <aab> <package>` (bundletool 1.11.3, 1.17.2, 1.18.3 resolved with a tiny
   Gradle project, classpaths in `cp*.txt`: validate, `build-apks --mode=universal --aapt2=<build-tools aapt2>`,
   `jarsigner -verify`); for 16 KB also `dump config` and `build-apks --device-spec` (arm64, API 35) + `zipalign -c -P 16`
   on the ABI split (`--device-spec` needs protobuf-java-util on that classpath; the Gradle cache has 3.25.5). AAB file names come from the project name (`Fixture_<spec>.aab`, templates `np<x>.aab`): `ls` the
   folder rather than guessing. Build exported projects with `/home/claude/gradle-export-check.sh <export dir> <work dir>`
   (Gradle from the wrapper properties, JDK 17, `--warning-mode all`) and dexdump the APK: every library R class
   referenced must be defined. `art.sh <cp>:<904 apk> h.CallKt` (`A, B`), `<cp>:<911 apk> h.CallDesugar`
   (`2026-11-01|120|2|X,Y,Z|Y|abab|q|y|3`), `h.L8Race` (L8 from two threads, min SDK 23).
   These helper scripts live outside the repo (`/home/claude`): recreate them from these descriptions when missing.
5. `art.sh <cp> h.LoadAll <built app apk> <package>`: loads and links every class of a built app. Expected failures:
   coroutines `AgentPremain` x2 (JVM-only); fixture 902 also the 2 Ads 20.1.0 offline Worker classes (WorkManager not
   bundled).
6. Facts that cost hours: ART aborts with `-Xmx` above ~1.5 GB; every linker namespace needs `visible = true`;
   `/system/etc/public.libraries.txt` must not be empty; `Dp`'s `SystemLogPrinter.start()` sends System.out/err to
   `/.sketchware/debug.txt`, so the harness prints to `FileDescriptor.out`; `chmod +x` the extracted `libaapt2.so`
   (since v1.8.6 `run.sh` extracts it per run into `out/native-run/<pid>`: two lanes sharing one folder made a run execute
   a half-written file, error=13);
   never `pkill -f <script>` (it matches and kills the calling shell; kill by PID); before re-creating a fixture id
   delete `data/<id>`, `bak/<id>`, `mysc/<id>`, `mysc/list/<id>` (suite.sh does; a left-over `bak/<id>` adds every view
   twice: "Duplicate field"). No IPv6: downloads run on JVM 17. A fixture build takes 5-25 minutes (911's dex step with
   L8 about 8 minutes in the interpreter); an export 15-30; wait with one background `until grep ...` loop, not
   repeated short checks (foreground `sleep` is blocked). Force a failure with a same-size corrupted file (the
   extraction checks sizes only). The disk is about 250 GB with a small free share: delete superseded harness roots
   (`out/root-<tag>`, 160-200 MB each), old fixture APK folders and round-trip trees before packaging.
7. Suite to keep green (`engineering/test-fixtures.json`): 901-913 (906 must fail with the block origin; 905 must
   compile with the unreachable-code repair and an autofix.json proposal; 907's classes.dex must hold MultiDex and the
   project's SketchApplication; 908 Material 3 tags; 909 SketchFonts + OTF data + exact source map; 910 exactly two
   warnings (its two 4 KB libraries) and every .so in APK and AAB (arm64 split: .so Stored, `zipalign -c -P 16` ok);
   911 desugared library (223 `j$` classes in v1.8.5) + CallDesugar; 912 scanCode keeps code-touched widgets plain and
   compiles; 912 also stands for a v1.8.5 Material 3 project (dark setting empty: Light theme, no values-night); 913
   `m3dark`: DayNight + values-night, dynamic colour line, tinted buttons, button4 kept plain by `getBackground()`;
   Export AAB 908-913 `jar verified.`; exports 902/908/911/913 build with Gradle 8.13 (9.8.2 since v1.9.0); v1.8.7: 914-918 `np*` templates
   created by `NewProjectSetup.create` (Fixtures.createLikeNewProjectScreen), each must generate `AppCompatActivity`, AAB
   915/917, export 915 (`drawable/fab_add`); v1.8.8: 919 `javaedit` (`run.sh <apk> <root> create javaedit 919`, then
   `javaedit 919`: CHECK lines, `JAVAEDIT n/n ok` (43 in v1.8.8), then a build), 920 `resolver` (MavenResolver +
   LibraryInstaller with POMs/archives from `out/maven-cache`, filled by `tools/jvm-tests/MavenResolverTest <cache>`;
   delete `libs/local_libs/retrofit_V_2.9.0`, `converter-gson_V_2.9.0` first so it installs fresh), AAB 920, export 920
   built with Gradle (Retrofit by coordinate, 114 `retrofit2` classes), `javaedit-open <ids>` (every activity opens
   convertible and saves unchanged, 20/20); v1.8.9: 919 54 checks (statements to blocks), 922 `escpos` (automatic
   imports; export built with Gradle), 924 = 922 on a fresh `<tag>` (auto-fix adds the imports, 3 warnings), jeopen 21/21);
   v1.9.0 (harness steps now 16: stringfog and proguard are steps of `Main.build`): 919 80 checks (section 19 variables,
   section 20 locals that stay code), 908 `javaedit-m3` 8/8 (`String userNotes` → String variable), 925 `eventcode`
   (`create javaedit 925`, then `eventcode 925`: EVENTCODE 17/17), 926 `m3` built twice (cold, then `build:926` hits the
   R/resource cache: about 36 s vs 320 s; compare cold/warm/cache-off APKs class by class with dexdump), 927 `wear` and
   928 `tv` (aapt2 badging: watch feature / leanback, TV launcher; AAB 928), 929 `fingerprint` (add-source FingerprintManager
   code compiles against the patched android-37 jar), `versions:990` 9/9; exports (904 Kotlin, 908, 911, 920, 922) built
   with Gradle 9.8.2 / AGP 9.5.0 by `gradle-export-check.sh` (it takes Gradle's version from the export's wrapper
   properties). The harness's framework stand-in is `out/android-dex37.zip` (the bundled jar dexed; rebuild it whenever
   `android.jar.zip` changes). v1.9.0 scripts (in `/root`, recreate from this description): `harness190.sh`, `run190.sh`,
   `lane190.sh <apk> <tag> <out> items` (items as below plus `ec:id`, `jem3:id`, `versions:id`, `build:id`, `resolver:id`),
   `relcheck.sh <apk> <name>` (badging, apksigner, zipalign, ELF LOAD, linkcheck, kotlin_stdlib, api_level vs v1.8.13 by
   member, pinned ids). Lanes:
   `/home/claude/lane188.sh <apk> <tag> <outfile> <items>` with items
   `spec:id`, `aab:id`, `export:id`, `je:id`, `jeopen:id,id`, through `/home/claude/run188.sh` (the worktree's harness
   built into `out/harness188.zip`); `/home/claude/je.sh <apk> <id> ...` runs editor classes from the worktree in front of
   an APK (dev loop); `/home/claude/exportvariant.sh <apk>` exports 920 with two coordinate-less library copies.
   `LF=<apk folder> /home/claude/loadlane188.sh <out> id:package ...` (items `kt:x` = CallKt on 904, `ds:x` =
   CallDesugar on 911) runs LoadAll (seconds per app; one job once stalled for hours: each run has `timeout 900`).
   Recreate these from this description if missing. Older fixtures
   650/651/660/png/670 and 639-643 were made by lost scratch programs: recreate them in `Fixtures.java` when touching the
   source map, write-back, library integrity or PNG repair.

## 9b. layoutlib renders

`tools/layoutlib-renders` (Gradle 8.11, AGP 8.7, Paparazzi 1.3.5, Material 1.13): Android 14's own view, theme and text
code (Minikin + HarfBuzz) on the JVM. Tests write full-resolution PNGs with `Bitmap.compress` (Paparazzi's own
snapshots are downscaled to ~1000 px). `TeluguFontsTest` measures ink cut/overlap per line, `ShapingTest` +
`compare_shaping.py` compare Android's shaping with HarfBuzz glyph by glyph, `M3ThemeTest`/`OldThemeTest` render the
generated themes, `Switch*Test` inflate palette widgets under each AppTheme in its own session (a ContextThemeWrapper over
the session theme keeps the session's attributes and hides inflate failures; a failed view shows as a MockView with the
InflateException in the test report), `M385Test` (`M385LightTest`/`M385NightTest`) inflates the generated Material 3
widgets through the theme's inflater with a Factory2 on light/night device settings, checked/unchecked, and SketchButton
vs MaterialButton with a background set from code. v1.8.6: `M386Test` (fixture 913's widgets under the generated
DayNight theme with M3Palette colours written by running M3Palette on the JVM), `LabelTest` (outlined field label width
vs the space CollapsingTextHelper gives it, read by reflection; font scale via `DeviceConfig.copy(fontScale=)`, bold text
via `resources.updateConfiguration` with `fontWeightAdjustment` — `createConfigurationContext` returns null in
layoutlib), `DialogClipTest` (IDE dialog layouts with plain shapes for the glass drawables, before/after). v1.8.7:
`NewProjectScreenTest`, `PresetRenderTest` (+ `import_generated.py`), `VideoViewTest`; v1.8.8: `V188ScreensTest`
(`setup_v188.sh <repo>` after `setup_newproject.sh`: Library Resolver tabs and + Add, Java editor, Code tab); v1.8.9:
`Preset915Light/Night/Nav` after re-importing 915 (MaterialCardView/MaterialToolbar; Nav sets the navigation icon from
code and writes its tint to `out/np915_nav.txt`). The working
copy of the module is `/home/claude/pz` (test output paths are absolute there). layoutlib
runs no animations: set checked states before the first layout and call `jumpDrawablesToCurrentState()`. Use it for
every new or changed layout, theme, text helper or generated widget and send the image.

## 10. Keeping this skill current

This skill holds rules and pointers; `engineering/` in the repo holds the state. At the end of
every release, and whenever a fact here turns out wrong, propose the complete updated SKILL.md
with the skill review card in the same turn (skills can't be written silently; the owner saves the card; read the whole
current SKILL.md first and keep what still holds). Never let the release list, tokens, fixtures or toolchain facts here
fall behind the latest patches zip.

## 11. Separate project: AiTechApp

AiTechApp (`com.aitechapps.ide`, Kotlin/Compose, Apache-2.0) is the owner's clean-room rewrite.
Its AGENTS.md forbids loading this skill or opening this fork in an AiTechApp session, and no
code, names, layouts or assets move between the two. Its Compose block canvas, 2-column drawer,
puzzle button and AAPT2 -> ECJ -> D8 pipeline are its own and are not part of this fork. Work on
it in a separate session from its own repo bundle.


## 12. Shipped feature map (v2.1.6 consolidation, v2.1.7 and v2.1.8 added; details in the per-release records)

Collected on 28 Nov 2026 (owner's v2.1.6 directive: "audit CLAUDE.md, design/README.md and engineering records for
missed items"). Each line is what exists in the code now; the release list above says when and why.

- **Design** (`design/README.md` first): dark + orange glass is the owner's theme; white labels on orange, the orange
  deepened (`ob_cta*` #D34115 → #C64F14), never a dark label; glass tokens in `colors_ob.xml` / `GlassDrawable`;
  sheets opaque; every label whole at font scale 1.3 on 360 dp (`GitHubViews.fitOneLine` / `oneLine`, never
  `setSingleLine` on a centred pill); a visual change with two routes is rendered both ways and asked first.
- **Default APK icon** (v2.1.1, owner: "this is final"): only for projects without an own icon, the round Android
  Studio-style icon in frosted slate-obsidian glass without a border (`tools/icons/make_default_app_icon.py`, template
  `assets/resource/600/res.zip`); inside the IDE projects without an icon show their two-letter monogram.
- **Home**: Honey-Drop bar (`ui.HoneyDropBar`, six tabs, clear glass, `OPEN_AT` 0.14, sound only with the ringer on and
  the Settings switch on); tabs are full screens kept behind Home (`ui.TabScreens`); Settings holds the account card,
  backup / notification / sound switches and App updates.
- **GitHub sign-in**: Device Flow in the app's own WebView (`GitHubInAppAuthDialog`), code bar `OtpAssist` (code length
  read from the page since v2.1.6: a 6-digit code never goes into an 8-digit field), token AES-GCM under a Keystore key
  (`TokenStore`, bound to ANDROID_ID | signing cert | user id). Nothing signs out by itself except Sign out and
  `SingleDeviceGuard` (another phone's later sign-in mark). A token GitHub refuses (HTTP 401) is marked, the card says
  so with "Why? GitHub's security log ›" (naming the signed-in @login since v2.1.6), and since v2.1.6 the sign-in window
  opens by itself once per refusal (`SignInPrompt`: Home / Settings / GitHub screens only, never in the editors);
  every job the refusal stopped runs again after the new sign-in (`CloudSync.resumeAfterSignIn`).
- **Backups and restore**: one private repository per project (`ProjectRepo`, versions = releases, ≤ 5 plus ★
  Standard), `CloudSync` lanes (two for taps, one automatic, one for imports), parts and the APK sent four at a time
  (`ProjectRepo.sendAll`), network retries, checkpoint resume, dataSync foreground service, glass notifications;
  Restore projects = GitHub | Demo | On this phone.
- **Play Store / Community** (GitHub-powered): topic `sketchwareai-playstore`, `playstore/listing.json`, Follow =
  PUT / DELETE /user/following, followers / following lists, "From creators you follow", `FollowWatch` (4 h job; Settings
  switch per account since v2.1.6), creator country from SIM / network / region, levels Verified / Trusted / Official
  with their rules; Discussions stay off on GitHub until the owner switches them on.
- **Updates**: `AppControl` gate at start (min / latest / force, words for the update card), in-app `AppUpdater` that
  installs only a file whose SHA-256 matches; since v2.1.6 `update_urls` (the GitHub Release asset first, the
  `binaries` copy after it); `update_url` stays the link v2.1.5 and older read.
- **Blocks and components for apps**: permission blocks (v1.9.4, `SketchPermission`), web blocks (v1.9.4-v1.9.7,
  `SketchWeb`), GitHub component (type 2026, v2.0.2, `SketchGitHub`), JSON power pack (19 blocks, v2.1.5,
  `SketchJson`); demos "GitHub + JSON Live Demo" (v2.1.6, first in Demo, fixture 937) and "GitHub API Demo" (v2.0.3).
- **Security** (v2.1.6): `SignatureGuard` (release certificate SHA-256 `a40da80a…bf5dc`; another key = no sign-in, no
  token requests, no in-app updates; unreadable = allowed), the token only over https to api.github.com /
  uploads.github.com (`GitHubHttp.tokenAllowed`), the shipped APK non-debuggable (debug buildType `debuggable false`;
  every DEX merged, which is why `kotlinc`'s JavacLogger class was renamed), no secret or token in the APK or project.
  Honest limit: the release key is the repository's public test key, so a re-signed copy with that key passes; real
  protection needs a private release key (owner's decision; installs would then need a key rotation). Declined before
  and still out of scope: remote kill switch, build expiry, an OAuth client secret in the APK.
- **Release key (v2.1.7)**: private key + v3 rotation (see the v2.1.7 entry); sign every release with
  `tools/release/sign-release.sh` after the Gradle build, with the owner's keystore, password file and lineage passed from
  outside the repository; `apksigner verify --min-sdk-version 26 --max-sdk-version 27` must print the test key and 28+ the
  private key (29377c7e…). Without the owner's files a session cannot make a release that API 28+ phones accept: ask him
  for them (never commit them, never put them in an environment variable).
- **Sign-in gates (v2.1.7)**: `SignInGate`; switch `gate_after_first_project` in app-control.
- **Tutorials & creator links (v2.1.7)**: `com.sketchware.ai.guide`; all links live in app-control (no APK for a change).
- **Design skill**: `.claude/skills/design-skill/` (in the repository since v2.1.8): load it for every YouTube video,
  teaser, script or thumbnail task; every video plan ends with its "జై హింద్, జై భారత్" sting.
- **Stays signed in (v2.1.8)**: `TokenRefresher` renews GitHub's 8-hour tokens; "Sign in again" only when GitHub refuses
  the refresh token. **App Users (v2.1.8)**: GitHub's download count of `install.bin` (app-stats release) +
  `update-stats.yml`; no server.
- **Facts the owner's section below states differently**: the IDE targets API **35** (compileSdk 37, min 26); new
  *projects* target 37 with min 21. Build speed today comes from the Run build cache (`RClassCache`, `ResourceCache`,
  v1.9.0), not an incremental D8 / aapt2 daemon; the Library Resolver (v1.8.8-v1.8.13) already keeps the highest
  version, shows no popup after an install and downloads nothing for POM-only artifacts / BOM imports; the target
  devices are Phone, Foldable, Tablet, Wear OS and TV (`project.DeviceTargets`, v1.9.0; only Wear OS and TV change the
  manifest).

## 13. Video engine (`video/`, Remotion 4.0.548; details in `video/README.md`)

- **Mascot = Chitti** (named 5 Dec 2026): the owner's artwork, `video/public/assets/chitti-mascot.png` (1447 x 1087
  RGBA, unchanged): a navy-suited man whose head is the Sketchware app icon (orange glow, two antennas), seated in a red
  chair with the AiTechApp emblem and "2026 - 2027", raising a crowned app icon. `CHITTI` in `src/data/videoData.ts`;
  rig and acting rules (four Tollywood archetypes: Venu Madhav, Rajinikanth, Brahmanandam, Prabhas) in
  `.claude/skills/character-animator/`. Animate him as a rig cut from the image, never paste the flat picture.
- **Promote only our own brands** (Sketchware AI, AiTechApp): corner marks are the Sketchware AI tile and the AiTechApp
  emblem, fully inside the safe margins; no look-alike of another company's logo (the Claude starburst is banned).
- **Third-party media never enters this public repository**: the 79 Telugu meme clips (`public/assets/sfx/telugu-memes/`,
  unaltered; only `meme-catalog.json` is tracked), the Blacklist font (no licence file), Drive SFX packs and anything
  derived from them, downloaded reference videos, songs. `video/.gitignore` lists them; check
  `git status --short --ignored` before every commit.
- **Private sources** (since 5 Dec 2026): `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources` (plain git,
  `main` untouched): Drive SFX (1,670 of the master library's 1,764 files, Ambience link only; index with Drive ids), AE files,
  Expressions.pdf, docs, memes, Chitti, fonts, reference clips; `sources/links.md` = every original URL with its status.
  A fresh session: `add_repo smartapps000-hub/Telugu-voice-apk`, then `bash video/scripts/fetch-sources.sh`.
- **The 18 editing modules** (owner, 5 Dec 2026): `.claude/skills/design-skill/references/real-human-editing.md`
  (summary table in the design-skill SKILL.md), `video/docs/styleguide.md`, motion in `video/src/utils/springs.ts`
  (AE Expressions 1 / 2, elevator-door ease, hit-stop, whip, button press, antennas), beats in `MARKERS`
  (`videoData.ts`). Watch policy "Conditions apply": follow the written blueprints; re-watch only a specific gap.
- **Fonts (M13)**: OFL only: Open Sauce One body, Anton / Archivo Black hero, Fraunces story + italic accents, Plus
  Jakarta Sans / Space Grotesk UI, JetBrains Mono code (`F` in `src/engine/tokens.ts`). Blacklist is retired.
- **Memes** (locked 5 Dec 2026, `ARCHETYPE_CLIPS`): First shot = Venu Madhav (15.2 s), Thanks darling = Prabhas
  (27.5 s), both at the -16 LUFS voice level; Rajinikanth, Brahmanandam, rivalry_banter TBD (daily tutorials, later).
- **Colours** (owner, 5 Dec 2026): video accents / glows / highlights `#FF7900` -> `#FFC247`; `#F4511E` only inside the
  app icon and app UI; ink `#111114`, green `#16A34A` (3.0:1 on `#F5F5F7`, not 4.5: shapes and large type only;
  `#15803D` for small green text).
- **Links**: Drive, Docs and paid-course links only in the private `sources/links.md`; public files cite YouTube,
  OFL and GitHub links.
- **No screen recordings**: the app is drawn in code (`src/engine/App.tsx`). Scene-by-scene spec
  `video/docs/teaser-blueprint.md`; real-app screen renders (layoutlib, v2.1.0-v2.1.8) in the private repo
  `sources/references/app-ui-renders/` (= `video/references/app-ui-renders` after fetch-sources); app icon bitmap
  `video/public/brand/sketchware_ai_icon.png`.
- Full 35 s master only after the owner says "I'm ready"; approval pieces first (10 s half-res + 6-frame storyboard).
  One video per session; never resume a session idle for over an hour (M12).

## 14. Google AI Studio / TTS Auto-Key Rule and emotion-to-voice routing

**Google AI Studio / TTS Auto-Key Rule:** Never ask the user for Google AI Studio / Gemini API keys. All 5 unique keys (`GEMINI_API_KEY_1` to `GEMINI_API_KEY_5`) are permanently stored in `.env` and `~/.config/aitechapp/gemini_keys.env` (backed up in private repo `Telugu-voice-apk/secrets/gemini-api-keys.env`). Whenever the user says 'Google AI Studio voice', 'TTS', or needs Gemini API generation in any fresh session, immediately source those files and use `scripts/gemini-api.mjs` with automatic 5-key rotation.

- **Never commit a key.** `.env`, `*.keys.env`, `gemini_keys.env` and `/secrets/` are git-ignored; the key values exist only in those files and in the private archive repository (`smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, path `secrets/gemini-api-keys.env`), never in this public repository, a commit message, a log or a reply (print `node scripts/gemini-api.mjs keys`, which masks them).
- **Fresh container:** workspaces and `~/` are wiped between sessions, so the two key files may be missing. Do not ask for keys: run `node scripts/gemini-api.mjs keys`; if it reports none, `add_repo smartapps000-hub/Telugu-voice-apk`, check out branch `video-project-sources` (plain git, never `main`), and run `node scripts/gemini-api.mjs bootstrap <clone>/secrets/gemini-api-keys.env` (it writes `~/.config/aitechapp/gemini_keys.env` and `./.env`, both mode 600, and refuses to write `.env` unless it is git-ignored). Only if the private repository itself is unreachable, say so and stop.
- **Helper:** `scripts/gemini-api.mjs` (no secrets in it) loads the keys, calls `https://generativelanguage.googleapis.com/v1beta/...` with the `X-goog-api-key` header, and moves to the next key on HTTP 429 / quota errors (per-key cool-down kept in `~/.cache/aitechapp/`, key hashes only). Commands: `keys`, `test`, `generate`, `models`, `voices`, `route`, `tts`, `skit`.
- **Emotion-to-voice routing v2** (full matrix, per-pattern tags and persona / gender lines for all 150 patterns in `.claude/skills/rivalry-comedy-engine/SKILL.md`; `node scripts/gemini-api.mjs routes` prints the live table, `video/engine/rivalry/routes.json` is its snapshot and a test compares them): every dialogue line has an `EMOTION_TAG`. `REGULAR_ANCHOR` = **Charon, locked** (regular narration, calm explanations, live PixelLab / Sketchware AI walkthroughs; no other tag may use it, not even `voice` or `voice_lock`); `SAD_HEARTBROKEN` Enceladus; `EMPATHY_SUPPORT` Achird (male) / Callirrhoe (female); `CHALLENGING_RIVALRY` Fenrir / Algenib (also #17 "ఓయ్ సాంబా... ఆ... రాసుకోరా!"); `COMEDIC_PLAYFUL` Puck / Zephyr; `FEMALE_INTERFERENCE` (actor F) Kore (STRICT boss / committee), Aoede (WITTY co-host), Leda (SHOP owner / CURIOUS student). The old v1 names (REGULAR_ORIGINAL, EMOTIONAL_SAD, CHALLENGING_ARGUING, COMEDIC_JOVIAL, FEMALE_*) still work as aliases. The tag belongs to the line and the voice to the tag: a character changes voice with the emotion (use a skit `voice_lock {actor: voice}` for one fixed voice). Inline cues `[laughs]` `[sigh]` `[excited]` `[frustrated]` and the English / Telugu `style_instructions` are applied by the helper.
- **Episode structure (v1.2.0):** an opening hook with **no software UI and no tool mascot** (1A `SAD_HEARTBROKEN` "ఇక నా వల్ల కాదురా..." -> 1B `EMPATHY_SUPPORT` "ఆ... ఎందుకు వదిలేస్తున్నావు?..." -> 1C the real pain), then Charon opens the first live phone scene, then sequel blocks of 25-35 s (one Situation / Challenge + one Option Demo). `video/engine/rivalry/episode.py check` enforces the hook rule; `engine.py` compiles the 150 patterns; `analyze.py` -> `captions.py` (Roman Telugu, honest timing) -> `assemble.py` (frame-accurate, draft refuses nothing but labels every placeholder, **final refuses any placeholder**) -> `scripts/preview-rivalry.sh` (720p60 animatic); tests: `python3 -m unittest discover -s video/engine/rivalry/tests` and `node --test scripts/gemini-api.test.mjs`.
- **Quota fact (14 Dec 2026):** `gemini-3.8-flash-tts` on the free tier answers HTTP 429 "limit: 10 requests per day ... retry in 11m25s" for all five keys at once (the limit is shared, so rotating keys does not add requests). `skit` waits as long as Google says and carries on (`--resume` keeps finished turns); about ten turns fit in one window, so a 38-turn episode takes several windows or a paid tier. `verify` (transcription with `gemini-flash-latest`) is a separate, slower model call.
- **Fallback models (14 Dec 2026):** `skit --fallback-models gemini-3.1-flash-tts-preview,gemini-3.8-flash-lite-tts,gemini-2.5-flash-preview-tts` keeps a run going while `gemini-3.8-flash-tts` is capped (each model has its own free-tier bucket; the manifest records the model that spoke each turn, a rerun without the flag regenerates those turns with the primary). A mixed-model episode is a draft: say which turns used a fallback and regenerate them once the primary window reopens. TTS text is Telugu letters only (`episode.py check` refuses Latin letters, digits and the rupee sign).
- **Not verified by ear:** the routing, Telugu pronunciation and delivery have only been checked by machine (format, length, tail level, a transcription round trip with `verify`); no person has listened (`docs/prompts-chat-notes.md`). A person must listen before an episode uses the voices. Gemini TTS models and syntax change: re-check Google's speech-generation docs before changing the request format.
- Third-party voices and media rules of section 13 still apply: no celebrity or film / TV voice imitation, no ripped audio, and the protected YouTube video `M0jnoB1Ovh4` is never touched.

## Project Identity & Target Runtime
- Project: Sketchware AI (Visual Mobile IDE)
- Repository: smartapps000-hub/SketchwareAI
- Target SDK: Android 17 (API 37) | minSdk: 26
- Memory Alignment: Strictly enforce 16 KB page alignment for all compiled ELF/SO native binaries.

---

## 1. Compiler Toolchain & Fast-Build Standards (Target: 3-5s)
- **Incremental D8 Compilation:** Never re-dex untouched libraries or classes from scratch. Cache intermediate DEX outputs and perform incremental merging via `--incremental`.
- **AAPT2 Daemon & Flat Caching:** Cache pre-compiled `.flat` resource files in the project cache directory. Only recompile XML/drawables when their timestamp changes.
- **R8 / ProGuard Optimization:** Use modernized shrinking rules without breaking dynamic reflection used by plugins.

---

## 2. Java AST Visual Block Parser Rules
- **Silent & Zero 'Add Source' Policy:** Raw Java code must convert directly into native visual blocks wherever a matching block definition exists.
- **Nested Method Chains:** Support nested calls such as `textview1.setText(edittext1.getText().toString());` as nested visual blocks (`setText` containing `getText`).
- **Auto-Variable Registration:** When encountering undeclared variables (`String x = ...`, `int y = ...`, `boolean z = ...`), the parser must automatically register the variable name and type into the project's variable registry in the background and output native variable blocks.
- **In-Place Source Code Viewer (`</>`):** Provide accessible syntax highlighting matching M3 dark contrast and allow in-place editing/pasting with instant AST re-parsing.

---

## 3. Silent Library Resolver Architecture
- **Highest Version Wins:** When resolving dependency trees, never downgrade an existing higher version to satisfy a lower transitive dependency (e.g., maintain animal-sniffer 1.28).
- **Silent Toast Notifications:** Do not use blocking alert dialogs for successful downloads/enables. Display a lightweight Toast notification and set the switch status to active with a green `✓ Installed` indicator.
- **Strict Error Boundary:** Show an alert dialog only when an artifact cannot be located in any configured repository (Maven Central, Google Maven, JitPack).
- **Skip Non-Android Artifacts:** Automatically exclude BOMs, POM-only roots, and metadata-only dependencies without throwing build warnings.

---

## 4. Multi-Device Canvas & Responsive Engine
- **Canvas Viewports:** Provide dynamic viewport switching on the top header:
  - Mobile (Compact Portrait)
  - Foldable / Flip (Tabletop Flex Mode, 600dp dual-pane)
  - Tablet (Expanded Landscape, sw720dp)
  - Wear OS (Circular 454x454 with Rotary navigation)
  - Android TV (1920x1080 Landscape with D-Pad focus)
- **Adaptive Window Size Classes:** Automatically apply Material 3 Compact, Medium, and Expanded layout metrics.
- **Target Manifest Injection:**
  - Inject `android.hardware.type.watch` for Wear OS builds.
  - Inject `android.software.leanback` for Android TV builds.

---

## 5. Material 3 Complete Ecosystem
- **HCT Dynamic Theming:** Integrate `material-color-utilities` to support dynamic tonal palettes, elevation, and tonal shadows.
- **Component Stack:** Enforce `androidx.constraintlayout:constraintlayout:2.2.0+` and `com.google.android.material:material:1.12.0+`.
- **Assets Pipeline:** Preserve legacy drawables while integrating Google Material Symbols and variable font loaders (including Anek Telugu).

---

## 6. Verification & Test Suite
Every release candidate must pass all automated test lanes prior to pushing:
- **Fixture 919:** AST block conversion and nested chaining checks.
- **Fixture 920:** Clean 14-step zero-warning build validation.
- **Fixture 922:** ESCPOS hardware & peripheral library integration.
- **Fixture 908:** Material 3 save, hint verification, and clean build.
- **Ten-Project Open/Save Lane:** Verify zero corruption when batch opening and saving existing projects.
- **Script v1.4.0 (14 Dec 2026, owner's deep-audit directive):** the dialogue is spoken Telugu comedy slang (`episode.py check` refuses bookish words such as `అనుసరించండి`, `కాంట్రాస్ట్`, `నేపథ్యం`, `పఠన`); the opening hook is kept; the #17 catchphrase `ఓయ్ సాంబా... ఆ... రాసుకోరా!` is spoken twice, both times by the creator (`A`, `CHALLENGING_RIVALRY`, Algenib). `scripts/gemini-api.mjs skit` now checks every take for an **English leak or stray island** (`speechIslands` / `leakSuspect`: a short isolated speech island at either end, or a speaking rate outside 4.5-17 letters/s) and retries a suspect take up to twice (`leak_check` in the manifest); `verify` asks for Telugu in Telugu script and marks any English sentence `[EN: ...]` (verdict `ENGLISH!`). Use **one TTS model per episode** (the manifest records each turn's model; the run of 14 Dec used `gemini-3.8-flash-lite-tts` for all 51 turns because the main model's free window was shut: rerun `skit ... --resume` with `gemini-3.8-flash-tts` once it reopens). For transcription checks use `gemini-3.1-flash-lite` or `gemini-3.7-flash` (`gemini-flash-latest` was out of quota; `gemini-3.5-flash-lite` answers in Roman or Kannada letters and drops words). A transcript is a machine check, not listening.

---

## 15. Character & Cinematic System V4.0 (the owner's pack, 14 Dec 2026): where it lives, how to get it, what it allows

**V4 is the highest-priority character specification** (its first line: "V4 overrides any V2/V3 conflict"). Any video that
shows the mascot or the developer reads it first. Index: `video/docs/character-pack-v4/README.md`.

- **Text, always available (public):** `video/docs/character-pack-v4/`: `README.md` (index, privacy classes, engine mapping),
  `AiTechApp_Claude_Master_Prompt_V4.md` (the owner's master prompt, verbatim), `V4-guide-pages-1-9.txt` (the PDF's V4 pages),
  `actor_studio_v4.json`, `logo_registry.json`, `materials.json`, `reference_index.json`.
- **Media, private:** `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, `sources/character-pack-v4/` (the
  extracted zip, 49 files, 53 MB, `SHA256SUMS`, `PACK.md`: zip sha256 `057dbf3e...b8a77`, the Drive file id, the `curl` fallback).
  The original zip is also in the owner's Drive, title `AiTechApp_Cinematic_Character_Reference_Pack_V4.zip`; its id and link
  stay in the private `PACK.md` and `sources/links.md` only (Drive links never go in this public repository).
- **A fresh session, no access problem:** `add_repo smartapps000-hub/Telugu-voice-apk` (read is enough), then
  `bash video/scripts/fetch-sources.sh` from this checkout: it clones the branch next to the checkout, verifies `SHA256SUMS`
  and runs `video/scripts/make-v4-sprites.py`, which writes `video/public/characters/v4/{mascot,developer,developer/actions}`
  (git-ignored). If `add_repo` is refused: the Google Drive connector (`search_files` by the zip's title, `download_file_content`),
  or the `curl` line of the private `PACK.md`; if all fail, tell the owner. Never recreate the characters from memory and
  never substitute generated logos (the registry: "Missing assets are blocked, not fabricated").
- **Never in this public repository, never sent to an online image / video service:** `human_reference/H01-H03` (the owner's
  private photographs; no render uses them), the developer studies D01-D05 and every cut-out of them (his likeness), the
  PixelLab / Green Pixel App / ZA head files (third-party marks), the Drive id. `developer` appears in a video **only when the
  owner asks for it for that video** (`actor_studio_v4.json`: `activation: explicit_only`, `public_reference_images: false`).
  14 Dec 2026: the Drive file was found shared as "anyone with the link: editor" and holds those photographs; the owner was told.
- **Rules (summary; the master prompt decides):** default actor `mascot` = navy suit + the **Sketchware AI** head
  (`headLogoId: sketchware_ai`); only approved logo textures are swapped in (`pixellab_original` = the exact supplied blue
  double-line P, not a coin; `green_pixel_app` separate from `za`; `aitechapp`), never redrawn, recoloured or mirrored; no
  crown, no antennas, no oversized head, no cartoon face by default (Chitti, with antennas and a crown, is the earlier mascot
  of the v2.1.8 teaser and keeps `.claude/skills/character-animator/SKILL.md`); chair year `2027-2028`, never `2027-2038`;
  the purple far-right mark is excluded; studio tokens `#F5F5F7` / `#151619` / `#E58A28`, 56 px dot grid at 8 %, white chips
  (section 13's colour rule still decides Sketchware AI videos); cameras C01-C08; sound follows contact frames; a real 3-5 s
  motion test before any final; no claim of a rig, mesh or render that was not made.
- **Honest state:** the pack is flat illustrations + JSON, **not a rig**. The Remotion engine uses the 2D proxies
  `previews/<head>_front.png` for `mascot` and ten cut-outs of D03 (about 128 px wide: small busts only) for `developer`.
  There is no Blender project, no skinned mesh and no Cycles render in this repository yet.

---

## 16. Video #1 unified overhaul (script v1.5.0), Master Pack V9.2, Navarasa BGM rule (owner's directives, 15 Dec 2026)

**Navarasa BGM rule (permanent, owner's word).** *Never generate, synthesize or AI-compose background music.* Only cleared
tracks from a licensed library, and for every track the repository records the **source URL, the licence and the SHA-256** in
`video/engine/rivalry/sfx-manifest.json` (`_bgm`: `source_url`, `license`, `sha256`, `human_license_review`, `human_listened`).
A track without that record is not used. The nine rasas (karuna, raudra, bhayanaka, shringara, vira, bibhatsa, hasya, shanta,
adbhuta) each have one scene role. The bed starts **1.0 s before the scene's first word** (`scene_start - 1000 ms`, the
"pre-rise"), rises strongly in the **0.5-1.0 s punch gap** that precedes the next line (the gap before a new rasa is 520 ms; a
long silent hold uses its last 1.0 s), then **ducks under speech to 2-3 %**: 0.02 for tutorial scenes (`REGULAR_ANCHOR`), 0.03
for emotional ones, 0.05 in pauses, idle 0.012. Where a document gives two numbers, the owner's 2-3 % ducking governs. Peak 0.12
is the author's choice (twice the guide's 6 % cap): say so in the report. Bibhatsa is a 3 s sting. The numbers live in
`video/engine/rivalry/audio-profile.json` (Python mix, `audio_mix.py`) and `video/engine/autodynamic/audioProfile.ts`; tests
`test_audio_mix.py` and `test-audio-profile.cjs` compare both with golden rows. Mixkit beds ("Mixkit Stock Music Free License")
are local and git-ignored (`video/public/audio/bgm/navarasa/`, restored by `video/scripts/fetch-navarasa-bgm.py`); their licence
wording is a modal a scraper does not receive and **nobody has listened to them**: both stay open until a person does. The V9.2
pack's nine `v9/bgm/*.wav` are procedurally synthesized: **refused**. Accent SFX are CC0 only (`video/public/sfx/cc0/`, made by
`video/scripts/stage-cc0-sfx.py`); no ripped movie / TV audio, ever.

**Master Pack V9.2** (`AiTechApp_Full_Complete_Master_Pack_V9_2.zip`, 212,981,651 bytes, sha256 `050080d2...340b69`).
Inventory, privacy classes and the list of what is *not* in it: `video/docs/character-pack-v9-2/README.md` (public text: the
master prompt, the V9 guide, `VERIFICATION.md`, `LICENSE_AUDIO.txt`; the owner's full name is replaced by "Samba (owner)").
Media is private: `smartapps000-hub/Telugu-voice-apk`, branch `video-project-sources`, `sources/character-pack-v9-2/` (`PACK.md`,
`SHA256SUMS`, `pack/`); Drive id and links only in the private `PACK.md` / `sources/links.md`. A fresh session: `add_repo
smartapps000-hub/Telugu-voice-apk`, then `bash video/scripts/fetch-sources.sh` (verifies the checksums, fills the git-ignored
`video/public/v9/`); no Drive access problem exists that this cannot route around; if `add_repo` is refused use the Google Drive
connector or the `curl` line in `PACK.md`. Never in this public repository: `v9/rigs/samba/*`, `samba_concept.png` (the owner's
likeness), the PixelLab / Green Pixel App / ZA logos, `human_reference/H01-H03` (his photographs, only in the private V4 folder,
never sent to an online image or video service), the Drive ids. The pack holds **no** `.blend / .fbx / .glb`, no `.plp`, no real
voice (eSpeak demos), no cleared BGM, no facial rig, no real Friend B: never claim otherwise. Its rigs are layered 2D photo puppets
(six mouth shapes chosen by loudness, not phonemes; blink; segmented arms); some cut-outs show white slivers; whole-body editor
poses are static pictures.

**Four engines** (`video/engine/autodynamic/`, run `npm run test:engines` and `npm run test:rivalry` in `video/`):
1 `AutoBoardEngine.tsx` (ordered Latin handwriting; unit-tested, not rendered in video #1); 2 `AutoActorRig.tsx` +
`RigPuppet.tsx` (video #1 puppet); 3 `AutoDialogueDirector.ts` (gap kinds: -80 ms L-cut for an empathy reply, +100 ms snap for a
counter, 520 ms punch at a rasa change, listener interruption at 60 % of the clause; 768 golden rows equal `assemble.pick_gap`);
4 `AutoStageDirector.ts` (open-floor seats, speaker 100 % / listeners 85 %, antics, camera, one-line captions). Stage:
`video/src/engine/RivalryStage.tsx` + `PixelPhone.tsx`; mix: `audio_mix.py`.

**Video #1 `christian-2027-standalone`, script v1.5.0** (supersedes v1.4.0's hook): cast `S` = Samba = AiTechApp Creator = the
live teacher = Charon (`REGULAR_ANCHOR`), `A` = Editor A (Enceladus when he cries, Fenrir when irritated, Puck when cheeky),
`B` = Friend B = Chitti (Achird), `F` = Madam (Kore, STRICT), flashback two seconds with a small camera shake. The 13-turn
opening (C01-01 ... C01-13) is the owner's text word for word. Captions: bare black kinetic Roman Telugu, one line, word-synced,
no card; white feature chips on the side at option mentions; open studio floor, no character boxes; the phone alternates left /
right and is drawn in code, labelled "illustrative UI" until the nine real captures CAP-01 to CAP-09 exist; five fresh meme cards
(#13, #18, #4, #9, #96 and #94: the owner named six numbers) drawn as original pictograms (the 79 clips stay private); b-roll
cards `price_vs_free` and `zoom_split`; silent picture holds (3.6 s after each demo, 7 s on the end card) bring 346 s of speech to
6:29. Brief: `video/docs/christian-2027-standalone.md` (generated by `episode_doc.py`). Every TTS turn so far ran on
`gemini-3.8-flash-lite-tts`; rerun `skit --resume` on `gemini-3.8-flash-tts` when its window reopens, and never mix models in a final.
Samba (the owner's likeness) appears only because the owner asked for him in this video.

---

## 17. Video #1 script v1.6.0: no gaps, Madam only in the opening, whole-body plates, 3D / diagram / `/effects` modules (owner's directive, 16 Dec 2026)

**Owner's timing rule (permanent for this episode series): no gaps after a spoken line, no gap cuts, no fast cuts.** `assemble.py`
`GAP_MS` is now -80 ms (an L-cut for a comforting line), +80 ms (a counter) and 120 ms for everything else (meme pair, rasa change,
same speaker, reaction); `AutoDialogueDirector.ts` has the same numbers and 768 golden rows equal `assemble.pick_gap`. Scene holds are
0 s after a demo and 1.6 s on the end card (script `DEMO_HOLD_S`, `END_HOLD_S`). Result: 5:49, opening ends at about 1:30.
**Consequence for the Navarasa bed (decision for the owner):** the BGM plan's strong swell lives in a 0.5-1.0 s "punch gap"; with
120 ms gaps no such window exists, so the swell never fires in this episode (the 1.0 s pre-rise before a scene and the 2-3 % ducking
under speech still work). Either accept it or allow one longer breath at a change of rasa.

**Madam (`F`, Kore) is only in the opening, exactly three times, three different scolds, never about dates** (`episode.py check`
enforces: hook order `C01-01, 02, 03, 04, 05, 14, 06 ... 10, 15, 11, 12, 13`, three F turns, no F turn after the hook, no word of
`DATE_WORDS`): C01-02 insulting (`scold: insult`), C01-14 snapping / growling (`growl`), C01-15 aggressive (`aggressive`: walks in
from the right edge, leans in, shakes). Tutorial counters that were Madam's lines are now Chitti's (B, Achird): C04-02, C07-02,
C10-02, C11-01. Three TTS fixes: C06-03 "ఇప్పుడు తెలుగు ఫాంట్‌ను ఎంచుకోండి.", C08-03 "వేరే పేరుతో సేవ్ చేయండి", C10-03 "... డి పి ఐ వద్ద,
పదిహేను బై ఇరవై అంగుళాల ప్రింట్." (also removed the 05:00 English leak). Every turn is `gemini-3.8-flash-lite-tts`.

**Characters are whole unbroken plates now** (`video/scripts/make-plates.py` -> git-ignored `video/public/v9/plates/{samba,ananya,chitti,
editor}.png`, restored by `fetch-sources.sh`): no mouth shapes, no tear streaks, no segmented arms. Speech shows as body language only
(nods, torso lean, breath, flinch / sob for Editor A, scold motions for Madam) plus a camera push-in about the speaker. There is **no
lip-sync and no facial-expression change** (no clean expression plates exist); Madam's photo smiles while she scolds. Chitti's head is
the concept plate's own crisp Sketchware AI mark (not the 72 px `sketchware_ai.png`), and he is never mirrored; people are mirrored to
face each other. `AutoActorRig.tsx` (the pack's layered rig) is unchanged and unused by `RivalryStage`.

**New engine modules (original implementations; the tool names are not sources)**, all in `video/engine/autodynamic/`:
`Factory.tsx` (living oblique 2.5D print shop: workers walk between stations, tickets glow red / amber as bottlenecks in crisis
rasas; labelled "ILLUSTRATIVE SHOP . DRAWN IN CODE"), `Teardown.tsx` (exploded `.plp` layers and app modules), `Tinycharts.tsx`
(hand-drawn animated compare chart), `SeeCodeFlow.tsx` (workflow diagram), `ShopCards.tsx` (client chat bubbles, thermal receipt),
`EffectOverlays.tsx` (spotlight, to-do, Apple-style toggles, glass widgets, orbit, match-cut), `Anima.ts`, `look.ts`; the planning
logic (`EffectKind`, `crisisLevel`, `spotlightWeight`, `todoState`, `toggleProgress`, `orbitPos`, `matchCutVeil`, `pathAt`,
`scoldMotion`, `flinch`, `pushScale`) is pure and unit-tested in `AutoStageDirector.ts`. The `match-cut` effect is a soft >= 0.6 s
dissolve with its keyword locked to the spoken word (the brief said both "fast" and "no fast cuts": "no fast cuts" won).
Scenes opt in through `stage.effects`, `stage.toggles`, `stage.match_cut`, `stage.broll`, `stage.floor`, `stage.scold`.
Tests: `npm run test:engines` (stage director v1.6.0 block), `npm run test:rivalry` (55), `node --test scripts/gemini-api.test.mjs` (16),
`npm run typecheck`, `npm run check:text`.

**Review rule:** a 15 s proof (`PROOF_SECS=15 bash scripts/preview-rivalry.sh out/preview/christian6` -> `proof.mp4`) goes to the owner
first; the full MP4 is rendered only after he approves it.


---

## 18. Video #1 v1.7.0: zero sway, walk-in / shoulder comfort blocking, waist-up camera, real PixelLab frame, Openverse CC0 Foley (owner's three-block directive, 16 Dec 2026)

**What the owner asked, and which block governs.** One message, three blocks. Block 1 ("switch to a zero-cut-out 3D / cartoon + Chitti
pipeline, remove all real-person cut-outs") contradicts Blocks 2-3 (keep the human cast, fix the blocking). Block 3 is the latest and the
most specific, so it governs: **the cartoon switch was not built** (offer it as a separate decision; it would redraw every character).
Multi-pose expression switching (D01-D05, A01) was not built either: D01-D05 are the owner's private developer studies (about 128 px
busts, `explicit_only`) and no clean expression plates exist for the editor, Madam or Samba; the variety comes from shots instead.

- **No rotation anywhere for a character** (`RigPuppet.tsx`: scale + translate only; a weight shift of 0.45 % of body height per degree
  replaces the old sway; `AutoStageDirector.ts` test strips comments and fails if `rotate(` ever returns). The camera is
  `translate + scale` only (`CamXf {s, tx, ty}`, `shotCam`, `blendCam`, `pushCam`, `CAM_EASE_S` 0.6 s): wide, two-shot (1.85x) and
  close (2.15x) shots, a 4 % push-in on wide shots, none in demo scenes. Madam's scold and a crying speaker get the close shot.
- **Blocking** (`shopSeats`, `SHOP_X`, `walkForward`, `turnSquash`, `patMotion`, `rimLight`): Editor A walks forward from the counter
  (`stage.walk 'A'`, depth scale 0.74 -> 1, feet lift, step bounce); Chitti steps in at his right (`stage.enter 'B'`) at a centre gap of
  196 px (< 160 px between the bodies) and turns toward A; `stage.comfort 'B'` makes him 1.064x taller than A so his raised palm lands on A's
  near shoulder (checked in stills); the "hand" is the plate's own raised palm plus a pat bob, **not an articulated arm**. People are
  mirrored to face each other, Chitti never (his logo).
- **Backdrop**: the print shop is blurred (2.5 px) and warm-graded; the strings `TRAFFIC` and `ISSUES` never existed in the code (the
  old labels were RUSH / QUOTE / STUCK / DONE / QUEUE / PACKED): the labels are now `URGENT ORDER`, `1-DAY DEADLINE`, `PROOFING`, `READY`,
  `PRINTING`, `PACKED`, and a larger ORDER BOARD lists five print-shop jobs (readable at wide shots; at the close zoom it is blurred by
  design). The chat bubble and the Rs 2,000 receipt sit in the open upper-centre / upper-right (`INSERT_X`), never over A's head.
- **Debug text removed**: `DRAFT PREVIEW`, the `C01-01 · A · Enceladus` turn label, the bottom progress bar, `ILLUSTRATIVE SHOP`,
  `ILLUSTRATIVE CHAT`, `ILLUSTRATIVE · MADE UP` (the receipt keeps "SAMPLE RECEIPT"). The phone keeps a small "ILLUSTRATIVE UI" tag only
  for views drawn in code (not in the editor view).
- **Real PixelLab frame** (`PixelPhone.tsx`, `scripts/make-pixellab-frames.py`): the editor view uses the owner's own phone
  screenshots (toolbar `+` save layers 3-dots, bottom tool bar, real layers panel with lock icons, save-as popup, JPG / PNG export
  dialogs) around the real 2027 Christian calendar page (`plp-pages/christian_01.jpg`). The screenshots are private: staged into the
  git-ignored `video/public/captures/pixellab/` by `fetch-sources.sh`, never committed. The layers panel is from a sibling project
  (June 2027), not the Christian file. Taps are choreography. The ZArchiver file list and the project grid are still drawn in code.
- **C01-01 regenerated** (19.11 s, `gemini-3.8-flash-lite-tts`, voice Enceladus): the old take had a splice near "kaavaalantundu". The
  transcript check (`gemini-3.x`) found the full text with no English word. **Nobody has listened** to it.
- **Foley from Openverse (CC0)**: `engine/rivalry/foley-sources.json` + `scripts/stage-openverse-foley.py` download ten Freesound
  previews through `api.openverse.org` (`license=cc0`), lock each by SHA-256, cut and fade them into `public/sfx/cc0/foley/*.wav` and write
  full provenance (title, creator, URL, licence, sha256, `recorded_claim`, `human_listened:false`) into `sfx-manifest.json`:
  cloth rustle x2, paper rustle, whoosh (Papers Flapping), thermal receipt print, tablet taps x2, mouth pop. They are **128 kbps preview mp3s**,
  chosen by title and tags: **nobody has listened to them** and the claim "human recorded" is the uploader's. The synthesized V9.2
  accents are still used for: record scratch, rim shot, error tick, success chime, low pulse, wrong buzzer, pen scribble.
- **Earshot** (`github.com/Leonxlnx/earshot`, MIT, code read before use) is installed only with its `[measure]` extra in a throw-away venv
  and used as a meter (`earshot measure --light`: LUFS, peak, attack, noise floor). Its own sounds are computed (synthesized), so they are
  not used as accent SFX. **Real SFX** (`github.com/Clipwing/skills`, `skills/real-sfx`) has **no licence file**: it is copied to
  `.claude/skills/real-sfx/` for local use and git-ignored (not redistributed); its pipeline (HuggingFace model download, torch venv) was not run.
- **Captions**: the word pop grows from the left edge (no overlap with the previous word) and the light halo is stronger for close shots.
- Proof windows (comfort beat is outside 0-15 s): `PROOF_SECS=15 bash scripts/preview-rivalry.sh out/preview/christian7` (00:00),
  `PROOF_FROM=15` (receipt + Madam's insult), `PROOF_FROM=32` (Chitti's arrival and shoulder). **The full MP4 is not rendered** until the owner approves.
- Unchanged and still open: no lip-sync, no facial-expression change (the plates are single poses); the BGM punch-gap swell never fires with
  120 ms gaps; the BGM licence wording and listening are still open; the V4 Drive file is still shared "anyone with the link: editor" and holds
  private photographs (restrict it); `vidIQ` tools and the protected video `M0jnoB1Ovh4` were never touched.


---

## 19. Video #1 v1.8.0: framed cast (waist-up studio cards), 450 ms Navarasa breaths, mastered audio, sources.json (owner's three-block directive, 16 Dec 2026, evening upload)

**What was asked and which block governs.** Block 1 (approve proofs, two quick fixes, no cartoon switch, 450 ms breaths, render the full 1080p60 MP4), block 2
(pivot: every character waist-up inside clean rounded studio cards with multi-pose cuts, readable captions, render directly) and block 3 (take over the branch
via `video/docs/HANDOFF_FINAL.md`: the file did not exist, it is written now). The later blocks govern where they differ; the cartoon pipeline was **not** built.

- **`engine/autodynamic/CastCard.tsx`** (new, replaces `RigPuppet` in `RivalryStage`): a 440 x 640 design card scaled to its slot, white-to-grey rounded frame,
  soft shadows, two flat accent shapes, 8 % dot grid, warm glow behind the head, spring entrance (caller), breathing scale 1.00 -> 1.015
  (`breathScale`), speaker focus ring (orange; red for Madam's scolds), listener dimming (`dim`), translate + scale only (no `rotate(`: tested, comment-stripped).
  Layout from `AutoStageDirector`: `cardRow` / `cardArea` (phone, chips and insert zones) / `cardTop` / `poseTimeline` / `poseAt` (0.32 s cross-fade) / `closeCrop`.
- **Fix #1 (Chitti scale):** `HEAD_TARGET` 196 design px in a 440 card (the humans' heads are about 195): the logo head has the same size beside Samba, Madam and
  Editor A in every shot; wide poses may be cut by the card edge up to 1.16 x the card width. The 2-3 degree head nod was **not** built: "zero rotation" stands
  (`test-stage-director.cjs`); breathing plus the speaking push replace it.
- **Fix #2 (captions):** the bottom 18 % of the frame (`CAPTION_FADE_H` 194 px) fades into `#F5F5F7`; the caption ink stays `#111114`.
- **Poses (`scripts/make-poses.py` -> private `public/v9/poses/`, numbers in the tracked `engine/autodynamic/poseTable.ts`):** Chitti has 15 cut-outs
  (R01 / R02 / R13 + the concept plate: open palms, lapel, presenting, pointing, phone, explaining, index-fingers-up, thumbs, happy, shrug). The R02 ones are small
  in the sheet and upscaled once (softer than R13). **Madam, Samba and Editor A have one clean pose each**: `A01_Ananya_Concept.png` ("07 Disagree / Hand Stop")
  and "D01 Dynamic Poses" named in the directive exist nowhere reachable (private repo, V4 / V9.2 packs, Google Drive searched); the V9.2 rig arms and the editor's
  variants are unusable. Say so, and ask the owner for those sheets if he wants them: `make-poses.py` + the pose table take them with a box each.
- **450 ms breaths:** `GAP_MS.breath` = 450 (`assemble.py` `pick_gap(..., breath=)`, `AutoDialogueDirector.gapFor({breath})`, golden / unit tests), used only when the
  scene's `stage.breath` is true: S01B (Madam's angry entry), S01F (Samba's hero entry), S10D (the 4K reveal), S12A (the finale); it wins over a meme pair. Every other gap
  stays -80 / 80 / 120 ms. `audio-profile.json` `punch_gap_ms.min` is 400, so the BGM swell fires in these four windows (it never fired with 120 ms gaps).
- **Loudness:** `scripts/master-audio.sh` (two-pass linear `loudnorm`) masters the mix: measured **-15.0 LUFS integrated, -1.5 dBTP** (raw mix -16.1 LUFS / -1.1 dBFS);
  `MASTER=1 bash scripts/preview-rivalry.sh ...` muxes the mastered file. **`engine/rivalry/sources.json`** (`python3 -I scripts/build-sources.py`): every BGM bed
  (Mixkit, URL / licence / sha256), every CC0 accent / Foley cue, the TTS models and voices and the cut's gap kinds, with 0 problems; **nobody has listened** and the
  Mixkit licence body (a modal) is still to be read by a person.
- **Delivery rule:** the final MP4 (owner's likeness, his PixelLab screenshots, unverified Mixkit beds) is **never committed** to this public repository: it is sent as a
  file. Render: `MASTER=1 SCALE=1 CRF=18 CHUNK=2700 bash scripts/preview-rivalry.sh out/preview/christian7` (8 chunks, about 5-6 min each on 4 CPUs), then a final
  `ffmpeg` encode for size; do not edit `src/` or `engine/autodynamic/*.tsx` while chunks render (each chunk bundles again).


---

## 20. Video #1 v1.9.0 FINAL LOCK: background-only cast, six-sheet opening, fail-closed gates (owner's "FINAL HARD-FAIL PRODUCTION BUILD", 17 Dec 2026)

**Rule of the build (permanent for this episode series): if any gate fails, the MP4 is not delivered; fix, prove with tests and stills, then deliver one playable MP4.**
`video/scripts/final-gates.py` is that rule as code (details in `video/docs/HANDOFF_FINAL.md`); it supersedes section 19's framed cast.

- **Characters never get a container again.** `engine/autodynamic/AmbientActor.tsx` replaced `CastCard.tsx` (deleted): no box, card, border, shadow, focus ring, background or `rotate(`;
  opacity from `AutoStageDirector.ambientOpacity` only (speaker 0.30, hard cap 0.32; silent listeners 0.16, cap 0.18; smooth fades from the voice timestamps), CSS bottom feather
  mask, `saturate(0.62) sepia(0.10) brightness(1.07) contrast(0.93)`. Z layers `Z = {studio 0, shop 1, cast 2, floorFade 20, foreground 30, flash 40}`: the cast layer
  is written before and below the foreground (sheets, phone, chips, callouts, memes, inserts, captions). Seat order never flips (a flip made two translucent actors cross = ghost).
- **Six sheets in the opening** (`SheetShowcase.tsx`, `AutoStageDirector` sheet geometry, `assemble.plan_sheet_runs`): hero 0-17.3 s (dim 0.78 only while the chat bubble / receipt
  are in), strip 17.3-51.65 s, 3 x 2 fan 51.65-88.9 s, a CC0 `ui_whoosh` / `ui_pop` per sheet entry. Sheets are the owner's real 2027 Christian pages (git-ignored `public/plp-pages`).
- **Pacing:** `tighten_pauses.py` (in-turn pauses >= 400 ms -> 300 ms; 88 cuts, 24.9 s) brought the cut to 5:28; the four 450 ms rasa breaths are untouched. TTS chain now
  `tts-v5` (generated) -> `tts-v6` (tightened) -> analysis / captions -> `out/preview/christian9`.
- **Defects killed:** Orbit and every Build / Blocks tile deleted; Tinycharts finish at 2.0 s and hold 2.15 s (`2 Mins` whole); Teardown holds 3.05 s with a flat legend; meme labels in Telugu
  script (owner's lines; an exception to "Roman letters only", kept in the script data, not in `src/`; #9's line is mine); the 00:59 record scratch removed; C01-02 "నువ్వు దేనికీ పనికిరావురా!",
  C01-14 "తలతిక్కగా", C11-02 ends "ఉద్యోగం భద్రం!" (the transcriber read "జాబ్ సేఫ్" as English twice); caption "white kyaalendar" (`captions.py` LEX); `ILLUSTRATIVE UI` notes removed.
- **Found by looking at the encoded MP4's stills, not by any test:** workers of the shop backdrop showing through a faint actor (`Factory.workerVisibility`), and workflow cards too short for their text
  (`SeeCodeFlow`). A gate can pass while the picture is wrong: always read the stills.
- **Gates** (all printed PASS / FAIL, exit code 1 on any FAIL): NO_CHARACTER_BOXES, BG_OPACITY_CAP (frame sweep `scripts/gate/ambient-sweep.cjs`), NO_SKETCHWARE_LEAK (Build / Blocks assets and
  labels; Chitti's head still carries the Sketchware AI mark as the character), NO_TRUNCATED_TINYCHARTS (`scripts/gate/chart-ssr.cjs`: server-rendered text; negative control reads "2 M"),
  NO_DEBUG_HUD, AUDIO_GATES, VISUAL_STILLS_CHECK (`scripts/final-stills.py` cuts ten content-anchored stills from the encoded MP4 + one contact sheet; a written inspection per still).
- **Delivery format:** one MP4, 1920x1080 @ 60, H.264 High **level 4.2** (4.1 cannot carry 1080p60; the owner asked for 4.1 twice: say why once), yuv420p, faststart, AAC 48 kHz stereo,
  35-45 MB by two-pass ABR; no `.7z / .zip / .bin` beside it. The MP4 is never committed.
- **Still true:** nobody has listened; the V9.2 tap / chime / tick / pulse / rimshot / scratch accents are synthesized CC0, the rest of the accents are Openverse CC0 recordings; the Mixkit licence body is unread.


---

## 21. Video #1 v2.0.0 RELEASE: micro-polish, engagement fill, finale end screen (owner's directive, 18 Dec 2026; schedule 19 Dec 2026, 5:35 PM IST)

**Result:** 5:17.4 (19,045 frames), one MP4 (1920x1080 @ 60, H.264 High L4.2, AAC 48 kHz stereo, 39.6 MB, -15.0 LUFS, -1.30 dBTP), nine fail-closed gates PASS
(`video/scripts/final-gates.py` gained `NO_EMPTY_FOREGROUND` and `V2_POLISH`; runtime window now 5:10-5:20). The MP4 is never committed (owner's likeness, private screenshots).

- **Fixes (all by cue / scene identity, not by timestamp):** (1) the "laugh" at 00:54 was the **bibhatsa rasa sting** (`audio_mix.py` puts a Mixkit "Lose" hit 0.15 s before scene S01G):
  `stage.no_sting` on S01G skips it (`mix_report.stings == []`, the gate checks no sting within 3 s of C01-08); (2) meme pills show only the Telugu punchline (no `MEME REACTION #n`),
  are 82 px tall (`MEME_PILL`, bottom edge < y 140, tested) and centred in the area the phone leaves free (`memeAreaOf`); (3) S08D no longer opens the save-as popup: the Layers panel shows,
  the **Header artwork row** is highlighted (`ROW2`) and its lock opens on the `lock2` tap (the popup belongs to S09D); (4) the jpg / png save-as dialogs **swap instantly**
  (`showJpg` / `showPng`, never both: the old cross-fade printed "transppggncys"); (5) C01-15 "గెంటేస్తా" re-rolled with a style note until 4 of 4 transcription votes read the hard G
  (ASR is noisy on this word: only an ear decides); (6) the order-chat card types in 0.22 s per bubble (URGENT line complete 0.6 s after the card starts), the workflow card is 6.8 s (about 4.5 s built).
- **No empty dot grid:** every situation scene (S02S...S11S) carries `stage.preroll`: the NEXT demo's phone (same side, same view) is on screen from the scene's first frame, the demo that
  follows keeps it (`heldFromPreroll`, no second slide-in), plus word-locked **hints** (`hint()` in `christian_script.py`: `ring` = pulsing ring on a control, `warn` / `ok` / `info` = coloured boxes
  on page regions `REGION` or on the layers row), chips, and a CC0 `ui_pop` / `touch_tap` / `error_tick` / `success_chime` on each state change (`assemble.py plan_stage`). Longest foreground-free stretch: 1.9 s.
- **Micro-graphics** (`engine/autodynamic/MicroGraphics.tsx`, Latin text only): `ZipBurst` (S02S: locked ZIP box, padlock rattles on "తాళం", lid bursts into six `.plp` cards on "తీయాలో"),
  `DateWarn` (S04S: sample date box wobbles red on "తేదీల", snaps to a green lock on "ముందు").
- **Finale** (`engine/autodynamic/EndScreen.tsx`, `plan_finale`): 31.7 s end screen, six sheets pop into a 3x2 grid (centred, gliding left when the first badge arrives), three Telugu badges locked
  to C12-04 ("డిస్క్రిప్షన్‌లో ఉచిత లింక్", "నచ్చిన షీట్ నంబర్ కామెంట్ చేయండి (1–6)", "Next: సంప్రదాయ B&W పంచాంగం 2027"); the Telugu strings live in `christian_script.py`, never in `src/` or the new modules.
- **Chain:** tts-v5 (C01-15 re-rolled) -> `tighten_pauses.py --min-ms 300 --target-ms 220` -> tts-v7 -> assemble `out/preview/christian10` -> chunks -> `out/final-v2.0.0/encode.sh` (level 4.2 because 1080p60 does not fit 4.1; the owner asked for 4.1 again: say why once).
  A container restart kills a running render: restart `preview-rivalry.sh` (finished chunks are kept).
- **Not done / honest limits:** nobody has listened (voices, BGM, SFX are machine-checked); `verify` flags C02-03, C06-02, C08-03, C10-03, C12-05 for low coverage with tails >= 0.88 (the transcriber spells the app's English labels in Latin);
  no YouTube Data API OAuth exists in this environment (the vidIQ connector can upload but spends credits: ask first); the video was **not** scheduled by Claude: `video/docs/youtube-christian-2027.md` holds the paste-ready metadata.


---

## 22. MASTER RULE (owner's word, 19 Dec 2026): 4K output, direct cloud-to-vidIQ upload, complete metadata. Permanent for ALL current and future videos

The owner works only on a phone. He approved spending vidIQ credits for this (19 Dec 2026) and ordered it saved here; it stays in force until he withdraws it in words.

1. **4K is mandatory for every final YouTube upload:** `3840x2160`, H.264 (or a compatible MP4), `yuv420p`, `-movflags +faststart`, AAC 48 kHz stereo, loudness -14 to -16 LUFS, true peak <= -1.0 dBTP.
   - Render natively: Remotion `SCALE=2` on the 1920x1080 composition (`SCALE=2 bash scripts/preview-rivalry.sh <folder>`), so vectors, dot grid, captions and shapes are drawn at 3840x2160. Say honestly which inputs (phone screenshots, character plates, calendar pages) are upscaled bitmaps and which are native.
   - Benchmark 10 s first (`PROOF_SECS=10 PROOF_FROM=<heavy scene> SCALE=2`). If the ETA threatens the owner's deadline, drop the **frame rate** (4K 30 fps), never the resolution below 4K, and report it.
   - H.264 level: 3840x2160 at 30 fps needs High@L5.1, at 60 fps **L5.2** (L5.1 allows about 30 fps at that size). Say so once, as with the L4.2 note for 1080p60.
   - ONE unsplit `.mp4`, never `.7z` / `.zip` / `.bin` parts. The MP4 is never committed (owner's likeness, private screenshots).
2. **Direct cloud-to-vidIQ upload.** Never ask him to download or re-upload a multi-GB file. As soon as the render passes the automated checks (`ffprobe`: 3840x2160, fps, codec, audio present, duration; loudness / true peak), upload from the cloud workspace through vidIQ to his YouTube channel.
   - Path (verified 19 Dec 2026): `vidiq_social_account_list` (platform YOUTUBE, `canPublish`) -> `vidiq_video_upload` with `localFile` (MP4 up to 4000 MB; the call returns a shell command that PUTs the file to `storage.googleapis.com`, which the session proxy allows; run it, then call again with `uploadId`) -> `vidiq_social_post_draft_create` (a YOUTUBE destination with `title`, `text` = description, `tags`, `categoryId`, `privacyStatus: "private"`, `publishAt`, `thumbnailImageId`) -> show the draft -> `vidiq_social_post_publish` with the draft's `revision` -> `vidiq_social_post_status` until it completes. YouTube posts cost 0 credits through this path; `vidiq_update_video` (5 credits) edits an upload afterwards, `vidiq_update_video_thumbnail` (5 credits) replaces the thumbnail.
   - Honesty gate: if vidIQ refuses the file, hits a size / auth / API limit or cannot read the cloud file, report the exact error, the file path and size and the credits left. Never pretend an upload happened.
   - Never touch the live video `M0jnoB1Ovh4` (no edit, no thumbnail, no comment).
3. **No blank uploads.** Every upload carries all of: (1) **Title**; (2) **Description** with exact `M:SS` chapters (first chapter `0:00`, each at least 10 s, at least three), the download link and the **hashtags**; (3) **Hashtags** inside the description (for the christian calendar: `#TeluguChristianCalendar #Calendar2027 #SketchwareAI #AiTechApp #PixelLab #TeluguTutorials`); (4) **Tags** (YouTube allows 30 tags and 500 characters together, no `<` or `>`) from the video's `docs/youtube-<slug>.md`; (5) **Thumbnail** (JPEG / PNG / GIF, at most 2 MB; only channels YouTube has verified can set a custom one, a refused thumbnail does not fail the upload: report it).
   - Never leave a literal `{FREE_LINK}` (or any placeholder) in a live or scheduled description. Use the verified public link if one is documented in the repository; otherwise `https://aitechapp.in`. Never a private pack, Drive or master-ZIP link.
   - Telugu (`te`) is the language and "not made for kids" the setting; vidIQ's draft has no field for either, so the report says they stay at the channel default and the owner checks them in Studio. `containsSyntheticMedia` is the creator's answer (AI voices over photo-based characters): never fill it in for him; ask him to answer it in Studio.
4. **Schedule** as the owner states it (for video #1: `privacyStatus: "private"`, `publishAt: 2026-12-19T17:35:00+05:30` = 12:05 UTC). A `publishAt` must be at least one minute ahead.
5. **Report** (short, phone-friendly): the YouTube video id and Studio link (and that `M0jnoB1Ovh4` was untouched), the `ffprobe` specs, the scheduled time, the exact title / hashtags / tag count / link used, vidIQ credits spent and left, the commit of this rule.

6. **Verified on 19 Dec 2026 (video #1, 4K, id `Tjuo54X7YKs`).** `vidiq_video_upload` (`localFile`) answered in one call with a resumable-upload shell command; it ran in 25 s for 364 MB, then `vidiq_video_upload {uploadId}` returned `ready`. The thumbnail goes in with `vidiq_upload_image` (no image -> `uploadUrl` + `transferId`, `curl -X PUT --data-binary @thumb.jpg <uploadUrl>`, then the call again with `transferId`: `imageId`). `vidiq_social_post_draft_create` with `media: [{type: "video", id: <uploadId>}]` and one YOUTUBE destination came back `ready: true`, 0 credits; `vidiq_social_post_publish` (postId + revision) uploaded in about a minute; `vidiq_social_post_status` -> `completed` with the video id. Read it back with `vidiq_user_videos` (5 credits, filter `privacyStatus: ["private"]`): it shows `scheduledPublishAt`, tags and the thumbnail URL. The free vidIQ plan allows 3 YouTube uploads a day through vidIQ. A background shell job stops after 30 minutes unless `timeout` is set (max 2 h): a 4K render of 80 minutes needs `timeout: 7200000`; finished chunks are kept, so a stopped render is simply started again. The session's auto-mode classifier refused a first upload call that was only a test of the path: make the real upload call the first one.
