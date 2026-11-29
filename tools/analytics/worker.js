// Sketchware AI users counter (v2.1.7): the Cloudflare Worker twin of index.php. No dependencies.
//   POST {"id": "<random UUID>", "kind": "install" | "day", "v": <versionCode>}   the app's ping (after the user agreed)
//   GET  /                                     {"total_users": N, "active_today": M}  (Settings -> App Users)
//   GET  /dashboard  (then the owner password)  the private owner dashboard
// Bindings: KV namespace USERS; secret OWNER_PASSWORD (wrangler secret put OWNER_PASSWORD). No IP, account or project
// is stored. KV is eventually consistent: counts may lag a minute.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const day = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*",
               "cache-control": "public, max-age=300" },
  });
}

async function num(kv, key) {
  const v = await kv.get(key);
  return v ? parseInt(v, 10) || 0 : 0;
}

async function bump(kv, key, by = 1) {
  await kv.put(key, String((await num(kv, key)) + by));
}

async function counts(kv) {
  return { total_users: await num(kv, "total"), active_today: await num(kv, "d:" + day()) };
}

function timingSafeEqual(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let r = 0;
  for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
  return r === 0;
}

function page(body) {
  return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>Sketchware AI users</title><style>body{margin:0;padding:20px;background:#0B0B0D;color:#F5F5F7;font:15px system-ui,'
    + 'sans-serif}h1{font-size:20px;color:#FFB877}.tiles{display:flex;flex-wrap:wrap;gap:12px}.t{background:#16181E;'
    + 'border:1px solid #24FFFFFF;border-radius:16px;padding:14px 18px;min-width:130px}.n{font-size:28px;font-weight:700}'
    + '.l{color:#A1A1AA;font-size:13px}table{border-collapse:collapse;margin-top:18px}td,th{padding:6px 12px;'
    + 'border-bottom:1px solid #24FFFFFF;text-align:left}input,button{font:inherit;padding:10px;border-radius:12px;'
    + 'border:1px solid #333;background:#16181E;color:#F5F5F7}button{background:#C64F14;color:#fff}</style>'
    + '<h1>Sketchware AI users</h1>' + body, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store",
                 "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" },
    });
}

async function dashboard(kv) {
  const c = await counts(kv);
  const tile = (n, l) => `<div class="t"><div class="n">${n.toLocaleString("en-US")}</div><div class="l">${l}</div></div>`;
  let active7 = 0;
  const rows = [];
  for (let i = 0; i < 30; i++) {
    const d = day(Date.now() - i * 86400000);
    const a = await num(kv, "d:" + d), n = await num(kv, "i:" + d);
    if (i < 7) active7 += a;
    rows.push(`<tr><td>${d}</td><td>${n}</td><td>${a}</td></tr>`);
  }
  const versions = [];
  const list = await kv.list({ prefix: "v:" });
  for (const k of list.keys) versions.push(`<tr><td>${k.name.slice(2)}</td><td>${await num(kv, k.name)}</td></tr>`);
  return page(`<div class="tiles">${tile(c.total_users, "installs counted (total users)")}${tile(c.active_today, "active today")}`
    + `${tile(active7, "active days, last 7 days")}</div><table><tr><th>Day (UTC)</th><th>New installs</th><th>Active</th></tr>`
    + `${rows.join("")}</table><table><tr><th>First seen with version code</th><th>Phones</th></tr>${versions.join("")}</table>`
    + `<p class="l">Counted only on phones whose user said yes; one random number per install.</p>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const kv = env.USERS;
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST",
                                             "access-control-allow-headers": "content-type" } });
    }
    if (url.pathname === "/dashboard") {
      const form = '<form method="post"><input type="password" name="password" placeholder="Owner password" autofocus> '
        + "<button>Open</button></form>";
      if (!env.OWNER_PASSWORD) return page("<p>Dashboard off: set the OWNER_PASSWORD secret.</p>");
      if (request.method !== "POST") return page(form);
      const given = String((await request.formData()).get("password") || "");
      return timingSafeEqual(given, env.OWNER_PASSWORD) ? dashboard(kv) : page(form);
    }
    if (request.method === "POST") {
      let ping;
      try {
        const text = await request.text();
        if (text.length > 2048) return json({ error: "bad ping" }, 400);
        ping = JSON.parse(text);
      } catch (e) {
        return json({ error: "bad ping" }, 400);
      }
      const id = String(ping.id || ""), kind = String(ping.kind || ""), v = parseInt(ping.v, 10) || 0;
      if (!UUID.test(id) || !["install", "day"].includes(kind) || v < 0 || v > 100000) return json({ error: "bad ping" }, 400);
      const today = day();
      const last = await kv.get("u:" + id);
      if (last === null) {
        await bump(kv, "total");
        await bump(kv, "i:" + today);
        await bump(kv, "v:" + v);
      }
      if (last !== today) {
        await bump(kv, "d:" + today);
        await kv.put("u:" + id, today);
      }
      return json(await counts(kv));
    }
    return json(await counts(kv));
  },
};
