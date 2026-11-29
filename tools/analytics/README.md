# Sketchware AI users counter (v2.1.7)

The app's "App Users" row and the owner dashboard. The app pings only after its user says yes (Home asks once,
Settings has the switch), and only while `config/app-control.json` has an `analytics_url`. A ping is
`{"id": "<random UUID>", "kind": "install" | "day", "v": <versionCode>}`; a GET answers
`{"total_users": N, "active_today": M}`. No IP address, account or project is stored.

**PHP (aitechapp.in), 3 steps**
1. Set `OWNER_PASSWORD` in `index.php` and upload it as `https://aitechapp.in/swai-users/index.php` (PHP 7.4+, nothing else).
2. Open `https://aitechapp.in/swai-users/` once: it must answer `{"total_users":0,"active_today":0}`; the dashboard is `…/swai-users/?dashboard`.
3. Put `"analytics_url": "https://aitechapp.in/swai-users/"` into `config/app-control.json` on main: phones read it at their next start (no new APK).

**Cloudflare Worker, 3 steps**
1. `npx wrangler kv namespace create USERS` and put the id into `wrangler.toml`.
2. `npx wrangler secret put OWNER_PASSWORD` then `npx wrangler deploy` (prints `https://sketchware-ai-users.<you>.workers.dev`).
3. Put that address as `analytics_url` into `config/app-control.json`; the dashboard is `<address>/dashboard`.

Counts are of phones whose user agreed, one per install (a reinstall is a new install).
