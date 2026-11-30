# Sketchware AI

![App Users](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsmartapps000-hub%2FSketchwareAI%2Fgh-pages%2Fstats.json&query=%24.total_users&label=Total%20App%20Users&color=F4511E)
![APK downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fsmartapps000-hub%2FSketchwareAI%2Fgh-pages%2Fstats.json&query=%24.latest_apk_downloads&label=Latest%20APK%20downloads&color=C64F14)

A fork of **Sketchware Pro v6.4.0-rc05** (package `com.sketchware.ai`) for building Android apps from blocks on a phone.
Current release: **v2.1.8** (versionCode 215), download: https://is.gd/SketchwareAI (always the newest release's APK;
fallback https://tinyurl.com/sketchware-ai-download). Maintained by AiTechApps. Not affiliated with Sketchware
(besome) or with the Sketchware Pro team.

## Licence status (read this first)

- **This project is not open source.** It is built on Sketchware Pro, which its own [LICENSE](LICENSE) calls
  *source-available, not open-source*: most of its code is decompiled from the original Sketchware app, and the licence
  allows forks for personal use. Every file this fork inherits keeps that status.
- **GPL-3.0 parts** (as stated in the upstream LICENSE): the `kotlinc` module, taken from
  [CodeAssist](https://github.com/tyron12233/CodeAssist), and the `minApi26` build flavour, a derivative of it.
  The APK this fork ships is the `minApi26` flavour, so those parts are GPL-3.0.
- **Third-party components** (AOSP aapt2 and libraries, R8/D8, desugar_jdk_libs, bundletool, apksig, ECJ, kotlinc,
  fonts, and the libraries generated apps can use) keep their own licences: Apache-2.0, BSD-3-Clause, EPL-2.0,
  GPL-2.0 with Classpath Exception, OFL-1.1 and others. Each one is listed in [CREDITS.md](CREDITS.md).
- **The code this fork added** (`com.sketchware.ai.*`, `tools/`, `engineering/` and its changes to upstream files) is
  licensed by its author, AiTechApps, under the **GPL-3.0** ([COPYING](COPYING)). That covers only this fork's own
  work: upstream files keep upstream's terms, so the repository as a whole is still not open source.

This is a summary of what the files say, not legal advice.

## What "AI" means here

The name is the product name. **There is no AI model, LLM or cloud service in the app or in its builds.** The build
auto-fix and Build Doctor are rule-based and run offline on the phone. Network is used to download Maven libraries
(Google Maven, Maven Central, JitPack), for GitHub sign-in and cloud backup when the user uses them (github.com,
api.github.com), and since v1.9.8 for one read of `config/app-control.json` at start (raw.githubusercontent.com; the app
version goes in the User-Agent; offline, the last copy is used and nothing else happens).

## Shipped (v1.0 – v2.1.8)

Everything in this section is in the released APK and was exercised as described under *How it is tested*.

| Area | What it does | Since |
|---|---|---|
| On-phone toolchain | aapt2 2.20 built from AOSP `android-16.0.0_r4`, static, for arm64-v8a, armeabi-v7a, x86_64, x86, 16 KB-aligned | v1.0 (64-bit), v1.8.4 (all ABIs), v1.8.5 (android-16) |
| | Projects compile against the bundled Android 17 (API 37) `android.jar` (platform android-37.0); ECJ 3.26 (Java 7 to 11) | v1.8.4 (API 34), v1.9.0 (API 37) |
| | D8 / R8 8.13.25 with core library desugaring (`desugar_jdk_libs_nio` 2.1.5): `java.time`, streams and `java.nio.file` on older Android versions. If that step fails, the build continues without it and says so | v1.8.5, v1.9.0 (8.13.25) |
| | Embedded Kotlin compiler 1.7.10; bundletool 1.18.3 (AAB export, 16 KB page alignment for native libraries) | upstream / v1.8.5 |
| Build repair (offline, rule-based) | Unreachable code, missing imports, missing or broken libraries (restore, exact Maven download), damaged PNGs, missing images. Repairs never move a line. Repairs inside *add source directly* blocks can be stored back into the block | v1.7.0 – v1.8.2 |
| Diagnostics | Source map (a compile error points to its block, with *Open block*), build map (time and status per step), Build Doctor diagnosis, build history | v1.8.0 – v1.8.2 |
| New Project screen | Full screen in cards: names with icons, app icon, version; templates (Empty Activity, Material 3 Scaffold, Bottom Navigation, Navigation Drawer, Tabbed ViewPager) written as ordinary views and blocks you can edit; colour presets and a random harmonious set (Material Color Utilities) with a live light/dark preview; Material 3, dark theme and dynamic colour; minimum / target SDK and Java level. Shows the phone's build engine (D8 / R8 on Android 8+) | v1.8.7 |
| New-project defaults | AppCompat and Design on (Material 3 needs it), target API 37, min API 21, D8, Java 11 (core library desugaring and the 16 KB aapt2 are always on), Material 3 theme with dark theme. Existing projects keep their stored settings | v1.2 – v1.8.7 |
| Material 3 | Material 3 AppTheme whose colour roles (containers, tonal surfaces, outlines, tertiary, error) are computed from the project's primary colour with Material Color Utilities; the project's own colours stay exact. Light and dark (follows the phone's dark mode; on for new projects, a Library Manager switch for older ones). Dynamic colour from the wallpaper on Android 12+ as an opt-in switch. Plain Buttons become filled Material 3 buttons (also in a background colour of their own, keeping the pill shape), Switches `MaterialSwitch`, CheckBoxes and RadioButtons their Material versions, plain EditTexts outlined fields with 8dp corners, at least as wide as their label; default text colours follow the theme. Widgets the project's own code treats as framework widgets stay as they are. The design canvas draws the light look with the project's colours | v1.8.4 – v1.8.6 |
| Java editor | Design editor → *Edit Java code* or the Code tab: an activity's generated Java in a code editor. Saving turns the changes back into the project: changed lines inside an event become *add source directly* blocks (only the blocks whose lines changed are replaced; changes inside if/else/loops stay there), new fields custom variables, new imports custom imports, methods written as `public void _name(final String _x, …)` MoreBlocks. What the designer generates itself is refused with its line. Nothing is kept unless the code generated again from the blocks is the code you wrote | v1.8.8 |
| Library Resolver | Replaces the local library manager. Required / All / Updates / Cache tabs; Maven Central search; + Add by Maven coordinate (POMs read like Gradle: parents, BOMs, properties, exclusions, version ranges) or AAR/JAR/ZIP import; libraries Sketchware AI has built in are not downloaded, and a build adds the built-in libraries a local library needs (Retrofit → OkHttp, Gson) | v1.8.8 |
| Export of local libraries | Export to Android Studio includes the project's local libraries: by Maven coordinate in `build.gradle` when known, else as `.jar` / `.aar` files in `app/libs` | v1.8.8 |
| Java statements to blocks | Saving the Java editor turns statements a block writes (setText, setVisible, setEnabled/Clickable/Checked, requestFocus, Toast, setTitle, set/increase/decrease variables, Intent setScreen/putExtra, StartActivity, Finish) into those blocks instead of add-source blocks, when the block generates exactly the typed line; `X.getText().toString()` in a text slot becomes the getText block (v1.8.13); a setHint on a Material 3 outlined field is saved (v1.8.13) | v1.8.9 |
| Library Resolver 2 | Search as you type; `group:artifact` queries Maven Central by field (no HTTP 400) and Google Maven / JitPack by coordinate; `import pkg.*;` added to generated activities for local-library classes the code uses (skipped when it would make a name ambiguous); (i) per library: POM description, licence, project page, manifest permissions, packages, Copy import (offline) | v1.8.9 |
| Library Resolver 3 | One card per library: readable name (POM name, or the artifact made readable) with a version badge, the coordinate, (i), Share (GitHub / project page), Latest / Update, Delete, switched on; long names scroll. Sort A to Z or updates & newest first. + Add also takes a GitHub or JitPack link (newest version JitPack built, or the tag in the link); a com.github version is tried with and without a leading `v`; repositories that redirect (301/302 to another host) are followed; when nothing is found the dialog lists the repositories that didn't answer and why. Progress dialog with the step (POM, archive, D8) and the bytes of the download. Search shows only .aar / .jar libraries (no WebJars, npm, Kotlin/JS or native, BOMs). Jars an .aar bundles in `libs/` (not part of the build) are named after the install, with how to add them. After an update, the old version is listed under *Older versions* instead of offering the same update again | v1.8.11 |
| Library Resolver 4 | Only Google Maven, Maven Central and JitPack (JitPack first for GitHub groups); `repositories.json` is no longer read. Find shows the step and a bar, Cancel stops it, Try again; one failure dialog with Copy log (every request and its answer); without a POM the .aar/.jar is installed alone. Search hides Boost / C++ Prefab packages and server artifacts; archives without Android code are left out in one line. GitHub/Web button opens the browser; green Up to date | v1.8.12 |
| Library Resolver 5 | No popup when an install worked: a Toast, the switch on and a green ✓ Installed on the card; when something needs a word, one line above the list with Copy log; a dialog only when the library itself couldn't be installed. Readable names instead of folder names. The highest version of a library wins: a lower one is never switched on over a higher one, a needed library uses the higher version that is on | v1.8.13 |
| Java editor variables | Saving the Java editor (or Apply in the logic editor's source sheet) turns a local `String` / `double` / `boolean` declaration into a project variable with set blocks (`String name = "x";` → String variable + set block); an assignment to an undeclared name becomes a variable of the type its value shows; other types (int, Intent, library classes) become custom variables with the assignment kept as code. A local whose meaning would change as a field (declared twice, used by a listener opened after it, recursive MoreBlock) stays code, and the save says why | v1.9.0 |
| Java values to blocks | Values in the Java editor (and the source sheet's Apply) become the blocks that write them: Operator (`+ - * / %`, `< > ==`, `&&`, `||`, `!`, true / false), Math (`Math.pow`, `Math.sqrt`, min / max …), text (`String.valueOf`, `.length()`, `.concat`, `.contains`, `.equals`, `.substring`, `.replace`, `.trim` …), List (`add`, `get`, `size`, `contains`, `indexOf`, `clear`), Map (`put`, `get`, `containsKey` …) and widget getters, nested as deep as the code; `Toast.makeText(…, Toast.LENGTH_SHORT).show()` becomes the Toast block. A block is used only when it writes back exactly the typed line; FileUtil lines become File blocks only when the activity already has one (File blocks add storage permissions) | v1.9.1 |
| Material 3 only | Every project with AppCompat gets the Material 3 theme (DayNight unless its Dark theme switch is off) and widgets; the MaterialComponents theme is no longer generated. ProgressBar → LinearProgressIndicator / CircularProgressIndicator; a Button with a Material 3 style in its Custom attributes (`Widget.Material3.Button.TonalButton`, `.OutlinedButton`, `.ElevatedButton`, `.TextButton`) becomes a MaterialButton with that style. Projects without AppCompat keep the framework theme (Project Configuration → Convert) | v1.9.5 |
| Ad blocker 2, download type, block shapes | *block ads* in two layers: listed ad hosts, ad brand words in a host (`adservice.…`) and ad paths for parts of a page, plus a style sheet that hides ad boxes; Back steps over ad-host pages while it is on. *download file* has a **type** slot (Default, Audio, Video, Images, Packages, Documents, or your own ending) that names a file the link and server left without an ending. Before a download only a HEAD request is sent (a one-time link is never spent). The guide sheet draws blocks in their real shape (stacking notch, value slots; pointed true/false and round text blocks) | v1.9.7 |
| Browser blocks | WebView *block ads* (125 ad / tracker domains and their subdomains get an empty answer; Android 8+), *block pop-ups* (a window opens only after a tap, in the same WebView; a file it answers with is downloaded), *mixed content* (COMPATIBILITY = Chrome's rule, NEVER_ALLOW, ALWAYS_ALLOW), *search Google*, *history to list*, *user agent*; File → *download file* (link, folder, name, notify) without a WebView. Download names come from the server, the link (path or a `file=` / `name=` / `title=` parameter) or the MIME type, else the file's first bytes: never `.bin`. A long press on an image offers *Download image*. Tap a web or permission block in the drawer (or *ⓘ guide*) for three steps: where to drop it, what to plug, what you get | v1.9.6 |
| Permission picker | The permission slot's list looks like *Select widget*: dark rounded box, search field, radio bubbles, bold name and grey line; one tap picks and closes | v1.9.6 |
| Self-healing built-in libraries | No reinstall after an update or an interrupted build: a new app version unpacks the built-in libraries again; every build (Run, Export APK, Export AAB) checks the files of the libraries it uses against the app's own archive and unpacks a missing or cut-off one again (through a temporary folder); a step that still fails on such a file has the library unpacked again and the build starts over once. Build Doctor explains it | v1.9.8 |
| GitHub sign-in and cloud backup | Main menu → *GitHub & Cloud Backup* (*Cloud Sync & Account* since v1.9.9): one tap signs in with GitHub (Device Flow: the code is copied and GitHub opens; no password, no client secret in the app; the token encrypted with an Android Keystore key, Android 6+). *Back up a project* uploads its `.swb` to the user's own private repository `SketchwareAI-Projects`; every backup is a commit, any of them restores as a new project | v1.9.8 |
| Release notices | `config/app-control.json` in this repository (read at start, cached): update available (`min_version_code`, `update_url`), a message (`status_message`, `message_url`), a sign-in suggestion (`require_login`). Notices only: nothing locks the app; links only into this repository | v1.9.8 |
| Sign-in that survives the browser | GitHub sign-in keeps checking while Chrome is in front (Android 15 cuts a background app's network) and after Android stopped the app, until the code expires; checks again the moment the user comes back; closes the Chrome tab when GitHub answers (the screen opened it for a result). Errors are one short line; a long press copies the cause | v1.9.9 |
| Cloud Sync & Account | Drawer item and screen in the drawer header's card style: avatar and @username, every project on the phone with *Back up* and *Restore*, backups only on GitHub listed apart; toasts when done (replaced in v2.0.0 by the drawer card and per-project actions) | v1.9.9 |
| Device-bound sign-in | The saved GitHub sign-in (AES-GCM, Android Keystore key) is bound to this phone's Android ID, the app's signing certificate and the GitHub user id: copied app data or a re-signed app is signed out | v1.9.9 |
| Sign-in gate (off) | `"require_login": true` in `config/app-control.json` makes sign-in required at the main screen, new project, opening a project, Run, export and restore (v2.0.0 also: block editor, Library Manager / Resolver, each export button; the file and the token re-checked online every 6 hours); only when the file was read online in that run and sign-in can work on the phone; the repository keeps it `false` until sign-in is confirmed on a phone | v1.9.9 |
| In-app GitHub sign-in | GitHub's own page opens inside the app (no Chrome): the app fills in the code, you sign in and tap Authorize, the window closes and you're signed in. Only github.com opens there; no bridge from the page into the app | v2.0.0 |
| GitHub account card | In the drawer under the Sketchware AI card: "Sign in with GitHub", or your picture, name, @username, primary e-mail and Sign out | v2.0.0 |
| Per-project backup and import | A project's Back up offers "On this phone" or "To GitHub" (that project only); new projects are backed up by themselves when signed in (offline: later); the Restore card offers a .swb file or "Import from GitHub" (your backups, or a GitHub link to a repository, folder or .swb file) | v2.0.0 |
| Design reference | `design/`: the Liquid Glass mockups and token sheet with a map to the app's resources | v2.0.0 |
| Sign-in window, steadier | Two-row header (✕ · GitHub Sign-In · ⟳ Reload, thin orange loading line, the code and a status that is never cut); "Sign in via browser" for Google, Apple or passkey accounts (code copied, GitHub's device page in the browser, checked when you come back); no blank page after a refused redirect; GitHub's "Too many requests" waited out with a countdown; closing the window keeps the code; new-window links stay in the window; a crashed page renderer is replaced (Android 8+) | v2.0.1 |
| Backup and restore sheets | Back up: "Include used Local libraries" / "Include used Custom Blocks", then "Save on phone" or "Back up to GitHub" (the same .swb); Restore: "Restore local .swb file" or "GitHub import project"; a linked backup's local libraries only after asking, marked so builds never switch them on elsewhere by themselves | v2.0.1 |
| GitHub on slow networks | Longer timeouts for 2G/3G, reads tried again after a dropped connection or a passing server error, GitHub's Retry-After and rate limits respected (no requests while a limit lasts; signed-out limits never block the account); your list of GitHub backups shown offline | v2.0.1 |
| GitHub session that stays | Only *Sign out* ends it: backup errors, time-outs, rate limits, GitHub refusing a request and the background check never sign you out; a refused or unreadable sign-in is shown on the drawer card in red with *Sign in again*, and backups wait for it. The sign-in code request uses short time-outs and three tries; GitHub's page opens at once | v2.0.3 |
| Drawer account card, top row | Picture · GitHub + state · Sign out on one row; name, @username, e-mail and "N repositories · checked HH:MM" under it, wrapping instead of being cut or drawn over | v2.0.3 |
| Backups that finish | A queue (a tap goes first, a second tap joins, never stuck at 1%); projects over 4 MiB go up in 4 MiB parts, each checked and sent again on its own; a parts list with the backup's SHA-256; restores join and check the parts. The import list shows the backups saved on the phone at once and refreshes from GitHub | v2.0.3 |
| Back up after saving | Signed in, a project saved in the editor (Save, Save & exit, auto-save on leaving) is backed up silently with its last boxes when its saved files changed (a plain Save at most every 5 minutes); Settings → *Back up to GitHub after saving* | v2.0.3 |
| Public / Private and Share pills | Next to the project's #number after its first GitHub backup: *Public* puts the newest backup in the project's own public repository `SketchwareAI-Public-<name>` (asked first; the backup repository stays private), later backups update it, *Private* makes it private again; *Share* shares that repository's page while public, else the private backup's link. A copy renamed or made private on github.com is followed | v2.0.3 |
| GitHub blocks and sample project | GitHub blocks in #1F6FEB (*has token* #2EA043); the blocks guide opens GitHub's token page and makes the *GitHub API Demo* project (also made once by itself): profile and repository list of a user name through the GitHub component, no token needed | v2.0.3 |
| Backups never wait at 1% | A backup you tap pauses a running automatic one (it goes on afterwards from its parts); the waiting line names the running job; a watchdog stops a job with no progress for 5 minutes; a backup cut off halfway resumes (the packed file kept 7 days, parts already on GitHub skipped, 8 MB parts); every failure says what to do | v2.0.5 |
| Notifications and Sign in again | Android 13+: the progress sheet asks for notifications once, or offers *Turn on* (the app's notification settings); a GitHub 401 explains GitHub's 10-sign-ins-per-app limit, backups wait without new requests, *Sign in again* in the sheet runs the job again | v2.0.5 |
| Repository viewer | *Open on GitHub* (sheet, notification, shared repository links) opens the repository in the app: description, topics, versions with Restore / APK download, README, files, Open in browser, Share | v2.0.5 |
| Public details, carousel, Paste | Public details fields are editable again (Save & update writes description, topics, README, CHANGELOG at once); versions in one row with the ★ pinned one in front, *New* and "+N older versions →"; a Paste pill inside the link box; README with a screen table and MoreBlocks, notes with MoreBlocks / variables / screen parts | v2.0.5 |
| Names, Demo row, drawer card | Project names up to 64 characters; demo projects in their own Demo row; the drawer card keeps "GitHub" and its state whole, @username once, one-line e-mail with copy | v2.0.5 |
| Honey-Drop bar, full-screen tabs | No side menu or floating + button: a glass bottom bar (Home, Create, GitHub, Play Store, Community, Settings) with a falling honey drop, waves and a soft sound (silent when the phone is); each tab a full screen, Back on a tab's first page asks before closing it, Back on Home leaves the app; Settings holds the account card and the old menu's items | v2.1.0 |
| Restore tabs, Paste imports | Restore projects: GitHub \| Demo \| On this phone; demo projects numbered in the Demo tab; compact cards; Paste imports at once | v2.1.0 |
| Parallel backups, viewer timeout, 401 evidence | Up to three backups at once (two for taps, one automatic) and imports beside them, one shared notification; the repository viewer shows its saved page and waits 10 seconds at most; a 401 is asked twice and the note tells when the sign-in was made and last accepted | v2.1.0 |
| Play Store and Community | Public apps with the `sketchwareai-playstore` topic: pictures, Download & Install APK, Import .SWB, demo video, reviews (GitHub Discussions); Publish your app (after asking: public, topic, Discussions, pictures, store page); Community = Sketchware AI's GitHub Discussions | v2.1.0 |
| One phone per account, update gate | The last phone that signed in holds the account (a mark in the private backup repository; another phone signs out at its next check, never on a network error); 3.5 s after start the release file is read: an update downloads in the app, is checked (SHA-256) and installed; a required update hides Later and holds Create; then the sign-in check | v2.1.0 |
| Default app icon, glass bar | An app built without its own icon gets the original round Android icon (same grid, long shadow and robot) in Obsidian glass with an orange grid and a glassy orange shadow; the bottom bar's gold became clear glass: the selected tab sits on a raised glass crest; a tap drops a glass teardrop with micro droplets, a crater, a crown splash and waves across the whole bar, with a new droplet sound | v2.1.1 |
| App icons, Play Store counters, creator pages | Projects' own icons on GitHub (`playstore/icon.png`) and on every card; Play Store search at the top, version lines ("Updated to …", "Re-published … • Update #N"), Downloads / Likes / Shares / Views, What's new, creator pages; the publish form and pictures kept on the phone, publishing in the background with its notification | v2.1.1 |
| Native Community, sign-in resume | Community is a feed built in the app from every repository with Discussions on (kept for offline reading), never a 404 page; a backup or publish stopped by a refused sign-in goes on by itself after Sign in again (same account only); Android backups leave the sign-in out | v2.1.1 |
| Tabs that stay, no close questions, update card | Back on a tab returns to Home without asking and the tab stays as it was (scroll, open page) for the next tap; Home's list and cards read the phone off the main thread; a required update shows a card (version step, why, what's new) and downloads with Hide only (Retry after an error, its own notification) | v2.1.2 |
| Sign-in record, e-mail code helper, honest uploads | Another install of the app on the same phone never signs this phone out; every sign-out is recorded with its reason and the signed-out card says it; on GitHub's e-mailed-code and two-factor pages, Open Gmail and Paste & fill put the copied code into GitHub's own field; uploads show the recent speed and the "sent, GitHub confirming" step; one file up to 25 MB | v2.1.2 |
| Letters in the app, slim cards, bar ends | Projects without an own icon show their two letters in New Project, project settings and the Play Store (the round Android icon is the APK's only); Restore's three tabs share one slim card; a slim Publish row; @creator and the version on separate rows; the bar's crest at Home / Settings grows out of the corner | v2.1.2 |
| Faster backups that resume, glass notifications | Backups from 3 MB go up in 2 MB parts four at a time with the APK; a lost connection is retried by itself (waiting for the network) and goes on from where it stopped; Retry takes the old "Didn't work" notice away; backup, import and update notifications are the app's dark glass card; sizes in decimal MB | v2.1.3 |
| Grouped Restore, Play Store hero, Follow | On this phone and Demo: one card per project with its versions inside, Restore / Open in the title row, ★ Pin; Play Store: Publish in the header, a slim hero (orange title, @creator / version / Follow pills, counters inside), Install APK · .SWB · GitHub · Review in one row, two-line description; Follow / Following (GitHub's follow) | v2.1.3 |
| Update card, faster tabs | "UPDATE AVAILABLE" card with numbered key features and the fixes, glass Later / Update pills; tabs open ~0.3 s sooner with a 150 ms fade; the e-mailed code helper on GitHub's sign-in pages; Gson 2.15.0 | v2.1.3 |
| Sign-in code helper on every GitHub code page | The code bar reads GitHub's page itself (also "Confirm access" and the e-mailed sudo code page): E-mail me a code presses GitHub's own "Send a code via email"; a code copied in Gmail goes in by itself on return; Android 8-14: optional codes from e-mail notifications (the user's Notification access switch); a refusal says whether GitHub ended the very token made at sign-in, with a link to GitHub's security log | v2.1.4 |
| Publish in one line, description from the project, Done to the store | Step 1 = the chosen project with Change, steps 2-3 under it; the description written from the project's screens, buttons, features and permissions; Done opens the store with the app first ("Just published"); What's new drawn from Markdown | v2.1.4 |
| Follow everywhere, creator levels and country | Follow always on the app page with the creator's followers (own app: your followers), Follow on the creator page; ✔ Verified / ★ Trusted / Not verified from the public profile and the store (rules shown); the country with its flag from the GitHub Location | v2.1.4 |
| Country and levels by themselves | The creator's country from the GitHub Location, else the one the store pages carry (chosen on the Publish page: this phone's, another or none, named before publishing); your own page offers "Show … on my store page"; ✔ Verified at 30 days with an app, ★ Trusted at a year with 3 apps, 10 followers or 50 downloads (no name or bio needed) | v2.1.5 |
| Follow like Subscribe | One fixed-size pill: orange Follow → glass ✓ Following with a bounce, kept per account; followers / following lists of any creator; "From creators you follow" first in the store; a notification when a followed creator publishes an app or version to the store (every few hours, after a Follow in the app; Android 13+ asks for notifications at a Follow) | v2.1.5 |
| Sign-in codes from Copy code | A code copied while the sign-in window is open goes in at once; Gmail's notification "Copy code" from the pulled-down shade fills on return; Paste & fill explains the next step and never takes the window's own code; GitHub Mobile's page explained (only that app can answer it) with E-mail me a code | v2.1.5 |
| JSON power pack | 19 blocks: text / number / boolean / part at a path (user.name, items[0].title, items[-1]), has, count, type, valid, pretty; set text / number / boolean / JSON and remove on a String variable; keys and arrays to lists, an object to a map. Generated `SketchJson` on Android's own org.json: no library, no permission | v2.1.5 |
| GitHub + JSON Live Demo | A demo project made by the app, first in Restore projects → Demo: asks api.github.com for a user's profile and repositories and reads / builds JSON with the JSON blocks (get text / number, set, count, array to list, pretty) | v2.1.6 |
| Sign-in after GitHub ends it | When GitHub refuses the saved sign-in, the sign-in window opens by itself once (Home, Settings, GitHub screens; never over the editors) and waiting backups and publishes go on after signing in; "Why? GitHub's security log ›" names the signed-in @account first; the code bar reads how many digits GitHub's field takes and never types a 6-digit code into an 8-digit field | v2.1.6 |
| Follow notifications switch | Settings → Notifications: new apps and versions from creators you follow, on or off per account | v2.1.6 |
| Release checks in the app | The app checks its own signing certificate (another key: no GitHub sign-in, publishing or in-app updates); the token goes only to api.github.com / uploads.github.com over https; updates install only with a matching SHA-256 and come from the GitHub Release first; the APK is not debuggable | v2.1.6 |
| Private release key | Releases are signed with a private key (APK Signature Scheme v3 rotation from the old test key, which still signs the v2 block for Android 8.x): installed versions update in place; on Android 9+ a copy signed by anyone else gets no GitHub sign-in, token use or in-app updates; saved sign-ins stay across the key change | v2.1.7 |
| One free project, then a free sign-in | Signed out: the first own project is free (create, run, export); a second project, the Library Manager, custom components, the JSON / GitHub blocks and imports open a sign-in sheet and go on after signing in; demos never ask; nothing asks offline; the owner can switch it off from app-control (`gate_after_first_project`) | v2.1.7 |
| Tutorials from @aitechapp | Home cards for a new course video (the channel's Sketchware videos while the course is empty), the beginner video on a new install and the update video after an update, each once; "▶ Watch Tutorial" at the JSON blocks' guide, Back up to GitHub, Publish and the AAB export; a "Next step" card with Subscribe after the first export; links in app-control | v2.1.7 |
| Settings: creator & support | "Android 17 · API 37 Ready" banner, the GitHub account, YouTube @aitechapp, the official WhatsApp channel, aitechapp.in, the course, Share Sketchware AI, App Users (opt-in, when the owner's counter is on), the legacy community last; Play Store course banner | v2.1.7 |
| Import links | `https://aitechapp.in/import?url=<GitHub link>` / `?repo=owner/name` and `.swb` files on GitHub open the import in the app (GitHub links only) | v2.1.7 |
| Stays signed in | GitHub's 8-hour sign-in tokens are renewed with their refresh token before they run out and after a 401 (only the public Client ID is sent); "Sign in again" only when GitHub refuses the renewal itself | v2.1.8 |
| Welcome sheet | Once, on the first start with a network: "100% Free GitHub Sign-In" with what it unlocks; Skip for now never asks again during the first project; the gate sheets say "100% Free — Unlock Advanced Features" | v2.1.8 |
| App Users from GitHub | Each phone downloads one public 1-byte file from the repository's `app-stats` release once (nothing else is sent; switch in Settings); `update-stats.yml` publishes `stats.json` and a dashboard on `gh-pages` (scheduled twice an hour, best effort on GitHub's side; a commit only when a count changes) and writes "Total App Users" into the newest release's notes; no server of our own | v2.1.8 |
| Share link from the settings file | Share sends `share_text` / `share_url` from app-control (since 30 Nov: the download short link https://is.gd/SketchwareAI, then the website), never a raw GitHub file link | v2.1.8 |
| Release on push | A push to `main` that changes `config/app-control.json` makes the GitHub Release of its `latest_version_name` (APK from `binaries`), unless it exists | v2.1.8 |
| One GitHub repository per project | Back up to GitHub (and the backup after saving) goes into the project's own private repository `SketchwareAI-<name>`; each app version is a release `v<versionName>-<versionCode>` with the .swb (16 MB parts above that) and the APK built since the last backup; at most 5 versions, the one pinned **★ Standard** never removed; Public / Private is one change on GitHub | v2.0.4 |
| Publish to GitHub | The Private pill opens a screen filled from the project (title, description, topics, README, "What's New & Fixed" from an on-phone comparison with the previous version); Publish Public writes README.md and CHANGELOG.md and makes the repository public; later backups keep those up to date | v2.0.4 |
| Restore projects screen | Full screen: a GitHub link, your project repositories with their versions (Latest, ★ Standard), Restore and Set as Standard, the older backups; the .swb files on the phone. Restored projects are linked to their repository again. Shared github.com project links and `sketchwareai://import` open it | v2.0.4 |
| Progress in a notification | Backups, publishing and imports in a foreground service (dataSync) with a progress notification, Cancel, and Retry / Open on GitHub at the end; the sheet has Hide, Cancel, Open on GitHub | v2.0.4 |
| GitHub component: files, releases, downloads | Blocks list files, list releases, download (app's own Download folder, progress), show in a ListView, readable text; user names with "@" or as links (from inputs and variables); the GitHub API Demo shows a formatted list | v2.0.4 |
| Sign-in lands on the code page | After you sign in on GitHub's page, the window goes from GitHub's home feed or dashboard back to the code page by itself (never during GitHub's "Too many requests" pause, never on a page you went Back to); "Continue with Google / Apple" starts the browser sign-in before a blank page can load (code copied); the browser tab closes when GitHub says yes (browsers that open it in the app's task), the drawer closes and you are on the projects list | v2.0.2 |
| Drawer account card without cuts | "Sign in with GitHub" in full; signed in, name, @username and e-mail scroll sideways when long; Sign out under them | v2.0.2 |
| Live 0-100% progress | Back up to GitHub and GitHub import show a sheet with the percentage, an orange bar and the step ("65% • Uploading to GitHub… 1.3 MB of 2.0 MB"); "Hide" keeps it running (a toast says when it ends); after Home the sheet waits at 100% | v2.0.2 |
| Share link on project cards | After a backup to GitHub a share button sits next to the project's #id: it copies the backup's link and opens Android's share sheet; stored with the project, works offline; shown only for that project and the account that made it (the backup repository is private: the link opens for that account) | v2.0.2 |
| Import guide | ⓘ in Import from GitHub: three steps with diagrams drawn by the app (copy the link with the share button, paste and Import, pick a backup and choose libraries); a repository or folder link lists the backups it holds as rows with Import | v2.0.2 |
| GitHub component for apps | Components → + → GitHub; blocks *set token*, *has token*, *get user*, *list repositories*, *get file*, *upload file*, *run workflow* (drawer category "GitHub"); events *user loaded*, *repositories listed*, *file downloaded*, *file uploaded*, *workflow started*, *error* (GitHub's answer explained: token, permission, rate limit, not found, workflow trigger, no network). A helper file is written into the project (nothing downloaded), INTERNET added; the build warns when a GitHub token is written into the code | v2.0.2 |
| Build Doctor rules | Duplicate classes name both libraries and which to switch off; Material 3 names without the Material library, invalid resource file names, libraries for a newer Java explained; generated manifests get `android:exported="true"` on components with an intent filter and none set (target 31+); storage note for target 33+ | v1.9.8 |
| Project data safety | Restores and new projects take an id with no leftover folders (a damaged project's files are never merged into or deleted); `.swb` entries can't write outside their folder; a failed backup leaves no partial file | v1.9.8 |
| Contrast and Play readiness | Orange buttons and selected pills keep their white label on a deeper orange (#D34115 to #C64F14, 4.6:1); guide blocks keep white on a deeper teal and brown. Generated apps: storage permissions of File blocks declared for Android 12L and older only when the project targets 33+; a network security configuration beside `usesCleartextTraffic`; the camera declared not required when the app asks for CAMERA; exported projects lose eleven Android Studio lint errors | v1.9.7.1 |
| WebView like a browser | Back goes through the pages visited before it closes the screen (an *onBackPressed* event of your own wins); DOM storage, `window.open` and Chrome's mixed-content rule on; downloads take file endings (`.mp3`) or `*`, get the file name from the server, and never hold up the page | v1.9.5 |
| Runtime permissions | Drawer → *Permission* (v1.9.4: Component palette → *Permissions*); the slot opens a searchable list of groups and every Android permission, or a typed name: request a group (Storage/Media, Camera, Microphone, Location, Bluetooth, Notifications, Phone, SMS) or a permission by name, *permission granted*, *permission status* (GRANTED / DENIED / NEVER_ASK_AGAIN). The app asks for what the group means on the phone's Android version (Android 14+: photos, videos and music, partial photo access counts; 13: the three media permissions; older: storage), one dialog at a time. Activity events *When permission granted* / *When permission denied* (with *never ask again*). The manifest gets the group's permissions, with `maxSdkVersion` where newer Android ignores them; the build log lists them | v1.9.4 |
| WebView blocks | *allow downloads* (Android's download manager into Downloads/folder, notification on completion, file types filter), *desktop mode*, *clear cookies and cache*, *enable file upload* (a page's file input opens the file picker); WebView events *download starts* (URL, type, size) and *download completes* (URL, file name, success) | v1.9.4 |
| Safe int → Number | The Java editor turns an `int` local into a Number variable when every use works the same with a decimal number (increments, + and - on itself, comparisons, casts such as `String.valueOf((long)(n))`); otherwise it stays an int variable and the save names the line | v1.9.4 |
| Source sheet | The logic editor's `</>` sheet in Material 3 dark colours (every token at least 5:1 contrast); *Edit* shows the event's code, *Apply* turns it into blocks (same rules as the Java editor) and reopens the event, without leaving the logic editor | v1.9.0 |
| Build cache | Build Settings → *Build cache* (on by default): a Run build reuses the last build's compiled and dexed R classes and the compiled resources (project and local libraries) while they are unchanged. On the test harness a repeat build of a Material 3 project went from 324 s to 36 s with identical output. Exports always build everything | v1.9.0 |
| Target device | Project Configuration → *Target device*: Phone, Foldable, Tablet, Wear OS, Android TV. Wear OS adds the watch feature and standalone meta-data to the manifest; Android TV the leanback feature (not required), the TV launcher and a banner. The design editor's *Device* button previews the screen at foldable 700×840 dp, tablet 1280×800 dp, Wear OS round 227×227 dp or TV 960×540 dp with its Material 3 size class | v1.9.0 |
| Material Symbols | Image Manager → icons: Google's Material Symbols (3,937 icons, Outlined / Rounded / Sharp) next to the 2014 Material icons, added as PNG images in black, grey or white | v1.9.0 |
| Material 3 tags | MaterialCardView (elevated) and MaterialToolbar in Material 3 projects; Project Configuration → *Convert to Material 3 & Modern Stack* for older projects (target 37, min 21, AppCompat, Material 3, D8 + Java 11) | v1.8.9 |
| Code tab | Fourth design editor tab: the project's activities (→ Java editor) and its own Java/Kotlin files; + New class | v1.8.8 |
| Fonts | `SketchFonts`: custom TTF/OTF fonts with room for Telugu (and other) stacked glyphs | v1.8.4 |
| Export | APK signed v1+v2+v3; AAB with a SHA-256 JAR signature; "Export to Android Studio" writes a Gradle 9.8.2 / Android Gradle plugin 9.5.0 / Kotlin Gradle plugin 2.4.21 project with compileSdk 37 (Kotlin files compiled too); it opens in Android Studio Rabbit 2 (2026.2.2) or newer with JDK 17+ | v1.8.2, v1.8.5, v1.9.0 (AGP 9.5) |
| Built-in libraries | Material 1.13.0, AppCompat 1.7.1, AndroidX core 1.13.1 and the rest of the set listed in `engineering/component-library-inventory.md` | v1.8.4 |
| Native libraries | Warning for a 64-bit `.so` with 4 KB page alignment; local libraries' `.so` files in APK and AAB | v1.8.4 |
| Packaging | A file two libraries both hold (a newer kotlinx-coroutines or kotlin-stdlib next to the built-in one) no longer stops the build at *Package APK*: the APK gets the first copy and the log names the files; AndroidX -ktx libraries without classes no longer get a "no classes.dex" warning; a failed build repeats its error under the Build map | v1.9.1 |
| UI | "Obsidian liquid glass" visual layer over upstream's screens. The logic editor, block drawer and view editor are upstream's own (precompiled) classes | v1.6 |

## How it is tested, and what is not

- **Android runtime harness** (`tools/art-harness`): the APK's own classes run on an Android 12 (API 31) ART runtime
  **without the Android framework**: whole Run builds of fixture projects 901–935 (914–918 created by the New Project
  screen's own code; 919 edited through the Java editor's save; 920 with libraries installed by the Library Resolver) and
  AAB exports (aapt2,
  ECJ, Kotlin, D8/L8, DEX merge, packaging, signing); the generated permission helper's group table for API 23-37 and the
  web helper's filters, download names, file-type sniffing and ad-host list run there from built apps (931-933), and the GitHub component's helper (path encoding, Base64, error explanations) from app 934. This is not a device test and says nothing about other
  Android versions.
- **layoutlib** (`tools/layoutlib-renders`): Android 14's view, theme and text code on a desktop JVM, for generated
  layouts and themes (on light and night-mode device settings, large font and bold-text settings), Telugu text and IDE
  dialog layouts. No Android emulator: the build machine has no hardware virtualisation.
- **Host checks**: resource-ID pinning, API-level and linkage scans of the APK, signatures, 16 KB alignment.
- **Not run here**: the IDE's screens (logic editor, design editor, compile log, Java editor, Library Resolver, GitHub
  sign-in window, drawer account card, sign-in gate, backup and restore sheets, progress sheets, share and Public / Private pills, import guide), GitHub itself and its pages inside the app's WebView (the
  sign-in, backup and import code runs against a fake GitHub on a desktop JVM; the code fill and the Google / Apple interception against stand-in pages), a generated app's GitHub calls, Maven downloads on a phone's network, aapt2 on a real phone, installing or
  starting generated apps. Device testing is done by the maintainer on his phone (Android 15) after each build; its
  results go to `engineering/compatibility-matrix.md`.

Per-release evidence: `engineering/v<version>-verification.md`; device and API status:
`engineering/compatibility-matrix.md`.

## Known limits

- Project code compiles against Android 17 (API 37). That says nothing about running on older Android versions: a call
  above the project's min SDK needs a `Build.VERSION` check, and the Material 3 widgets still come from Material 1.13.
  Android 17's SDK dropped `FingerprintManager`; the bundled android.jar keeps it (and `Context.FINGERPRINT_SERVICE`) so
  fingerprint code in add-source blocks still compiles. A few other long-deprecated calls are gone (`Thread.suspend/resume`,
  `Notification.WearableExtender.setBackground`): set an older android.jar in Build Settings for code that needs them.
- Java 17 language level is not possible with ECJ 3.26 and the on-phone R8 (`engineering/java17-path.md`).
- Kotlin code is compiled by kotlinc 1.7.10, which reads Kotlin metadata up to 1.8: Kotlin sources can't use libraries built with newer Kotlin.
- Material 3 Expressive: Material 1.13 (bundled) contains some Expressive components (button groups, split button,
  loading indicator, docked and floating toolbars) but not the Expressive theme, and the palette doesn't offer them yet.
  Material Components 1.14 needs min SDK 23 (and androidx.core 1.16): not shipped.
- Dark theme: colours, icons and `setTextColor` blocks the user chose keep their values at night. A dark icon or text
  colour on the theme background can be hard to read in dark mode; the Library Manager's *Dark theme* switch turns it
  off per project. Dynamic colour replaces the project colours on Android 12+ by design.
- The design canvas shows the light look only. Its foldable, tablet, Wear OS and TV sizes are a preview of the same
  layout: there are no window-size-class layouts (sw600dp / sw720dp folders), no Wear OS rotary input and no TV D-pad
  focus handling yet.
- Build cache: the first Run build after an IDE update, a change in any resource or library, or a different Java level /
  min SDK compiles everything again. The aapt2 link step and packaging are not cached. Build times on a phone were not
  measured here.
- Java editor: only code inside events, fields, imports and MoreBlock-shaped methods becomes blocks; other methods and
  classes belong in a Java file of their own (Code tab → + New class). Statements a block writes exactly, getText in a
  text slot and local String / double / boolean variables become blocks; everything else is stored as *add source
  directly* blocks. An `int` local becomes a Number variable (a double) only when every use works the same with one;
  otherwise a custom int variable (+ and - past 2^31: an int wraps, a double doesn't). Decimal numbers are written with
  a `d` (`2.5d`), the way the Number blocks write them.
- v1.9.5 Material 3 for every AppCompat project: an older project switches to the Material 3 theme and widgets at its
  next build and follows the phone's dark mode; colours picked for a light background may need the Library Manager's
  *Dark theme* switch turned off. The design canvas still draws ProgressBars the old way (its item is a precompiled
  class); the app shows Material's indicators. Mixed content uses Chrome's rule (images over http load on an https page,
  scripts don't), not "always allow".
- Permission blocks: the result events are activity events (a block in a Fragment asks through its activity, whose
  events answer). *Storage/Media* on target 33+ declares READ_MEDIA_IMAGES / VIDEO, which Google Play accepts only for
  apps whose core feature needs broad photo access (otherwise the photo picker). A custom event or MoreBlock named
  onPermissionGranted / onPermissionDenied clashes with the new events.
- WebView blocks: *enable file upload* and *block pop-ups* share one WebChromeClient; on Android 8+ a client set by
  code before them keeps working inside it, on older Android it is replaced; a WebViewClient set by code after *block
  ads* replaces the ad blocker. *block ads* is a built-in list (125 domains, 21 host words, two paths and a style
  sheet; not a full filter list such as EasyList), does nothing below Android 8, and its style sheet needs JavaScript.
  A link whose name has no ending is asked once with a HEAD request before the download; when the server tells
  nothing the file keeps no ending. Every project with a WebView now includes the SketchWeb helper (its Back code
  calls it). Downloads need http(s) links
  (blob: / data: links report a failed download). A form with `target=_blank` sent as POST reopens as a plain page
  (GET) when pop-ups are blocked. There is no block that ignores SSL errors.
- Library Resolver: a library that needs a different major version of a built-in library (Retrofit 3 needs OkHttp 4;
  OkHttp 3.14.9 is built in) may not work; the install plan says so. Libraries compiled for Java 8+ can't be dexed on
  Android 7.1 and older (Dx).
- GitHub backups (v2.0.4): each project has its own repository; a repository moved to another owner or an organisation
  is not the project's any more (Switch to Private says so and changes nothing). v2.0.3 and older can't restore the
  v2.0.4 release backups (they read the shared `SketchwareAI-Projects` repository). The cause of the HTTP 401 a large
  upload got on the phone in v2.0.3 is not known; v2.0.4 uploads raw release files, sends a refused file again while
  the sign-in works and never signs out. A block's text field starting with "@" is a link to another block in
  Sketchware (a typed "@user" becomes empty); type user names without "@" there. On Android 12+, github.com links open
  in the app only after they are added under the app's "Open by default" setting. The foreground service, its
  notification and deep links from other apps were not run on a phone.
- Signing in on a second phone does not sign the first one out (no single-device lock; the owner's last directive).
- v2.0.5: the notification permission request, the keyboard on the new fields, the Paste pill and the APK installer
  hand-off were not run on a phone; queue, watchdog and resume ran on the Android 12 runtime harness and against a fake
  GitHub only.
- A drawer's panel keeps the AppCompat Manager's light grey (#EEEEEE) in dark mode; its default black text stays readable there.
- Not on the phone: a Gradle build (it needs a JDK and Gradle runtime of about 1.5 GB on the device), Kotlin as the
  language of the blocks (blocks generate Java; Kotlin files can be added in the Java Manager), Jetpack Compose.
- Firebase, Play services (Ads 20.1.0, Maps, Auth), OneSignal and Audience Network are held at their old versions.
- The debug APK is signed with the public test key, so it installs over earlier releases. It is not a release key.
- Sketchware AI itself compiles against API 37 and targets API 35 (Android 15), with the edge-to-edge opt-out in its
  themes and `enableOnBackInvokedCallback="false"` so every screen and the back button (the design and logic editors
  save there) behave as before. Targeting 36 or higher makes Android 16+ draw every screen edge to edge with no opt-out
  and drop `onBackPressed`; targeting 37 also blocks changing `static final` fields by reflection and ignores
  orientation locks on tablets. That move needs every screen and back handler checked on Android 16/17 phones first
  (roadmap). Apps made with it target 37.

## Advanced Roadmap (v1.9 – v2.0): not built

**None of the following exists in the code yet.** Order as planned; one release does not attempt everything.

1. Build Doctor strategies with IDs, skipping fixes that already failed for the same fingerprint.
2. Error dashboard.
3. Verified repair memory kept on disk.
4. Dependency and library intelligence beyond the Library Resolver.
5. Developer-tools controller, Project Brain, Git/GitHub beyond sign-in and project backup (commits of project
   source, pull requests), extensions, Android Studio import (export exists). (The community store on GitHub
   Discussions and Releases shipped in v2.1.0 as the Play Store and Community tabs.)
6. Google / e-mail sign-in and telemetry: reviewed only (`engineering/auth-telemetry-review.md`). Google One-Tap
   (Credential Manager) needs a Google Cloud OAuth client for `com.sketchware.ai` registered with a private release key
   (never the public test key) and current AndroidX; an e-mail code needs a server that sends mail. GitHub sign-in
   (v1.9.8) is optional. Telemetry would ship switched off.
7. Material 3 Expressive: the Expressive components of Material 1.13 in the palette, then the Material Components 1.14
   migration (Expressive theme; needs min SDK 23; the bundled `android.jar` is API 37 since v1.9.0). Material 3
   typography roles and variable fonts (Anek Telugu) in the theme.
8. A dark-mode preview on the design canvas.
9. Toolchain: aapt2 rebuilt from `android-17.0.0_r1` for the four ABIs; D8/R8 9.x (core library desugaring through
   TraceReferences); caching the aapt2 link step.
10. Adaptive layouts: window-size-class layout folders from the canvas sizes, Wear OS rotary input, TV D-pad focus.
11. Sketchware AI itself targeting API 37: insets on every screen (edge to edge), back handling through
    OnBackPressedDispatcher instead of `onBackPressed`, the embedded compilers checked for `static final` reflection,
    layouts for any orientation on tablets. ECJ newer than 3.26 for Java 17/21 (3.28 and 3.33 crashed on ART in Oct 2026).
12. Any AI assistance (on-device or cloud model): not designed. Today's rules keep models out of the build.

## Building from source

The tree is the upstream source zip `Sketchware-Pro-6_4_0-rc05.zip` (sha256
`ac9c63106dd81879ece6178fc83bb0356dfb0aef6a5493eebf338008d2b1f0b8`) plus this fork's commits. Since v1.8.6 the repository
is complete: the source packages that upstream's unanchored `.gitignore` rule `build/` used to hide (`mod/hey/studios/build`,
`mod/jbk/build`) and the public test key are tracked.

Needs JDK 17 and the Android SDK (platform android-37.0: the IDE compiles against API 37 and targets API 35; Gradle 9.8.2,
the Android Gradle plugin 9.5.0 and the Kotlin Gradle plugin 2.4.21 are fetched by the wrapper, and AGP installs
build-tools 36.0.0 when it is missing). Then:

```
git clone https://github.com/smartapps000-hub/SketchwareAI.git && cd SketchwareAI
echo sdk.dir=/path/to/android-sdk > local.properties
./gradlew assembleMinApi26Debug
```

Output: `app/build/outputs/apk/minApi26/debug/app-minApi26-debug.apk`.

## Repository layout

| Path | Contents |
|---|---|
| `app/` | the IDE (upstream sources + this fork's changes; most of the core is precompiled in `app/libs/*.jar`) |
| `kotlinc/` | the embedded Kotlin compiler module (GPL-3.0, from CodeAssist) |
| `engineering/` | verified state of the fork, per-release verification records, test fixtures, compatibility matrix, known errors |
| `tools/` | Android runtime harness, layoutlib renders, static aapt2 build, built-in library packaging, APK scans, JVM tests |
| `releases/` | release notes and SHA-256 sums per release. The APKs (about 138 MB) are not in this branch: they are on the `binaries` branch (up to v1.8.8 as 7z parts; since v1.8.9 one full APK in `apk/`, stored with Git LFS because GitHub refuses normal files over 100 MB). Download them with the *Download raw file* button or `https://media.githubusercontent.com/media/smartapps000-hub/SketchwareAI/binaries/apk/<file>`: a `raw.githubusercontent.com` link gives the 134-byte LFS pointer text, which Android reports as "package appears to be invalid" |

## Credits

Sketchware (besome), the Sketchware Pro team and contributors, CodeAssist (tyron12233), the Android Open Source Project,
and the authors of every component in [CREDITS.md](CREDITS.md).
