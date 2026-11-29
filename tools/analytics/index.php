<?php
/*
 * Sketchware AI users counter (v2.1.7) - one file, no dependencies (PHP 7.4+), for aitechapp.in.
 *
 *   POST {"id": "<random UUID>", "kind": "install" | "day", "v": <versionCode>}   the app's ping (after the user agreed)
 *   GET                                         {"total_users": N, "active_today": M}  (Settings -> App Users)
 *   GET  ?dashboard   then the owner password   the private owner dashboard (installs, active users, versions)
 *
 * Nothing else is stored: no IP address, no account, no project. Data lives in DATA_DIR (outside the web root when you
 * can; the folder gets a deny-all .htaccess either way). Set OWNER_PASSWORD below (or the SWAI_OWNER_PASSWORD env).
 */

const DATA_DIR = __DIR__ . '/swai-data';
const OWNER_PASSWORD = '';            // <- set a long password before deploying (empty = dashboard off)
const KEEP_DAYS = 400;                // daily history kept for the dashboard

function out($code, $body, $type = 'application/json') {
    http_response_code($code);
    header('Content-Type: ' . $type . '; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    if ($type === 'application/json') {
        header('Access-Control-Allow-Origin: *');
        header('Cache-Control: public, max-age=300');
    } else {
        header('Cache-Control: no-store');
        header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'");
    }
    echo $body;
    exit;
}

function today() { return gmdate('Y-m-d'); }

/** Runs $fn on the stored data under an exclusive lock and saves what it returns. */
function with_data(callable $fn) {
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0700, true);
        file_put_contents(DATA_DIR . '/.htaccess', "Require all denied\nDeny from all\n");
    }
    $file = DATA_DIR . '/users.json';
    $h = fopen($file, 'c+');
    if (!$h || !flock($h, LOCK_EX)) out(503, '{"error":"busy"}');
    $raw = stream_get_contents($h);
    $data = $raw ? json_decode($raw, true) : null;
    if (!is_array($data)) $data = ['users' => [], 'days' => [], 'installs' => [], 'versions' => []];
    $result = $fn($data);
    if ($result !== null) {
        // keep KEEP_DAYS days of history
        foreach (['days', 'installs'] as $k) {
            ksort($result[$k]);
            while (count($result[$k]) > KEEP_DAYS) array_shift($result[$k]);
        }
        $tmp = $file . '.tmp';
        file_put_contents($tmp, json_encode($result));
        rename($tmp, $file);
        $data = $result;
    }
    flock($h, LOCK_UN);
    fclose($h);
    return $data;
}

function counts($data) {
    $today = today();
    return ['total_users' => count($data['users']), 'active_today' => isset($data['days'][$today]) ? (int)$data['days'][$today] : 0];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$password = getenv('SWAI_OWNER_PASSWORD') ?: OWNER_PASSWORD;

if ($method === 'OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST');
    header('Access-Control-Allow-Headers: Content-Type');
    exit;
}

if (isset($_GET['dashboard'])) {
    $form = '<form method="post"><input type="password" name="password" placeholder="Owner password" autofocus> '
        . '<button>Open</button></form>';
    if ($password === '' || $method !== 'POST' || !hash_equals($password, (string)($_POST['password'] ?? ''))) {
        out($password === '' ? 404 : 200, page('Sketchware AI users', $password === '' ? '<p>Dashboard off: set OWNER_PASSWORD.</p>' : $form), 'text/html');
    }
    $data = with_data(function ($d) { return null; });
    out(200, page('Sketchware AI users', dashboard($data)), 'text/html');
}

if ($method === 'POST') {
    $in = json_decode(file_get_contents('php://input', false, null, 0, 2048), true);
    $id = is_array($in) ? (string)($in['id'] ?? '') : '';
    $kind = is_array($in) ? (string)($in['kind'] ?? '') : '';
    $v = is_array($in) ? (int)($in['v'] ?? 0) : 0;
    if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/', $id)
        || !in_array($kind, ['install', 'day'], true) || $v < 0 || $v > 100000) {
        out(400, '{"error":"bad ping"}');
    }
    $data = with_data(function ($d) use ($id, $v) {
        $today = today();
        $known = isset($d['users'][$id]);
        $last = $known ? $d['users'][$id]['l'] : null;
        if (!$known) {
            $d['installs'][$today] = ($d['installs'][$today] ?? 0) + 1;
            $d['users'][$id] = ['f' => $today, 'l' => $today, 'v' => $v];
        } else {
            $d['users'][$id]['l'] = $today;
            $d['users'][$id]['v'] = $v;
        }
        if ($last !== $today) $d['days'][$today] = ($d['days'][$today] ?? 0) + 1;
        $d['versions'] = [];
        foreach ($d['users'] as $u) $d['versions'][$u['v']] = ($d['versions'][$u['v']] ?? 0) + 1;
        return $d;
    });
    out(200, json_encode(counts($data)));
}

$data = with_data(function ($d) { return null; });
out(200, json_encode(counts($data)));

function page($title, $body) {
    return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . htmlspecialchars($title) . '</title><style>body{margin:0;padding:20px;background:#0B0B0D;color:#F5F5F7;'
        . 'font:15px system-ui,sans-serif}h1{font-size:20px;color:#FFB877}.tiles{display:flex;flex-wrap:wrap;gap:12px}'
        . '.t{background:#16181E;border:1px solid #24FFFFFF;border-radius:16px;padding:14px 18px;min-width:130px}'
        . '.n{font-size:28px;font-weight:700}.l{color:#A1A1AA;font-size:13px}table{border-collapse:collapse;margin-top:18px}'
        . 'td,th{padding:6px 12px;border-bottom:1px solid #24FFFFFF;text-align:left}input,button{font:inherit;padding:10px;'
        . 'border-radius:12px;border:1px solid #333;background:#16181E;color:#F5F5F7}button{background:#C64F14;color:#fff}</style>'
        . '<h1>' . htmlspecialchars($title) . '</h1>' . $body;
}

function dashboard($d) {
    $c = counts($d);
    $now = time();
    $active7 = 0; $active30 = 0;
    foreach ($d['users'] as $u) {
        $age = ($now - strtotime($u['l'] . ' UTC')) / 86400;
        if ($age < 7) $active7++;
        if ($age < 30) $active30++;
    }
    $tile = function ($n, $l) { return '<div class="t"><div class="n">' . number_format($n) . '</div><div class="l">' . $l . '</div></div>'; };
    $html = '<div class="tiles">' . $tile($c['total_users'], 'installs counted (total users)') . $tile($c['active_today'], 'active today')
        . $tile($active7, 'active, last 7 days') . $tile($active30, 'active, last 30 days') . '</div>';
    $html .= '<table><tr><th>Day (UTC)</th><th>New installs</th><th>Active</th></tr>';
    for ($i = 0; $i < 30; $i++) {
        $day = gmdate('Y-m-d', $now - $i * 86400);
        $html .= '<tr><td>' . $day . '</td><td>' . (int)($d['installs'][$day] ?? 0) . '</td><td>' . (int)($d['days'][$day] ?? 0) . '</td></tr>';
    }
    $html .= '</table><table><tr><th>App version code</th><th>Phones</th></tr>';
    krsort($d['versions']);
    foreach ($d['versions'] as $v => $n) $html .= '<tr><td>' . (int)$v . '</td><td>' . (int)$n . '</td></tr>';
    return $html . '</table><p class="l">Counted only on phones whose user said yes; one random number per install.</p>';
}
