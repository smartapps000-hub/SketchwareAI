# Sketchware AI v2.1.7

versionCode 214, `v2.1.7-f0f2aa6-minApi26`, 130,443,429 bytes, sha256 `92b04eca0116fd5962752cee9e9caa49334fe3caeeff650293a67865f13852a6`. Installs over v2.1.6 and older: projects,
settings and the GitHub sign-in stay. v2.1.6 offers it at start (Update, or Later until the owner makes it required).

## Download

- GitHub Release (made by `.github/workflows/auto-release.yml` once the `v2.1.7` tag exists):
  https://github.com/smartapps000-hub/SketchwareAI/releases/download/v2.1.7/Sketchware_AI_v2.1.7.apk
  and https://github.com/smartapps000-hub/SketchwareAI/releases/latest/download/Sketchware_AI_latest.apk
- Binaries branch: https://github.com/smartapps000-hub/SketchwareAI/raw/binaries/apk/Sketchware_AI_v2.1.7.apk

The owner's 28-29 Nov directives "MASTER BUILD & RELEASE DIRECTIVE (v2.1.7)" and "Continue and finalize v2.1.7". The full
record is `engineering/v2.1.7-verification.md`.

## A private release key

- From this version releases are signed with a private key that is not on GitHub (APK Signature Scheme v3 key
  rotation). Android 9 and newer accept updates only from that key; a copy signed by anyone else can't sign in to GitHub,
  can't use the GitHub token and gets no in-app updates. Android 8.0-8.1 read only the older v2 signature, which stays the
  old key so installed versions update there too.
- Your GitHub sign-in stays across the update (it is tied to the first certificate, which hasn't changed).
- What it can't stop, said plainly: on Android 8.0-8.1 a copy re-signed with the old public key still passes (that
  Android reads only the old signature); a "signature killer" that patches the app's own package-manager answers inside a
  modified copy can make any check pass; a copy whose code was changed to skip the check passes too.

## One free project, then a free sign-in

- Without a GitHub account you can make, open, run and export your first project. A second project (Create, Run,
  Export), the Library Manager, custom components, the JSON power pack and GitHub blocks, and importing a project ask you
  to sign in with GitHub (free): a sheet opens, then the sign-in window, and after it the action goes on by itself.
- The demos never ask. Offline nothing asks. The owner can switch the gates off from the app's settings file
  (`gate_after_first_project`) without a new APK.

## Tutorials from @aitechapp

- Home shows a card for a new video of the official course "Sketchware AI Full Course (2027)" (until the course's first
  video is out: the channel's Sketchware videos), a "New update features" video after an update and a beginner video on a
  new install, each once; "▶ Watch Tutorial" next to the JSON blocks' guide, Back up to GitHub, Publish and the AAB export;
  after the first build and the first export a short "next step" card with Subscribe to @aitechapp. Videos open in the
  YouTube app. Every link comes from the settings file: nothing is shown without a video for it.

## Settings

- At the top: "Android 17 · API 37 Ready · Latest Build Engine (Material 3 & Gradle)", then your GitHub account, then
  **Official creator & support**: YouTube @aitechapp (subscribe), the AiTechApp WhatsApp channel, aitechapp.in, the
  20-video course (once it has videos), **Share Sketchware AI** (the APK link, YouTube and WhatsApp in one message), and
  **App Users** (when the owner's counter is on: you choose whether this phone is counted, anonymously). The old
  Sketchware Pro community moved to the bottom.
- Play Store: "Official Full App Development Course" banner at the top (once the course has videos).

## Links

- `https://aitechapp.in/import?url=<GitHub link>` (or `?repo=owner/name`) and a `.swb` file on GitHub open the import in
  the app; only GitHub links import.
