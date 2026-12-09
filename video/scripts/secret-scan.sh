#!/usr/bin/env bash
# Secret scan for GitHub tokens (owner's rule L, 8 Dec 2026) and Gemini / Google API keys (owner's directive, 9 Dec 2026). Prints FILE:LINE and the NAME of the pattern that matched, NEVER the matched text.
#
#   secret-scan.sh --staged                 added lines of the staged diff                    (pre-commit use)
#   secret-scan.sh --range <rev-range>      added lines of every commit in the range          (pre-push hook: remote..local)
#   secret-scan.sh --tree                   every tracked file of the working tree
#   secret-scan.sh --history                added lines of every commit on every ref          (slow on big repositories)
#   secret-scan.sh --selftest               proves the scanner on a throw-away repository with a token made at run time
#
# What it looks for:
#   github_pat_<20+ chars>   fine-grained personal access token      gh[pousr]_<20+ chars>   classic PAT / OAuth / user / server / refresh token
#   AQ.<30+ chars> / AIza<30+ chars>   Google AI Studio / Gemini API key shapes
#   the LIVE value of $GH_TOKEN / $GITHUB_TOKEN / $GEMINI_API_KEY / $GOOGLE_API_KEY, every item of the comma list $GEMINI_API_KEYS and every key in
#   ~/.config/aitechapp/secrets.env ($SWAI_SECRETS_FILE overrides the path) (fixed-string match, read through a pipe: it is never in argv, a file or the output)
#   Authorization / token= assignments that carry a literal 30+ character secret next to a gh / github_pat prefix
# Exit status: 0 clean, 1 a hit, 2 usage / environment error.  The same script works in any repository: copy it, or call it by path.
set -u
set -o pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"

PATTERNS='github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AQ\.[A-Za-z0-9_-]{30,}|AIza[A-Za-z0-9_-]{30,}'
NAMES_RE_PAT='github_pat_[A-Za-z0-9_]{20,}'
NAMES_RE_GH='gh[pousr]_[A-Za-z0-9]{20,}'
NAMES_RE_GEM='(AQ\.|AIza)[A-Za-z0-9_-]{30,}'
SECRETS_FILE="${SWAI_SECRETS_FILE:-$HOME/.config/aitechapp/secrets.env}"
# Allow-list for Gemini / Google-shaped strings that are NOT this project's secrets (public Android client keys already in the repository): one line per exact
# string, "<first 16 hex of its SHA-256>  <where>  <why>", in secret-scan.allow beside this script. Only that exact string is exempt; github tokens never are.
ALLOW_FILE="${SWAI_ALLOW_FILE:-$(dirname "$SELF")/secret-scan.allow}"

gem_unallowed() {  # $1 = one line of text; returns 0 when it holds a Gemini / Google-shaped string that is not allow-listed
  local m h
  while IFS= read -r m; do
    h="$(printf '%s' "$m" | sha256sum | cut -c1-16)"
    grep -q -E "^$h([[:space:]]|$)" "$ALLOW_FILE" 2>/dev/null || return 0
  done < <(printf '%s\n' "$1" | grep -o -E "$NAMES_RE_GEM")
  return 1
}

live_values() {  # one line per live token / key value, only to a pipe
  local v val
  for v in GH_TOKEN GITHUB_TOKEN GH_ENTERPRISE_TOKEN GITHUB_ENTERPRISE_TOKEN GEMINI_API_KEY GOOGLE_API_KEY; do
    val="${!v:-}"
    [ "${#val}" -ge 12 ] && printf '%s\n' "$val"
  done
  # the comma list GEMINI_API_KEYS from the environment, then every Gemini key in the secrets file (values stay in this pipe)
  { printf '%s\n' "${GEMINI_API_KEYS:-}"
    [ -r "$SECRETS_FILE" ] && sed -nE 's/^[[:space:]]*export[[:space:]]+(GEMINI_API_KEYS?|GOOGLE_API_KEY)="?([^"]*)"?.*/\2/p' "$SECRETS_FILE"
  } | tr ',' '\n' | tr -d '[:blank:]' | while IFS= read -r val; do [ "${#val}" -ge 12 ] && printf '%s\n' "$val"; done
}

# scan_stream <label>  : reads a unified-diff or plain text stream on stdin; prints "label:line: name" for each hit (no match text)
scan_stream() {
  local label="$1" n=0 hit=0 line
  while IFS= read -r line || [ -n "$line" ]; do
    n=$((n + 1))
    if [[ "$line" =~ $NAMES_RE_PAT ]]; then echo "HIT $label:$n: fine-grained token pattern (github_pat_)"; hit=1
    elif [[ "$line" =~ $NAMES_RE_GH ]]; then echo "HIT $label:$n: GitHub token pattern (gh[pousr]_)"; hit=1
    elif [[ "$line" =~ $NAMES_RE_GEM ]] && gem_unallowed "$line"; then echo "HIT $label:$n: Gemini / Google API key pattern (AQ. / AIza)"; hit=1; fi
  done
  return $hit
}

live_hit_in_stream() {  # stdin = text; returns 0 when a live token value occurs in it (prints nothing)
  local tmp rc
  [ -n "$(live_values | head -c1)" ] || return 1
  grep -q -F -f <(live_values) 2>/dev/null
}

scan_diff_added() {  # stdin = git diff / log -p output; scans only added lines, labels with the file from the "+++ b/<path>" header
  local file="?" ln=0 line hit=0 live=() LV=() v
  mapfile -t LV < <(live_values)            # live values stay in this shell's memory only (never argv, a file or the output): one bash substring test per added line instead of two subprocesses (a history of 100k added lines took more than 25 minutes)
  has_live() { for v in "${LV[@]}"; do [ -n "$v" ] && [[ "$1" == *"$v"* ]] && return 0; done; return 1; }
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      "+++ b/"*) file="${line#+++ b/}"; ln=0; continue ;;
      "+++ "*|"--- "*) continue ;;
      "@@ "*) ln=$(( $(sed -E 's/^@@ -[0-9,]+ \+([0-9]+).*/\1/' <<<"$line") - 1 )); continue ;;
      "+"*) ln=$((ln + 1)) ;;
      " "*) ln=$((ln + 1)); continue ;;
      *) continue ;;
    esac
    local body="${line#+}"
    if [[ "$body" =~ $NAMES_RE_PAT ]]; then echo "HIT $file:$ln: fine-grained token pattern (github_pat_)"; hit=1
    elif [[ "$body" =~ $NAMES_RE_GH ]]; then echo "HIT $file:$ln: GitHub token pattern (gh[pousr]_)"; hit=1
    elif [[ "$body" =~ $NAMES_RE_GEM ]] && gem_unallowed "$body"; then echo "HIT $file:$ln: Gemini / Google API key pattern (AQ. / AIza)"; hit=1
    elif [[ "$body" =~ $NAMES_RE_GEM ]]; then echo "ALLOWED $file:$ln: allow-listed Google-style client key (secret-scan.allow)"
    elif has_live "$body"; then echo "HIT $file:$ln: a live token / API key value (GH_TOKEN, GITHUB_TOKEN, GEMINI_API_KEY[S], secrets.env)"; hit=1; fi
  done
  return $hit
}

# scan_log_fast <git log revision args...> : fast path for --range / --history. git's own pickaxe (-G) lists the commits whose diff touches a token
# pattern; only those are read line by line (file:line + pattern name). The live value is looked for by streaming the diffs through grep -F -f
# (the value comes from the environment through a pipe: never in argv, a file or the output).
scan_log_fast() {
  local hit=0 c
  local o rc
  # binary media never carries a token as text and the tree scan skips it too: leave it out of the pickaxe / diff, or a history with big ZIPs, PNGs and WAVs takes more than 25 minutes (measured 9 Dec 2026)
  local EXCL=(-- . ':(exclude)*.png' ':(exclude)*.jpg' ':(exclude)*.jpeg' ':(exclude)*.mp4' ':(exclude)*.zip' ':(exclude)*.plp' ':(exclude)*.wav' ':(exclude)*.mp3' ':(exclude)*.woff2' ':(exclude)*.ttf' ':(exclude)*.otf' ':(exclude)*.apk' ':(exclude)*.jar' ':(exclude)*.so' ':(exclude)*.gif' ':(exclude)*.webp' ':(exclude)*.ico' ':(exclude)*.pdf')
  while IFS= read -r c; do
    [ -n "$c" ] || continue
    o="$(git show --no-color --unified=0 --format= "$c" "${EXCL[@]}" | scan_diff_added)"; rc=$?
    if [ $rc -ne 0 ]; then echo "commit $c adds a token-shaped string:"; printf '%s\n' "$o" | grep -v '^ALLOWED'; hit=1
    elif ! grep -q '^ALLOWED' <<<"$o"; then echo "HIT commit $c: matched by git -G but no added line matched: read it by hand"; hit=1; fi
  done < <(git log -G"$PATTERNS" --format=%h "$@" "${EXCL[@]}")
  if [ -n "$(live_values | head -c1)" ] && git log -p --no-color --unified=0 --format= "$@" "${EXCL[@]}" | grep -q -F -f <(live_values); then
    hit=1
    while IFS= read -r c; do
      git show --no-color --unified=0 --format= "$c" "${EXCL[@]}" | grep -q -F -f <(live_values) && echo "HIT commit $c: a live token / API key value"
    done < <(git log --format=%h "$@")
  fi
  return $hit
}

scan_tree() {
  local hit=0 f ln hl body
  while IFS= read -r -d '' f; do
    [ -f "$f" ] || continue
    case "$f" in *.png|*.jpg|*.jpeg|*.mp4|*.zip|*.plp|*.wav|*.mp3|*.woff2|*.ttf|*.otf|*.apk|*.jar|*.so|*.gif|*.webp|*.ico|*.pdf) continue ;; esac
    while IFS= read -r hl; do
      ln="${hl%%:*}"; body="${hl#*:}"
      if [[ "$body" =~ $NAMES_RE_PAT ]] || [[ "$body" =~ $NAMES_RE_GH ]]; then echo "HIT $f:$ln: GitHub token pattern"; hit=1
      elif [[ "$body" =~ $NAMES_RE_GEM ]] && gem_unallowed "$body"; then echo "HIT $f:$ln: Gemini / Google API key pattern (AQ. / AIza)"; hit=1; fi
    done < <(grep -I -n -E "$PATTERNS" -- "$f" 2>/dev/null)
    if [ -n "$(live_values | head -c1)" ] && grep -I -q -F -f <(live_values) -- "$f" 2>/dev/null; then echo "HIT $f: a live token / API key value"; hit=1; fi
  done < <(git ls-files -z)
  return $hit
}

selftest() {
  local d fake rc out ok=0 bad=0
  d="$(mktemp -d)"; trap 'rm -rf "$d"' RETURN
  export SWAI_SECRETS_FILE=/nonexistent   # hermetic: the real ~/.config/aitechapp/secrets.env is not read by the checks below unless a check sets its own
  fake="github_pat_$(python3 -c 'import secrets,string;print("".join(secrets.choice(string.ascii_letters+string.digits) for _ in range(40)))')"
  classic="ghp_$(python3 -c 'import secrets,string;print("".join(secrets.choice(string.ascii_letters+string.digits) for _ in range(36)))')"
  livefake="live$(python3 -c 'import secrets,string;print("".join(secrets.choice(string.ascii_letters+string.digits) for _ in range(30)))')"
  check() { if [ "$1" = "$2" ]; then echo "PASS  $3"; ok=$((ok + 1)); else echo "FAIL  $3 (expected $2, got $1)"; bad=$((bad + 1)); fi; }
  ( cd "$d" && git init -q . && git config user.email t@example.invalid && git config user.name t \
    && echo "plain text, the words github_pat_ and ghp_ alone are fine" > clean.txt && git add clean.txt && git commit -qm base ) >/dev/null 2>&1
  local base; base="$(git -C "$d" rev-parse HEAD)"
  # 1 clean stage
  ( cd "$d" && "$SELF" --staged >/dev/null 2>&1 ); check $? 0 "clean staged diff passes"
  # 2 fine-grained token staged
  ( cd "$d" && printf 'x=%s\n' "$fake" > a.txt && git add a.txt ); out="$(cd "$d" && "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "github_pat_ token in a staged file is refused"
  case "$out" in *"$fake"*) check leaked clean "the output never contains the token" ;; *) check clean clean "the output never contains the token" ;; esac
  case "$out" in *"a.txt:1"*) check found found "the hit names file and line" ;; *) check missing found "the hit names file and line" ;; esac
  # 3 classic token committed -> range scan
  ( cd "$d" && git reset -q && printf 'y=%s\n' "$classic" > b.txt && git add b.txt && git commit -qm leak ) >/dev/null 2>&1
  out="$(cd "$d" && "$SELF" --range "$base..HEAD" 2>&1)"; rc=$?
  check $rc 1 "ghp_ token in a commit is refused by --range"
  case "$out" in *"$classic"*) check leaked clean "range output never contains the token" ;; *) check clean clean "range output never contains the token" ;; esac
  # 4 tree + history find it too
  ( cd "$d" && "$SELF" --tree >/dev/null 2>&1 ); check $? 1 "--tree finds the committed token"
  ( cd "$d" && "$SELF" --history >/dev/null 2>&1 ); check $? 1 "--history finds the committed token"
  # 5 live value (unknown prefix) is found through the environment, never printed
  ( cd "$d" && git rm -q -f b.txt a.txt 2>/dev/null; git reset -q; printf 'z=%s\n' "$livefake" > c.txt && git add c.txt )
  out="$(cd "$d" && GH_TOKEN="$livefake" "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "the live \$GH_TOKEN value is refused"
  case "$out" in *"$livefake"*) check leaked clean "live-value output never contains it" ;; *) check clean clean "live-value output never contains it" ;; esac
  ( cd "$d" && GH_TOKEN="" "$SELF" --staged >/dev/null 2>&1 ); check $? 0 "without a pattern or live value in the diff, an empty GH_TOKEN does not trigger"
  # 6 Gemini / Google API keys (owner's directive, 9 Dec 2026): pattern, comma-list live value, secrets-file live value; none may be printed
  local gem gem2 aiza live2 live3
  rnd() { python3 -c 'import secrets,string,sys;print("".join(secrets.choice(string.ascii_letters+string.digits+"_-") for _ in range(int(sys.argv[1]))))' "$1"; }
  gem="AQ.$(rnd 45)"; aiza="AIza$(rnd 35)"; live2="k2$(rnd 30)"; live3="k3$(rnd 30)"
  ( cd "$d" && git reset -q && git rm -q -f --cached c.txt 2>/dev/null; rm -f c.txt; printf 'k=%s\n' "$gem" > g.txt && git add g.txt ); out="$(cd "$d" && "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "an AQ. Gemini key in a staged file is refused"
  case "$out" in *"$gem"*) check leaked clean "Gemini-key output never contains the key" ;; *) check clean clean "Gemini-key output never contains the key" ;; esac
  case "$out" in *"g.txt:1"*) check found found "the Gemini hit names file and line" ;; *) check missing found "the Gemini hit names file and line" ;; esac
  ( cd "$d" && git reset -q && printf 'k=%s\n' "$aiza" > g.txt && git add g.txt ); out="$(cd "$d" && "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "an AIza Google API key in a staged file is refused"
  case "$out" in *"$aiza"*) check leaked clean "AIza output never contains the key" ;; *) check clean clean "AIza output never contains the key" ;; esac
  ( cd "$d" && git commit -qm gem ) >/dev/null 2>&1
  ( cd "$d" && "$SELF" --tree >/dev/null 2>&1 ); check $? 1 "--tree finds the committed Gemini-shaped key"
  ( cd "$d" && "$SELF" --history >/dev/null 2>&1 ); check $? 1 "--history finds the committed Gemini-shaped key"
  # a key with no known prefix: found only because its value is in $GEMINI_API_KEYS (second item of a comma list) or in the secrets file
  ( cd "$d" && git rm -q -f g.txt && git commit -qm drop >/dev/null 2>&1; printf 'v=%s\n' "$live2" > h.txt && git add h.txt )
  out="$(cd "$d" && GEMINI_API_KEYS="firstkey_placeholder_000,$live2" "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "the 2nd item of a live \$GEMINI_API_KEYS list is refused"
  case "$out" in *"$live2"*) check leaked clean "list-value output never contains it" ;; *) check clean clean "list-value output never contains it" ;; esac
  ( cd "$d" && git reset -q && printf 'v=%s\n' "$live3" > h.txt && git add h.txt )
  printf 'export GEMINI_API_KEYS="firstkey_placeholder_000,%s"\nexport GEMINI_API_KEY=firstkey_placeholder_000\n' "$live3" > "$d/secrets.env"
  out="$(cd "$d" && SWAI_SECRETS_FILE="$d/secrets.env" "$SELF" --staged 2>&1)"; rc=$?
  check $rc 1 "a key that is only in secrets.env is refused"
  case "$out" in *"$live3"*) check leaked clean "secrets-file output never contains it" ;; *) check clean clean "secrets-file output never contains it" ;; esac
  ( cd "$d" && SWAI_SECRETS_FILE="$d/secrets.env" "$SELF" --staged >/dev/null 2>&1 ); rc=$?
  ( cd "$d" && git reset -q && printf 'nothing secret here\n' > h.txt && git add h.txt && SWAI_SECRETS_FILE="$d/secrets.env" "$SELF" --staged >/dev/null 2>&1 ); check $? 0 "with the secrets file set, a clean diff still passes"
  # 7 allow-list: an exact allow-listed string passes, any other still fails
  local al; al="AIza$(rnd 35)"
  ( cd "$d" && git reset -q && printf 'k=%s\nk2=%s\n' "$al" "$gem" > i.txt && git add i.txt )
  printf '%s  test/i.txt  selftest placeholder\n' "$(printf '%s' "$al" | sha256sum | cut -c1-16)" > "$d/allow"
  ( cd "$d" && SWAI_ALLOW_FILE="$d/allow" "$SELF" --staged >/dev/null 2>&1 ); check $? 1 "a line that also holds a non-allow-listed Gemini key is still refused"
  ( cd "$d" && git reset -q && printf 'k=%s\n' "$al" > i.txt && git add i.txt )
  out="$(cd "$d" && SWAI_ALLOW_FILE="$d/allow" "$SELF" --staged 2>&1)"; rc=$?
  check $rc 0 "an allow-listed Google-style string passes"
  case "$out" in *"$al"*) check leaked clean "allow-listed output never contains it" ;; *) check clean clean "allow-listed output never contains it" ;; esac
  ( cd "$d" && "$SELF" --staged >/dev/null 2>&1 ); check $? 1 "without the allow-list the same string is refused"
  echo "selftest: $ok passed, $bad failed"
  [ "$bad" -eq 0 ]
}

# an empty-GH_TOKEN run above stages c.txt which holds only the fake live value (not a pattern): it must pass, which is the last check.

case "${1:-}" in
  --staged)  git diff --cached --no-color --unified=0 | scan_diff_added; rc=$?; [ $rc -eq 0 ] && echo "secret-scan: clean (staged)"; exit $rc ;;
  --range)   [ -n "${2:-}" ] || { echo "usage: --range <rev-range>"; exit 2; }
             set -f; scan_log_fast $2; rc=$?; set +f; [ $rc -eq 0 ] && echo "secret-scan: clean ($2)"; exit $rc ;;
  --history) scan_log_fast --all; rc=$?; [ $rc -eq 0 ] && echo "secret-scan: clean (all history)"; exit $rc ;;
  --tree)    scan_tree; rc=$?; [ $rc -eq 0 ] && echo "secret-scan: clean (tree)"; exit $rc ;;
  --selftest) selftest; exit $? ;;
  *) sed -n '2,16p' "$SELF"; exit 2 ;;
esac
