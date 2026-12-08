#!/usr/bin/env bash
# Direct-download check for a calendar ZIP link (owner, 8 Dec 2026: zero interstitials, no TinyURL).
#   scripts/direct-link-check.sh <url> <expected-bytes> <expected-sha256> [--list]
# Follows every redirect and prints the chain (status + host, query strings and signatures never printed), then FAILS unless
#   - the chain ends in HTTP 200,   - no hop goes through tinyurl.com or is_gd,   - the final answer is not text/html (a preview or error page),
#   - the byte count and the sha256 equal the expected ones.
# --list also prints the ZIP's entry names (`unzip -l`: names only, no password is read, none is needed).
set -u
url=${1:?url}; want_bytes=${2:?expected bytes}; want_sha=${3:?expected sha256}; list=${4:-}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
curl -sSL --max-time 900 --retry 2 -D "$tmp/h.txt" -o "$tmp/f.zip" -w '%{http_code} %{content_type} %{size_download} %{num_redirects}\n' "$url" > "$tmp/w.txt" || { echo "FAIL curl error"; exit 1; }
read -r code ctype got redirects < "$tmp/w.txt"
echo "chain:"; grep -iE '^(HTTP/|location:)' "$tmp/h.txt" | grep -viE 'Connection Established' | sed -E 's/\r$//; s#^(location: https?://[^/?]+)[^ ]*#\1/…#I'
echo "final: HTTP $code, $ctype, $got bytes, $redirects redirect(s)"
bad=0
[ "$code" = 200 ] || { echo "FAIL final status $code"; bad=1; }
grep -qiE 'location:.*(tinyurl\.com|is\.gd)' "$tmp/h.txt" && { echo "FAIL the chain goes through a shortener"; bad=1; }
case "$ctype" in text/html*) echo "FAIL the final answer is an HTML page, not the file"; bad=1;; esac
[ "$got" = "$want_bytes" ] || { echo "FAIL size $got, expected $want_bytes"; bad=1; }
sha=$(sha256sum "$tmp/f.zip" | cut -d' ' -f1)
[ "$sha" = "$want_sha" ] || { echo "FAIL sha256 $sha, expected $want_sha"; bad=1; }
[ "$list" = "--list" ] && unzip -l "$tmp/f.zip" 2>/dev/null | sed -n '1,40p'
if [ $bad = 0 ]; then echo "DIRECT LINK OK: one file, exact size and sha256, no page in between"; else exit 1; fi
