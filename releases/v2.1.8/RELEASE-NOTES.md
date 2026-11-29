# Sketchware AI v2.1.8

versionCode 215, `@@VERSION@@`, @@SIZE@@ bytes, sha256 `@@SHA@@`. Installs over v2.1.7 and older:
projects, settings and the GitHub sign-in stay. v2.1.7 offers it at start (Update, or Later until the owner makes it
required).

## Download

- Website: https://aitechapp.in
- GitHub Release (made by `.github/workflows/auto-release.yml` when `main` names v2.1.8 in `config/app-control.json`):
  https://github.com/smartapps000-hub/SketchwareAI/releases/download/v2.1.8/Sketchware_AI_v2.1.8.apk
  and https://github.com/smartapps000-hub/SketchwareAI/releases/latest/download/Sketchware_AI_latest.apk
- Binaries branch: https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.8.apk

The owner's 29 Nov directive "v2.1.8 (versionCode 215)". The full record is `engineering/v2.1.8-verification.md`.

## You stay signed in

- GitHub's sign-in for this app lasts 8 hours. v2.1.7 kept only that 8-hour token, so about 8 hours after signing in
  GitHub refused it and the app said "Sign in again".
- v2.1.8 keeps the renewal key GitHub gives with it (sealed on the phone like the token) and renews the sign-in by
  itself: an hour before it runs out, when you come back to the app, before a backup, and right after GitHub refuses
  it. A backup that met the refusal goes on by itself.
- Only if GitHub refuses the renewal too (after about six months without opening the app, or when you remove the app's
  access on GitHub) does the card ask you to sign in again.
- Nothing extra is in the app: the renewal needs only the app's public Client ID.

## Welcome: GitHub sign-in is 100% free

- On the first start with a network a sheet says what a free GitHub sign-in unlocks: Cloud Backup, the JSON Power
  Pack, GitHub blocks, more projects and the advanced features.
- "Sign In (100% Free)" or "Skip for now". It is shown once.
- The sheets at a second project or an advanced feature now say "100% Free — Unlock Advanced Features".

## App Users, counted by GitHub

- No server of ours: each phone downloads one public 1-byte file from the repository once, and GitHub counts the
  downloads. The app sends nothing else: no account, no id, no project.
- The "Count me in" question is gone; Settings has a switch to leave a phone out.
- Settings → App Users shows the count and the newest version's APK downloads (refreshed every few hours).
- On GitHub: an hourly workflow publishes the numbers (`stats.json` and a dashboard on the `gh-pages` branch) and writes
  "Total App Users" into the newest release's notes.

## Share

- "Share Sketchware AI" sends the website (aitechapp.in) with YouTube and the WhatsApp channel: never a GitHub file link.
- The owner can change the link and the words from the settings file without a new APK.

## Settings

- Long headings and the "Update to …" button no longer cut their words at large font sizes.
