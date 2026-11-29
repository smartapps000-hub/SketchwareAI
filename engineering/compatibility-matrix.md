# Device / API compatibility matrix

Four different things, tracked separately. A row says "tested" only for what was actually run.

## 1. Sketchware AI itself (the IDE)

| Item | Value |
|---|---|
| minSdk | 26 (flavor minApi26, the one that is shipped); a minApi21 flavor compiles but isn't shipped |
| targetSdk | 35 since v1.9.0 (edge-to-edge opt-out in the themes, enableOnBackInvokedCallback=false; 34 before). Target 36+ changes back handling and edge-to-edge on Android 16+: roadmap, see v1.9.0-audit.md |
| compileSdk | 37 since v1.9.0 (built with AGP 9.5.0, Gradle 9.8.2, Kotlin Gradle plugin 2.4.21, JDK 17); 34 in v1.8.5-v1.8.13 (AGP 8.12.0 / Gradle 8.13); before: 30 with AGP 7.3.1 |

## 2. Where the IDE's build engine has been run

| Runtime | What ran | Result |
|---|---|---|
| Android 12 (API 31) ART, x86_64, interpreter, **no Android framework** | the APK's own classes: block-to-code generator (Jx/Hx/Fx), source map, ECJ compile step (`Dp.compileJavaCode`), auto-fix, library resolver, D8 on a downloaded library | passes the fixtures in test-fixtures.json |
| JVM 17 (desktop) | same engine classes, larger corpora (false-positive scans) | passes |
| layoutlib (Paparazzi) | layouts of the diagnostic sheet and dialogs; `BlockFocus` | rendered / asserted |
| Any real phone or emulator, by the developer of this fork | nothing | **not tested** |
| User's phone | every release is installed and used by the user | v1.8.0: project #644 built, installed and started; #623 failed in AAPT2 (damaged PNG); #606 failed in Java compile (library without classes.jar). Android version not recorded here |
| Network from the Android runtime here | not possible: the sandbox kernel has no IPv6 and Android opens IPv6 sockets | downloads are run on JVM 17 with the same classes |

Not run anywhere off-device: Activities (logic editor, compile log screen, source viewer), installation. From v1.8.3 the Android 12 ART harness (`tools/art-harness`) also runs AAPT2 (the APK's x86_64 aapt2), Kotlin, DEX merge, APK packaging and signing of the Run build.

"Tested on the Android 12 runtime" means only the rows above. It does not mean the IDE supports only Android 12, and it says nothing about Android 8-11 or 13+.

## 3. Projects built with the IDE (generated APKs)

| Item | Where it comes from |
|---|---|
| minSdk / targetSdk | per project: Project Configuration (defaults in `ModernProjectDefaults`) |
| compile platform | bundled android.jar = Android 17 (API 37, platform android-37.0) since v1.9.0 (API 34 from v1.8.4, API 33 before) unless a custom android.jar is set in Build Settings. Compiling against API 37 says nothing about running there: a call above the project's min SDK still needs a `Build.VERSION` check |
| Java level | ECJ 3.26 with -11, falling back to 1.8; D8/R8 8.13.25 since v1.9.0 (8.11.18 from v1.8.5, 3.3.75 before) with core library desugaring (desugar_jdk_libs_nio 2.1.5) |
| Libraries | v1.8.4: Material 1.13.0, AppCompat 1.7.1, AndroidX releases that build against API 34 (core 1.13.1, fragment 1.8.9, lifecycle 2.8.7 ...), Kotlin 1.8.22, Glide 4.16, Gson 2.14, OkHttp 3.14.9; Firebase/Play libraries still the 2021-2022 releases; local libraries as installed |
| Theme | v1.8.4: new projects Material 3 AppTheme (Theme.Material3.Light.NoActionBar); older projects keep MaterialComponents (Bridge). v1.8.5: same light theme; Material 3 widgets written as tags (SketchButton, MaterialCheckBox/RadioButton, MaterialSwitch, outlined text fields); no DayNight |
| App bundles | v1.8.5: bundletool 1.18.3, native libraries uncompressed with 16 KB page alignment; JAR signature with SHA-256 digests (BundleSigner) |
| Export to Android Studio | v1.9.0: Gradle 9.8.2 / AGP 9.5.0 / Kotlin Gradle plugin 2.4.21 project, compileSdk 37, targetSdk and minSdk as in the project; opens in Android Studio Rabbit 2 (2026.2.2)+ with JDK 17+. v1.8.5-v1.8.13: AGP 8.12.0 / Gradle 8.13, compileSdk 36 |
| Device target | v1.9.0: Project Configuration → Target device. Wear OS adds `uses-feature android.hardware.type.watch` + standalone meta-data; Android TV adds leanback / touchscreen / portrait as not required, the TV launcher category and a banner. Phone, foldable, tablet: no manifest change |

Whether a generated APK runs on a given Android version depends on that project's minSdk/targetSdk, the APIs and libraries it uses, and platform behaviour changes. A successful compile on one runtime proves none of that.

## 4. Generated APKs actually run

| Device API | Result |
|---|---|
| (none by the developer of this fork) | no generated APK has been installed or started off-device |
| user's phone (API not recorded) | project #644's APK installed and started (v1.8.0) |

## v1.8.2 (4 Oct 2026)
- Primary device baseline named by the owner: Android 15 (API 35). Results on it are reported by the owner; none are
  recorded here yet for 1.8.2. Android 16 / 17: NOT TESTED. Engine checks in the sandbox ran on an API 31 ART runtime.
- See `v1.8.2-verification.md`, `android15-audit.md`, `android15-device-test-plan.md`.

## v1.8.3 (21 Oct 2026)
- Full Run build of fixture projects 901-907 on the Android 12 (API 31) ART harness with the v1.8.3 APK; results in
  `v1.8.3-verification.md`. No device run by the developer of this fork; Android 15 results come from the owner.

## v1.8.4 (22 Oct 2026)
- Projects compile against android-34; aapt2 2.19 for all four ABIs, 16 KB-aligned. Full Run build of fixtures 901-910 and
  Export AAB of 908/909/910 on the Android 12 (API 31) ART harness with the final APK; layoutlib (Android 14 text and view
  code on the JVM) renders of the Material 3 theme and of Telugu text with six fonts. Results in `v1.8.4-verification.md`.
- No device run by the developer of this fork. Android 15 / 16 KB-page devices: NOT TESTED. Play upload of an AAB: NOT TESTED
  (the AAB's JAR signature uses SHA-1 digests, see the verification file).

## v1.8.5 (22-23 Oct 2026)
- The IDE builds with AGP 8.12 / compileSdk 34. Projects: D8/R8 8.11.18 with core library desugaring, bundletool 1.18.3,
  aapt2 2.20 (android-16.0.0_r4) for all four ABIs, Material 3 widgets. Full Run build of fixtures 901-912, Export AAB of
  908/909/910/911/912 and Export to Android Studio of 902/908/911 on the Android 12 (API 31) ART harness with the final APK;
  L8 and D8 desugaring failures forced on the harness; layoutlib renders of the generated Material 3 widgets on light and
  night device settings. Results in `v1.8.5-verification.md`.
- No device run by the developer of this fork. Android 15 / 16 KB-page devices and a Play upload of an AAB: NOT TESTED.
  The AAB's JAR signature now verifies with JDK 17's jarsigner (SHA-256).

## v1.8.6 (23 Oct 2026)
- Generated Material 3 apps: colour roles from the project colour, DayNight for new projects, dynamic colour opt-in,
  tinted pill buttons, 8dp outlined fields, label measure fix. Run build of fixtures 901-913, Export AAB of 908-913 and
  Export to Android Studio of 902/908/911/913 on the Android 12 (API 31) ART harness with the final APK; layoutlib renders
  of fixture 913's widgets (light and night), of the outlined field label (font scale 1.0/1.3, bold text) and of the
  Build Settings sheet. Results in `v1.8.6-verification.md`.
- No device run by the developer of this fork; no Android emulator (no hardware virtualisation on the build machine).
  Dynamic colour needs Android 12+ with a wallpaper: NOT TESTED. Android 15 / 16 KB-page devices, Play upload: NOT TESTED.

## v1.8.7 (23 Oct 2026)
- New Project screen; new projects get AppCompat on, so Material 3 applies to projects made on the phone. Projects made by
  the screen's own code (`NewProjectSetup.create`: fixtures 914-918, one per template) and the regression fixtures
  901-913 built on the Android 12 (API 31) ART harness with the final APK; layoutlib renders of the New Project screen,
  of the five generated template apps (light and night) and of an empty VideoView in the owner's layout. Results in
  `v1.8.7-verification.md`.
- The New Project screen itself (an Activity), the design canvas VideoView and the template apps on a phone: NOT TESTED
  here (no device, no emulator).

## v1.8.8 (24 Oct 2026)
- Java editor (generated Java back to blocks): `JavaEditSession` / `JavaToBlocks` ran on the Android 12 (API 31) ART
  harness with the final APK's classes: fixture 919's edit series (stored, refused, regenerated and compared, then built)
  and an unchanged open + save of every suite project's activities. Library Resolver: POM resolution and install of
  Retrofit 2.9.0 + converter-gson (fixture 920, POMs and archives from a cache downloaded from Maven Central; the live
  repositories were read by `tools/jvm-tests/MavenResolverTest` on JDK 17), built with the built-in OkHttp and Gson.
  Export to Android Studio of that project (libraries by Maven coordinate, and as app/libs files) built with Gradle.
  Regression fixtures 901-918 built again. Results in `v1.8.8-verification.md`.
- The Java editor, Library Resolver and Code tab screens (Activities, sora-editor), Maven Central search and downloads on a
  phone's network, Dx on Android 7.1 and older (minApi21 build): NOT TESTED here (no device, no emulator). Layouts
  rendered with layoutlib.

## v1.8.9 (25 Oct 2026)
- Java statements to blocks (`StatementBlocks`, `JavaToBlocks.chainFor`): fixture 919's edit series (54 checks, then a
  Run build) and an unchanged open + save of all 21 suite projects on the Android 12 (API 31) ART harness with the final
  APK's classes. Automatic library imports (`LibraryImports`): fixture 922 (ESCPOS local library, code without import
  blocks) built; 924 the same on a fresh install (auto-fix adds the imports on that first build); ambiguity cases on JDK
  17. Library info (`LibraryInfo`) read on ART. Maven Central field search and the JitPack metadata lookup run live from
  this workspace. MaterialCardView / MaterialToolbar layouts (908, 915) built; 915 rendered with layoutlib, light and
  night. Regression fixtures 901-920 built again. Results in `v1.8.9-verification.md`.
- The Library Resolver's live search, (i) dialog and Copy import, the Project Configuration dialog and its Convert to
  Material 3 action, the Java editor screen: NOT TESTED here (no device, no emulator).

## v1.9.0 (1 Nov 2026)
- Java editor registers variables; the logic editor's source sheet in Material 3 colours with Edit / Apply; Run build cache
  (R classes, compiled resources); Target device (manifest for Wear OS / Android TV, design canvas sizes); Material Symbols
  in the icon screen; projects compile against android-37.0; D8/R8 8.13.25. Fixtures 901, 907, 908, 911, 919, 920, 922,
  925-928 built on the Android 12 (API 31) ART harness with the release APK's classes (926 cold, warm and cache off,
  compared class by class), Export AAB of 928, Export to Android Studio of 908 / 920 / 922 built with Gradle; layoutlib
  renders of the source sheet, the Target device row and the symbols. Results in `v1.9.0-verification.md`.
- The source sheet, the design canvas viewports and Device menu, the icon screen and Project Configuration (Activities and
  dialogs), a generated app on a watch or a TV, and the build time on a phone: NOT TESTED here (no device, no emulator).

## v1.9.4 (2 Nov 2026)
- Permission blocks and events (SketchPermission), WebView blocks and download events (SketchWeb), safe int converter.
  Fixtures 931 (web), 932 (perm), 933 (perm without AppCompat) and 919 built on the Android 12 (API 31) ART harness with
  the release APK's classes; SketchPermission's group table run there for API 23-37 x targets 29-35 (h.CallPerm) and
  SketchWeb's MIME filter / desktop user agent (h.CallWeb); every class of the built apps linked (h.LoadAll); Export AAB
  of 931 / 932 and Export to Android Studio of 931 / 932 built with Gradle. Results in `v1.9.4-verification.md`.
- The permission dialogs, the download manager, the file picker and the desktop page on a phone, the logic editor's new
  palette rows, drop-down and events: NOT TESTED here (no device, no emulator). Which permissions a generated app gets on a
  given Android version is decided at run time from the table above; that it asks correctly on Android 6-17 is not
  proven by a compile.

## v1.9.5 (6 Nov 2026)
- Material 3 for every AppCompat project, progress indicators, Material 3 button styles, Permission drawer category and
  searchable picker, WebView back / settings / downloads. Fixtures 931, 932, 902 (old project now Material 3), 908 and
  the release suite on the Android 12 (API 31) ART harness with the release APK's classes; h.CallWeb / h.CallPerm on the
  built apps; layoutlib renders of the new tags under 931's generated DayNight theme. Results in `v1.9.5-verification.md`.
- The drawer category and picker dialog, the Library Manager / New Project rows, back navigation, downloads and the
  WebView settings on a phone: NOT TESTED here (no device, no emulator).

## v1.9.6 (7 Nov 2026)
- SketchWeb from a resource template: download names without ".bin", downloadFile without a WebView, image long press,
  ad block (Android 8+ only), pop-up block, mixed content, Google search, history, user agent; Select-widget permission
  picker; block guide. Fixture 931 (all new blocks) built on the Android 12 (API 31) ART harness with the release APK's
  classes; h.CallWeb on the built app; both helper variants compiled with javac -source 8 against android-37 (+ Material
  / AppCompat / fragment jars for the AppCompat variant); layoutlib renders of the picker and guide. Results in
  `v1.9.6-verification.md`.
- Ad block below Android 8 (API 26): does nothing by design (the WebView's client can't be read there).
- The picker, the guide (tap on a drawer block), the image long press, pop-ups, ad blocking and downloads on real pages
  and a phone: NOT TESTED here (no device, no emulator, no network page run).

## v1.9.7 (10 Nov 2026)
- HEAD-only download probe, library cache rename, two-layer ad blocker with Back over ad hosts, download-type slot,
  block shapes in the guide. Fixture 931 and the release suite on the Android 12 (API 31) ART harness with the release
  APK's classes; h.CallWeb on the built app; both helper variants compiled with javac -source 8 against android-37;
  layoutlib renders of the guide (command, boolean and value shapes) and the download-type picker. Results in
  `v1.9.7-verification.md`.
- Ad blocking (network and style sheet) and the Back step-over: Android 8+ (API 26) only, by design.
- On a phone or a real page: NOT TESTED here (no device, no emulator): ad blocking, hidden ad boxes, Back, downloads
  and the HEAD request against a server, the type dialog, the guide and its animation in the logic editor.

## v1.9.7.1 (11 Nov 2026)
- Audit pass with small fixes (deeper orange under the white button labels and selected pills, storage permissions
  capped at Android 12L for target 33+, network security configuration, camera feature not required, lint errors of
  exported projects). Eleven fixture builds (903, 907,
  908, 913, 919, 920, 922, 931, 932, 933 and 908's AAB), the open / save lane on ten projects, h.CallWeb and h.CallPerm
  on the Android 12 (API 31) ART harness with the final APK's classes; fixture 908's export built and linted with
  Gradle 9.8.2 / AGP 9.5.0; layoutlib renders of the buttons and the guide. Results in
  `v1.9.7.1-toolchain-m3-play-audit.md`.
- On a phone: NOT TESTED here (no device, no emulator): the deeper orange on the IDE's screens, generated apps on
  Android 13 to 17 (storage tags, cleartext through the configuration file), a Play Console upload, Play's device
  filter with the camera tag.


## v1.9.8 (12 Nov 2026)

- Built-in library cache: ART API 31 harness with the release APK: damaged cache, in-place update and files vanishing
  mid-build repaired (fixture 940, `cachetest`). The update path itself (installing v1.9.8 over v1.9.7.1 on a phone, the
  owner's video project) is **not tested**: it needs the phone.
- GitHub sign-in: Android 6.0+ (Android Keystore AES-GCM key); on the minApi26 build that is every supported phone. Needs
  "Enable Device Flow" on the owner's OAuth app (`Ov23liRZYoX7Y9YTJmfJ`). Device Flow and the REST calls ran on JVM 17
  against a fake GitHub (ART here can't open sockets); the token store's encryption ran on ART with a software key; the
  Keystore key, the Custom Tab, the clipboard and the real github.com / api.github.com are **not tested** (phone only).
- Cloud backup: real `.swb` backup and restore of fixture 940 through the app's classes on ART; upload / history /
  download against the fake GitHub on the JVM; GitHub itself **not tested**.
- `config/app-control.json`: parsing and the notice decision on ART; the startup fetch from raw.githubusercontent.com and
  the dialogs on the main screen **not tested** (phone only).

## v1.9.9 (12 Nov 2026)

- GitHub sign-in polling: on JVM 17 against a fake GitHub, a dropped connection and an HTTP 502 during the wait no longer
  end the sign-in. What Android 15 does to the app while Chrome's Custom Tab is in front (network cut, cached-app
  freezer), whether Chrome honours the keep-alive extra, whether `finishActivity` closes Chrome's Custom Tab (opened
  for a result) and whether Android lets the fallback start the screen from the background are **not tested** (phone
  only); the last fallback (an immediate check when the user comes back) is the same code path the JVM test runs.
- Device-bound session: the AES-GCM associated data and every mismatch case ran on ART API 31 with a software key and
  a stand-in for ANDROID_ID + certificate; `Settings.Secure.ANDROID_ID`, `GET_SIGNING_CERTIFICATES` (API 28+) /
  `GET_SIGNATURES` (26-27) and the Keystore key are **not tested** (phone only). ANDROID_ID is per app-signing key, user
  and device since Android 8, and changes after a factory reset: then the user signs in again.
- Sign-in gate: the decision rules ran on ART; the screens it opens and closes (main screen, new project, open project,
  Run, export, restore) are Activities and **not run** here (review only). Off unless `config/app-control.json` says
  `"require_login": true` (the repository keeps false).

## v2.0.0 (13 Nov 2026)

- In-app GitHub sign-in: needs Android System WebView (any Android the IDE supports; missing or switched off: a line,
  and a required sign-in is lifted for the run). GitHub's real pages, its sign-in options inside a WebView (password and
  2FA codes are expected to work; passkeys and "Continue with Google" are not offered inside apps by those providers),
  the code fill on the live page and the keyboard in the window are **not tested** (phone only). The fill logic ran in
  jsdom against stand-ins of the page; the allowed-page rule on ART API 31.
- Drawer account card, project Back up / Restore choices, Import from GitHub sheet: Activities and dialogs, **not run**
  here (review only); the drawer card and the sign-in window rendered with layoutlib (Android 14 view code).
- CloudSync / GitHubImport network parts: JVM 17 against a fake GitHub; `BackupFactory` backup and restore of a real
  project on ART (v1.9.8 checks, unchanged).

## v2.0.1 (13 Nov 2026)

- Sign-in window: new-window links, the refused-redirect recovery, the slow / stalled lines, GitHub's 429 page pause and
  the renderer-crash recovery (`onRenderProcessGone`, Android 8+ only; below, Android ends the app as before) are
  WebView behaviour: **not run** here (no WebView, no GitHub pages); review only. The window's views rendered with
  layoutlib (Android 14 view code) at 393dp and 320dp.
- "Sign in via browser": a Custom Tab by intent extras (Chrome, Samsung Internet, Firefox, Edge take them; other
  browsers open a normal page). The check on return (`onWindowFocusChanged`) is **not run**; it only asks GitHub sooner,
  waiting goes on regardless (v1.9.9 polling until the code expires).
- GitHub API retries, Retry-After and the rate-limit pause: JVM 17 against a fake GitHub (the same HttpURLConnection API;
  on Android the platform's OkHttp-based implementation); ART can't open sockets here.
- Back up / Restore sheets: dialogs, **not run** here (review); their views rendered with layoutlib. The .swb with both
  boxes and its restore (libraries copied only when missing, custom blocks restored) ran on ART API 31.

## v2.0.2 (14 Nov 2026)

- Sign-in window: the move from GitHub's home feed / dashboard to the code page, the Google / Apple interception
  (`shouldOverrideUrlLoading`, `onPageStarted`, the injected `SOCIAL_SCRIPT`) and the Custom Tab closed with
  `finishActivity(7311)` are WebView / browser behaviour: **not run** here (no WebView, no GitHub pages, no browser); the
  script ran in Node 22 + jsdom against copies of GitHub's markup. Whether a browser's tab closes on `finishActivity`
  depends on the browser (Chrome's Custom Tab activity is in the app's task; a browser started as its own task stays and
  the window still closes in the app).
- Progress sheets for Back up to GitHub and GitHub import, the share button on project cards, the import guide, the
  drawer marquee: Activities and dialogs, **not run** here (review); their views rendered with layoutlib (Android 14 view
  code). The upload / download byte progress ran on JVM 17 against a fake GitHub.
- GitHub component in generated apps: fixture 934 compiled, dexed and packaged on ART API 31 with min SDK 21; its helper
  compiles as Java 7 against android-26 and with ECJ 3.26 `-1.7`; the helper's pure functions ran on ART API 31 from the
  built app (CallGitHub). Network calls of a generated app were **not run** (ART here can't open sockets). GitHub needs
  TLS 1.2: Android 5.0+ only, unless an app switches TLS 1.2 on itself on Android 4.4 (min SDK 19 projects).

## v2.0.3 (15 Nov 2026)

- Session: TokenStore (bindings tried with "?" parts, compare-and-set re-seal, nothing deleted) ran on ART API 31 with a
  software AES key standing in for the Android Keystore; the Keystore itself (Android 6.0+, StrongBox / TEE behaviour,
  key loss after a lock-screen change) is **not run** here. GitHub's 401 handling ran on JVM 17 against a fake GitHub.
- Sign-in window: the early device-page load, the wait for it, the reload after a failed load and "never fill an error
  page" are WebView behaviour: **not run** here (review only). FLAG_SECURE is not set anywhere in the app (source
  search); the black recents card is Android's snapshot of the browser / WebView task.
- Backups in parts, the parts list, deletions in the same commit, history, link imports, Public / Private (by repository
  number, renames, a copy made private on github.com), the share link: JVM 17 against a fake GitHub that follows GitHub's
  documented answers (including 301 at a renamed repository's old name). The raw blob media type
  (`Accept: application/vnd.github.raw` on `/git/blobs/{sha}`) was checked once against the real API (a text and a PNG
  blob, byte-exact). A large project uploaded over a phone's mobile network is **not run**.
- Job queue, backup after save, the change check, the restore that drops `github_backup.json`: ART API 31 (GitHubTest);
  DesignActivity's save paths calling `projectSaved` are Activities: **not run** here.
- Drawer card, project-card pills, the GitHub blocks guide buttons: rendered with layoutlib (Android 14 view code,
  `V203Test`); the screens themselves are **not run**.
- "GitHub API Demo": created by `GitHubSample.create` and built on ART API 31 (fixture 935, min SDK 21); its GitHub calls
  in a generated app are **not run** (ART here can't open sockets).

## v2.0.4 (16 Nov 2026)

- Per-project repositories, releases, raw asset uploads, parts, 5 versions with a Standard pin, the APK kept on a same-tag
  backup, Public / Private PATCH, topics and description, README / CHANGELOG through the contents API, discovery,
  signed-out reads of public repositories, the asset redirect without the token, Cancel, 401-once and dropped uploads:
  JVM 17 against a fake GitHub that follows GitHub's documented REST answers (`GitHubClientTest`, 104 checks). The real
  GitHub API (uploads.github.com, the release asset redirect host) is **not run** from here; a phone's mobile network is
  **not run**.
- Foreground service (`dataSync`, Android 14+ type rules, Android 15's 6-hour dataSync limit and `onTimeout`, start
  refused in the background on Android 12+, POST_NOTIFICATIONS on 13+): code and two review passes only; services and
  notifications are **not run** here (no Android framework on the ART harness, no emulator).
- Deep links: the link parser ran on ART API 31 (`GitHubLinkActivity.linkOf`); the intent filters and Android 12+
  "Open by default" (unverified github.com links open in the browser until the user adds them) are **not run**.
- Change analyzer: snapshot, comparison, notes, CHANGELOG, README, topics ran on ART API 31 on a fixture project
  (GitHubTest).
- Restore projects and Publish to GitHub screens: their own code rendered with layoutlib (Android 14 view code) on a
  window-less stand-in base with sample data (`V204Test`); the Activities on a phone are **not run**.
- Generated GitHub component (`SketchGitHub`): compiled for min SDK 21 in fixtures 934 / 935 on ART API 31 (16 steps);
  its pure helpers (`name`, `size`, `fileSummary`, `releaseSummary`, `describe`, the 404 explanation) ran on ART
  (CallGitHub 23/23); its network calls, `showList` and downloads in a generated app are **not run** (ART here can't
  open sockets).

## v2.0.5 (16 Nov 2026)

- Queue pause / resume of automatic backups, watchdog (stall, abandon, new worker), refused sign-in fast path, failure
  advice: ART API 31 (GitHubTest with a test runner instead of the network). Real transfers on a phone are **not run**.
- Checkpoint resume (draft reused, parts already on GitHub skipped, byte-for-byte download), 8 MiB parts: JVM 17 against
  the fake GitHub (`GitHubClientTest`). The real GitHub API is **not run** from here.
- POST_NOTIFICATIONS request (Android 13+), the notification settings shortcut, the keyboard on the new text fields,
  the clipboard Paste pill, the APK installer hand-off from the repository viewer: code and review only; **not run**
  (no Android framework on the harness, no emulator).
- Public details, Restore projects (Paste box, carousel), repository viewer, drawer card, progress sheet, Demo row:
  their own code rendered with layoutlib (Android 14 view code) at font scale 1.0 and 1.3 (`V205Test`,
  `V205LargeFontTest`); the Activities on a phone are **not run**.
- 64-character project names: `ProjectNameValidator.valid` on ART API 31; the project settings screens themselves are
  **not run**.

## v2.1.0 (20-21 Nov 2026)

- Backup lanes (two tap lanes, an automatic lane, imports), the combined notification text, the requeue of a paused
  job, the watchdog per lane: ART API 31 (GitHubTest with a test runner instead of the network). Several real transfers
  at once on a phone are **not run**.
- `GitHubHttp.quick` (one try, the given timeout), the 401 asked twice, the single-device mark (read / write / sha
  conflict / decide), Play Store search / store page / publish, GitHub GraphQL Discussions, the updater's host rule:
  JVM 17 against a local fake GitHub (`V210ClientTest`). The real GitHub API (search by topic, Discussions, contents
  writes) is **not run** from here.
- The Honey-Drop bar (drawing at chosen moments of a tap), Home without drawer / FAB, Restore tabs, Settings, Play Store,
  Community, the viewer's saved page with the timeout line: layoutlib (Android 14 view code) from their own code on a
  window-less stand-in base (`V210Test`, `V210LargeFontTest` at font scale 1.3). The animation running, the droplet
  sound (SoundPool, ringer mode), back stacks and the close guard as Activities, the startup gate's timing, the
  in-app updater (download on a phone, "Install unknown apps", Android's installer through the FileProvider's
  cache-path) and the single-device sign-out on a second phone are **not run**.


## v2.1.1 (21 Nov 2026)

- The default launcher icon of apps without an own icon (template `assets/resource/600/res.zip`): a 144 px PNG in
  `drawable-xhdpi`, like the stock one; Android scales it for every density. Checked: the APK's template holds it
  (byte compare). How launchers on Android 8-17 mask a legacy (non-adaptive) round icon is **not run**.
- Project icons, publish with icon / pictures / version line / stats post, reactions, search, creator page, the
  Community feed: JVM 17 against a local fake GitHub (`V211ClientTest`); icons, version lines, staging, the Play Store
  job's 401 wait, resume and account rule: ART API 31 (GitHubTest). GitHub's real reactions, Discussions and search API
  are **not run** from here.
- `android:dataExtractionRules` (read by Android 12+) and `android:fullBackupContent` (Android 6-11): present in the
  manifest (aapt2); an actual backup / restore or phone transfer is **not run**.
- The bar's glass drop, crater, splash and waves: layoutlib at 10 moments of a tap; the running animation on a phone,
  SoundPool with the new 44.1 kHz WAV and the ringer-mode check are **not run**.

## v2.1.2 (21 Nov 2026)

- Tabs kept behind Home (`FLAG_ACTIVITY_REORDER_TO_FRONT`, `moveTaskToBack`): framework behaviour on Android 8-17; not run
  here (no Activity runs in the harness). How long Android keeps a stopped tab before it re-creates it depends on the phone's
  memory.
- The e-mail / two-factor code helper: the fill script ran in jsdom against stand-ins of GitHub's pages; GitHub's real pages,
  the clipboard (Android 10+ reads it only while the app is in front; 13+ shows "pasted") and opening Gmail are **not run**.
- The update notification (`UpdateNotice`, POST_NOTIFICATIONS on 13+, a FileProvider install intent from a notification):
  **not run**. The card and the sheet's buttons: layoutlib.
- `SingleDeviceGuard`'s device key uses ANDROID_ID, which Android 8+ scopes to the app's signing key, the user and the phone
  (the same after a reinstall with the same key; another Android user or a work profile has another).


## v2.1.3 (22 Nov 2026)

- The glass notification card (RemoteViews with `DecoratedCustomViewStyle`, Android 7+; the IDE needs 8+): applied with
  Android's own `RemoteViews.apply` in layoutlib (Android 14's code, a factory-free inflater as the shade uses); the shade of
  a real phone (Android 12+ draws its own header and actions around it; light / dark system theme) is **not run**.
- Parallel part uploads (4 connections to uploads.github.com) and the automatic retries: run against a fake GitHub on the
  desktop JVM and the queue on ART; real networks, Android 15's background network limits and battery managers are **not
  run**. `ConnectivityManager.getActiveNetwork` (API 23+) decides "network back"; unknown = online.
- Follow uses the `user:follow` OAuth scope: sign-ins from v2.1.3 ask GitHub for it (GitHub shows it on its authorization
  page); older tokens get 404 / 403 and the page asks for Sign in again. Not run against github.com here.
- Tab fades via `overridePendingTransition` (deprecated in API 34, still applied on Android 14-17); not run on a phone.

## v2.1.4 (22 Nov 2026)

- Codes from e-mail notifications (`OtpNotifications`, a NotificationListenerService): off until the user grants Android's
  Notification access. Android 13+ blocks that switch for apps installed from a file ("Restricted setting") until App info
  → ⋮ → Allow restricted settings; Android 15 keeps that rule. `requestUnbind` / `requestRebind` (API 24+). The detail
  settings page (`ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS`) is API 30+, older phones get the list. **Not run** on a
  phone; Gmail's notification text (whether the code is in it) depends on Gmail's version and the e-mail.
- Clipboard on focus: Android 10+ lets only the focused app read the clipboard (the window has focus when it reads);
  Android 12+ shows "pasted from your clipboard". `ClipDescription.getTimestamp` (API 26). Not run on a phone.
- The page reader (`PROBE_SCRIPT`) runs in the app's WebView on GitHub's pages; checked in jsdom against stand-ins of
  GitHub's pages; GitHub's real "Confirm access" markup is **not** checked here (the build machine can't open github.com's
  sign-in pages).
- Country names from `Locale.getISOCountries` / `getDisplayCountry(Locale.ENGLISH)` (ICU on Android): checked on the ART
  harness (API 31).

## v2.1.5 (23-28 Nov 2026)

- Country: `TelephonyManager.getSimCountryIso` / `getNetworkCountryIso` need no permission (a phone without telephony gives
  null, then the locale's region). Not run on a phone; on the ART harness and in layoutlib the telephony service is absent
  (layoutlib asserts: the render copy skips it).
- Followed creators' notices: `FollowWatch` is a JobService (API 21+), periodic 4 h with any network, not persisted (no
  RECEIVE_BOOT_COMPLETED: after a reboot it runs again once the app has been opened). Android may defer it (Doze, app
  standby buckets; a rarely used app can run it much less often). Android 13+: POST_NOTIFICATIONS (declared since
  v2.0.4) asked at a Follow. **Not run** on a phone.
- Clipboard listener: Android 10+ calls `OnPrimaryClipChangedListener` only for the app in front; Gmail's notification
  "Copy code" from the pulled-down shade is read when the window gets its focus back (the shade takes the focus). Android 12+
  shows "pasted from your clipboard" when the clip is read. Not run on a phone.
- GitHub Mobile can't be answered from another app: GitHub sends the request only to its own app (push to GitHub Mobile).
  The page reader found its words on a stand-in page in jsdom; GitHub's real page isn't checked here.
- Generated apps: `SketchJson` uses only org.json calls present since API 1 (no `JSONArray.remove`, API 19); compiled with
  ECJ for fixture 936 (min SDK 21) and on the host for android-37; ran on the ART harness (API 31) with Android's own
  org.json (JSONCALL). Android's JSON reader is lenient (unquoted keys, single quotes); `isValid` follows it.

## v2.1.6 (28 Nov 2026)

- Non-debuggable APK (debug buildType `debuggable false`): installs over v2.1.5 (same key; the debuggable flag is not part
  of the update check). Not run on a phone; the ART suite ran on the final APK.
- `SignatureGuard`: `PackageManager.GET_SIGNING_CERTIFICATES` / `SigningInfo` (API 28+), `GET_SIGNATURES` on API 26-27.
  Unreadable = allowed. Not run on a phone (the harness has no PackageManager: the guard reads nothing there, so every
  harness run is "not read").
- Sign-in window after a refusal: `Application.ActivityLifecycleCallbacks` (API 14+). Not run on a phone.
- Code length from the page: `HTMLInputElement.maxLength` / `minLength` (-1 when absent), the `pattern` attribute; checked in
  jsdom on stand-ins of GitHub's pages, not on GitHub's real pages.
- `FollowWatch.clearNotices`: `NotificationManager.getActiveNotifications` (API 23+).
- Demo app (fixture 937): min SDK 21, target 37, INTERNET only; `SketchJson` + `SketchGitHub` as before (org.json,
  HttpURLConnection).


## v2.1.7 (29 Nov 2026)

- Key rotation: apksigner verify shows the test key for API 26-27 (v2) and the private key for API 28-36 (v3 with the
  lineage). Installing over v2.1.6 relies on the platform's v3 rotation support (API 28+) and on v2 (26-27). **Not run on
  a phone** (no device or emulator here): the owner's first install over v2.1.6 is the check; app-control keeps the update
  optional until then.
- SignatureGuard / TokenStore: `SigningInfo.getApkContentsSigners` / `getSigningCertificateHistory` (API 28),
  `GET_SIGNATURES` below (the v2 signer). Not run on a phone; the harness has no PackageManager.
- App Links for aitechapp.in: Android 12+ verifies per host (after the owner uploads assetlinks.json); Android 11 and
  older verify all hosts of the app's https filters together, and github.com can't verify, so there the link opens a
  chooser (or the browser).
- YouTube / WhatsApp hand-off: `Intent.setPackage("com.google.android.youtube" / "com.whatsapp")`, the browser when not
  installed. Not run on a phone.
- Users counter: HttpURLConnection to the owner's https endpoint; nothing until consent and an `analytics_url`.

## v2.1.8 (29 Nov 2026)

- Token renewal: only for a sign-in GitHub gave an expiring token (the OAuth app's expiring-tokens option). Ran on the
  API 31 ART runtime with a software key and GitHub's answers stubbed (GITHUBTEST) and the refresh request against a
  fake GitHub on the JVM (GITHUBCLIENT). **Not run against github.com** (this session's proxy refuses
  github.com/login/*) and not on a phone: the Settings card's "sign-in doesn't expire" / "8-hour sign-in, renewed by
  itself" line shows on the owner's phone which case applies.
- Users counter: one HttpURLConnection GET that follows GitHub's https redirect to its asset host; stats.json read from
  raw.githubusercontent.com. Not run on a phone; the workflows run only on GitHub (not run here).
- Welcome sheet and gate words: layoutlib renders (Android 14 view code), 393 dp and 360 dp at font 1.3. Not run on a phone.
