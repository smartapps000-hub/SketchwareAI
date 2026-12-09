#!/usr/bin/env bash
# Secret scan for GitHub tokens (owner's rule L, 8 Dec 2026). Prints FILE:LINE and the NAME of the pattern that matched, NEVER the matched text.
#
#   secret-scan.sh --staged                 added lines of the staged diff                    (pre-commit use)
#   secret-scan.sh --range <rev-range>      added lines of every commit in the range          (pre-push hook: remote..local)
#   secret-scan.sh --tree                   every tracked file of the working tree
#   secret-scan.sh --history                added lines of every commit on every ref          (slow on big repositories)
#   secret-scan.sh --selftest               proves the scanner on a throw-away repository with a token made at run time
#
# What it looks for:
#   github_pat_<20+ chars>   fine-grained personal access token      gh[pousr]_<20+ chars>   classic PAT / OAuth / user / server / refresh token
#   the LIVE value of $GH_TOKEN / $GITHUB_TOKEN / $GEMINI_API_KEY / $GOOGLE_API_KEY (fixed-string match, read from the environment through a pipe: it is never in argv, a file or the output)
#   Authorization / token= assignments that carry a literal 30+ character secret next to a gh / github_pat prefix
# Exit status: 0 clean, 1 a hit, 2 usage / environment error.  The same script works in any repository: copy it, or call it by path.
set -u
set -o pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"

PATTERNS='github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}'
NAMES_RE_PAT='github_pat_[A-Za-z0-9_]{20,}'
NAMES_RE_GH='gh[pousr]_[A-Za-z0-9]{20,}'

live_values() {  # one line per live token value, only to a pipe
  for v in GH_TOKEN GITHUB_TOKEN GH_ENTERPRISE_TOKEN GITHUB_ENTERPRISE_TOKEN GEMINI_API_KEY GOOGLE_API_KEY; do
    val="${!v:-}"
    [ "${#val}" -ge 12 ] && printf '%s\n' "$val"
  done
}

# scan_stream <label>  : reads a unified-diff or plain text stream on stdin; prints "label:line: name" for each hit (no match text)
scan_stream() {
  local label="$1" n=0 hit=0 line
  while IFS= read -r line || [ -n "$line" ]; do
    n=$((n + 1))
    if [[ "$line" =~ $NAMES_RE_PAT ]]; then echo "HIT $label:$n: fine-grained token pattern (github_pat_)"; hit=1
    elif [[ "$line" =~ $NAMES_RE_GH ]]; then echo "HIT $label:$n: GitHub token pattern (gh[pousr]_)"; hit=1; fi
  done
  return $hit
}

live_hit_in_stream() {  # stdin = text; returns 0 when a live token value occurs in it (prints nothing)
  local tmp rc
  [ -n "$(live_values | head -c1)" ] || return 1
  grep -q -F -f <(live_values) 2>/dev/null
}

scan_diff_added() {  # stdin = git diff / log -p output; scans only added lines, labels with the file from the "+++ b/<path>" header
  local file="?" ln=0 line hit=0 live=()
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
    elif [ -n "$(live_values | head -c1)" ] && printf '%s\n' "$body" | grep -q -F -f <(live_values); then echo "HIT $file:$ln: the live \$GH_TOKEN / \$GITHUB_TOKEN value"; hit=1; fi
  done
  return $hit
}

# scan_log_fast <git log revision args...> : fast path for --range / --history. git's own pickaxe (-G) lists the commits whose diff touches a token
# pattern; only those are read line by line (file:line + pattern name). The live value is looked for by streaming the diffs through grep -F -f
# (the value comes from the environment through a pipe: never in argv, a file or the output).
scan_log_fast() {
  local hit=0 c
  while IFS= read -r c; do
    [ -n "$c" ] || continue
    echo "commit $c adds a token-shaped string:"
    git show --no-color --unified=0 --format= "$c" | scan_diff_added || hit=1
    [ $hit -eq 1 ] || { echo "HIT commit $c: matched by git -G but no added line matched: read it by hand"; hit=1; }
  done < <(git log -G"$PATTERNS" --format=%h "$@")
  if [ -n "$(live_values | head -c1)" ] && git log -p --no-color --unified=0 --format= "$@" | grep -q -F -f <(live_values); then
    hit=1
    while IFS= read -r c; do
      git show --no-color --unified=0 --format= "$c" | grep -q -F -f <(live_values) && echo "HIT commit $c: the live \$GH_TOKEN / \$GITHUB_TOKEN value"
    done < <(git log --format=%h "$@")
  fi
  return $hit
}

scan_tree() {
  local hit=0 f ln
  while IFS= read -r -d '' f; do
    [ -f "$f" ] || continue
    case "$f" in *.png|*.jpg|*.jpeg|*.mp4|*.zip|*.plp|*.wav|*.mp3|*.woff2|*.ttf|*.otf|*.apk|*.jar|*.so|*.gif|*.webp|*.ico|*.pdf) continue ;; esac
    while IFS= read -r ln; do echo "HIT $f:$ln: GitHub token pattern"; hit=1; done < <(grep -I -n -E "$PATTERNS" -- "$f" 2>/dev/null | cut -d: -f1)
    if [ -n "$(live_values | head -c1)" ] && grep -I -q -F -f <(live_values) -- "$f" 2>/dev/null; then echo "HIT $f: the live \$GH_TOKEN / \$GITHUB_TOKEN value"; hit=1; fi
  done < <(git ls-files -z)
  return $hit
}

selftest() {
  local d fake rc out ok=0 bad=0
  d="$(mktemp -d)"; trap 'rm -rf "$d"' RETURN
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
