# Sketchware AI v2.1.8

versionCode 215, `v2.1.8-e7117dd-minApi26`, 130,410,661 bytes, sha256 `4888d5c46b37abf3e73720a4afad3e63293e8eef99d61d28188ab880e12fd856`. Installs over v2.1.7 and older:
projects, settings and the GitHub sign-in stay. v2.1.7 and older get it at start as a required update (since 30 Nov).

## Download

- Short link (always the newest release's APK): https://is.gd/SketchwareAI
  (fallback https://tinyurl.com/sketchware-ai-download)
- Website: https://aitechapp.in
- GitHub Release (made by `.github/workflows/auto-release.yml` when `main` names v2.1.8 in `config/app-control.json`):
  https://github.com/smartapps000-hub/SketchwareAI/releases/download/v2.1.8/Sketchware_AI_v2.1.8.apk
  and https://github.com/smartapps000-hub/SketchwareAI/releases/latest/download/Sketchware_AI_latest.apk
- Binaries branch: https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.8.apk

The owner's 29 Nov directive "v2.1.8 (versionCode 215)". The full record is `engineering/v2.1.8-verification.md`.

## You stay signed in

- The app's GitHub sign-in is an OAuth app. Its sign-ins don't expire, unless the app is set on GitHub to give
  8-hour sign-ins (an optional setting). v2.1.7 kept only the sign-in itself, so with that setting on, GitHub refused it
  after 8 hours and the app said "Sign in again".
- v2.1.8 keeps the renewal key GitHub gives with an 8-hour sign-in (sealed on the phone like the sign-in) and renews it
  by itself when it runs out: when you come back to any screen, before a backup or import, and right after GitHub
  refuses it. A backup that met the refusal goes on by itself. If GitHub doesn't answer the renewal (no network), nothing
  is marked: it is tried again.
- Only if GitHub refuses the renewal itself (after about six months without opening the app, or when you remove the
  app's access on GitHub) does the card ask you to sign in again.
- Settings → GitHub account now says which kind of sign-in GitHub gave: "sign-in doesn't expire" or "8-hour sign-in,
  renewed by itself".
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

- "Share Sketchware AI" sends Sketchware AI v2.1.8, its release date and the download short link, then the website
  (aitechapp.in), YouTube and the WhatsApp channel: never a GitHub file link.
- The owner can change the link and the words from the settings file without a new APK.

## Settings

- Long headings and the "Update to …" button no longer cut their words at large font sizes.
