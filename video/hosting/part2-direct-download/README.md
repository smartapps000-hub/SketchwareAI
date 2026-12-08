# Direct download for the 2027 calendar ZIPs: GitHub Releases + a free branded redirect

Owner's decision, 8 Dec 2026: no TinyURL (its link opens a preview page), no interstitial, clean file names, zero cost, the description shows
one link per part. **Nothing here is published, uploaded or changed on YouTube. `O4ixLYN2Bsk` and `main` are untouched; Part 1 keeps its current
TinyURL until the owner has seen about 24 hours of Studio data and says so. No ZIP password is in any file of this folder** (Rule B).

## 1. Where the files live (one decision, with a reason)

**Recommended: a new public repository `smartapps000-hub/aitechapp-calendars`, tags `2027-part1` and `2027-part2`.** The two redirect files already
point there. Why not the app repository `smartapps000-hub/SketchwareAI`:

* Its **latest release is v2.1.8 today** (checked 8 Dec 2026). The app's updater and its download short links read
  `releases/latest/download/Sketchware_AI_latest.apk`: a calendar release published as "latest" there would make that URL answer 404 for every
  phone and every short link.
* `.github/workflows/auto-release.yml` reacts to tags `v*`, and `update-stats.yml` edits the newest release's notes.
* The two projects' download counts would mix.

If the owner still wants the app repository: use tags that do not start with `v` (`calendar-2027-part1`, `calendar-2027-part2`), tick **"Set as a
pre-release"** on each (a pre-release never becomes "latest"; the Release form's "Set as the latest release" box must stay unticked), and change the
repository and tag in the two destinations (`_redirects`, `vercel.json`) and in section 4 below.

File names (exactly): `2027-Telugu-Calendar-Part1-Jan-Jun.zip` and `2027-Telugu-Calendar-Part2-Jul-Dec.zip`.

## 2. Why this is a direct download (measured from the session, 8 Dec 2026)

A GitHub release asset link answers one `302` and then serves the file with `Content-Disposition: attachment; filename=<name>`, a real file type
and byte ranges: no page in between. Measured on the app repository's existing v2.1.8 asset (the same mechanism for any release asset):
`github.com/.../releases/download/<tag>/<file>` → `302` → `release-assets.githubusercontent.com/...` → `206 Partial Content`,
`Content-Disposition: attachment`, `Content-Range: bytes 0-99/130410661`. Compare TinyURL, which in the owner's own test shows a preview page.
Not verified: that no network the viewers use blocks `github.com` / `*.githubusercontent.com` (a session cannot test Indian mobile networks).

## 3. The owner's steps for each release (phone is enough; a session cannot create a Release: the API answers 403)

**State on 8 Dec 2026, second directive:** `smartapps000-hub/aitechapp-calendars` exists (public, README, no releases). A session with the environment's `GH_TOKEN`
tried once to create the Part 1 Release as a draft and got **HTTP 403 "Creating, editing, or deleting releases is not permitted for this session type"**: the block is the
session proxy, not the token (CLAUDE.md Rule L: one attempt, then stop; no other route was tried).

**3a. One tap, recommended: `release-workflow.yml` (this folder).** In the repository (GitHub app or website): Add file → Create new file →
name it `.github/workflows/publish-calendar-releases.yml` → paste the file → Commit. Then Actions → *Publish 2027 calendar releases* → Run workflow → `both`.
It downloads each ZIP from its commit-pinned URL, stops unless size and sha256 match, creates the Release (tags `2027-part1`, `2027-part2`) under the clean name, and
downloads the public link again to compare. It uses the workflow's own token (no personal token, no password). The Part 2 commit must be pushed first
(`be91a56a4052268a3a9f66ee08d45dab19074515`, branch `ccr-02355d3d-3bedst`; the first Part 2 pack of commit `904b6da` is superseded and must never be used or linked). Afterwards the session checks both URLs with `direct-link-check.sh`.

**3b. By hand (the original steps):**

**Part 1** (the ZIP already exists; do these once):

1. (Done by the owner: the public repository `aitechapp-calendars` exists.)
2. Get the file onto the phone: open
   `https://github.com/smartapps000-hub/SketchwareAI/raw/033b8f2404b6501c0ff562d9c7c2979eaa3b8d38/assets/calendars-2027-plp/part1-jan-jun/AiTechApp_2027_Calendars_Jan-Jun_PLP.zip`
   (65,652,749 bytes, one `302`, no preview page; sha256 `08377ee745b99a16ef0959b7bf8ae80131c55124b4840577113ffb6a6052250e`), then in the phone's Files app
   **rename it to `2027-Telugu-Calendar-Part1-Jan-Jun.zip`** (the contents and the password are unchanged; only the name differs from the card in Part 1's video, which
   shows the old name: the pinned comment text in `part1-pinned-comment-password.md` says so).
3. Repository → **Releases → Draft a new release** → Choose a tag: type `2027-part1` → *Create new tag* → title
   `2027 Telugu Calendar Part 1 (Jan-Jun): PixelLab PLP + 4K PNG` → attach the ZIP → **Publish release**. Release notes: two lines and the credit
   note; never the password.
4. Tell the session it is published. It runs `scripts/direct-link-check.sh` on the final URL (size, sha256, one hop, no HTML) and reports.

**Part 2** (the ZIP exists since 8 Dec 2026, rebuilt the same day with the English AP / TS tags: 63,734,972 bytes, sha256 `664e410d63413a7d0eaf35b93eb312d6b47e386d5929160e2f2d9df053ae154b`, commit-pinned link
`https://github.com/smartapps000-hub/SketchwareAI/raw/be91a56a4052268a3a9f66ee08d45dab19074515/assets/calendars-2027-plp/part2-jul-dec/2027-Telugu-Calendar-Part2-Jul-Dec.zip`; originally the session builds it as `2027-Telugu-Calendar-Part2-Jul-Dec.zip` with `plp-print-pack.py --zip-name ...` and hands over the commit-pinned
link, size and sha256 the same way): same steps with tag `2027-part2`.

Command-line alternative for a computer: `gh release create 2027-part1 2027-Telugu-Calendar-Part1-Jan-Jun.zip --repo smartapps000-hub/aitechapp-calendars --title "..." --notes "..."`.
To check any link at any time: `bash video/scripts/direct-link-check.sh <url> <bytes> <sha256> --list`.

## 4. The branded link (zero cost; pick one host)

The two redirect files send `/2027-telugu-calendar-part1` and `/2027-telugu-calendar-part2` to the release assets (status 302, so a destination can be changed later).
`index.html` is a small landing page (the two buttons, the credit note, "the password is shown in the video"; no password) so the project has a root page.

| | Cloudflare Pages (`_redirects`) | Vercel (`vercel.json`) |
|---|---|---|
| Setup | Workers & Pages → Create → Pages → *Connect to Git* (or *Upload assets*) | Add New → Project → import the repository |
| Settings | project name `aitechapp` (the name must be free), root directory `video/hosting/part2-direct-download`, no build command, output `/` | root directory `video/hosting/part2-direct-download`, framework "Other", no build |
| Result | `https://aitechapp.pages.dev/2027-telugu-calendar-part1` and `.../part2` | `https://aitechapp.vercel.app/2027-telugu-calendar-part1` and `.../part2` |
| Free tier | free | free (Hobby: personal, non-commercial use only; the owner decides if that fits) |

Both are built from a branch: the session branch `ccr-02355d3d-3bedst` can be the production branch until the owner decides about `main`. Until the host is set up, use the
release asset URL itself as the description link: it is already a direct download (a bit long). After a host is live, run the checker on the branded link too: it follows the redirect.
`aitechapp.in` is **not** used for these links for now (owner's call; the site sat behind a Cloudflare 520 on 7 Dec).

## 5. What was and was not tested

* Tested: the release-link mechanism on an existing asset (above); `direct-link-check.sh` against the commit-pinned Part 1 ZIP (chain `302` → `200`, `application/zip`, 65,652,749 bytes,
  sha256 equal, 12 entries listed) in 3.4 s; `vercel.json` parses as JSON.
* Not tested (a session cannot): creating the Releases, the two hosts' behaviour, the branded links, reachability from Indian mobile networks, a 65 MB download on a real phone. No bandwidth limit
  for release assets was verified here; the per-file limit GitHub documents is 2 GiB, far above these ZIPs.
* The ZIP stays password-protected (ZipCrypto, stored: ZArchiver opens it); a public Release exposes the encrypted file only.
