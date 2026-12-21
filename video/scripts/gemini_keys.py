#!/usr/bin/env python3
"""Shared Gemini API key loader: GEMINI_API_KEY_1 .. GEMINI_API_KEY_7 (permanent rule, 21 Dec 2026). Prints COUNTS only: a key value is never printed, logged, written or put in a URL.

Load order (slot by slot, the first source that has the slot wins; identical values are deduplicated automatically):
  1. process environment (Claude Code environment variables / GitHub Actions or Environment secrets exported as env vars)
  2. ~/.config/aitechapp/gemini_keys.env   (KEY=value lines, chmod 600)
  3. a repo-local .env (cwd, video/, repo root) - read ONLY when `git check-ignore` confirms it is gitignored
  4. none found (0/7): ask the user once to inject the keys from the restricted Drive Doc "AiTechApp - Gemini API Keys (Permanent Vault)".

  python3 scripts/gemini_keys.py --count      # one line, e.g. "GEMINI keys: 7/7 loaded (unique 7; env 7, home-file 0, repo .env 0)"; exit 3 when 0/7
"""
import os, re, stat, subprocess, sys
from pathlib import Path

SLOTS = range(1, 8)
HOME_FILE = Path.home() / ".config" / "aitechapp" / "gemini_keys.env"
DRIVE_DOC = "AiTechApp - Gemini API Keys (Permanent Vault)"
_LINE = re.compile(r"\s*(?:export\s+)?GEMINI_API_KEY_([1-7])\s*=\s*(.*?)\s*$")


def _parse(path):
    out = {}
    try:
        for line in Path(path).read_text().splitlines():
            m = _LINE.match(line)
            if m and not line.lstrip().startswith("#"):
                v = m.group(2).strip().strip("'\"")
                if v:
                    out[int(m.group(1))] = v
    except OSError:
        pass
    return out


def _gitignored(path):
    p = Path(path)
    r = subprocess.run(["git", "check-ignore", "-q", str(p)], cwd=str(p.parent), capture_output=True)
    return r.returncode == 0


def _repo_env_files():
    here = Path(__file__).resolve().parent
    seen, out = set(), []
    for d in (Path.cwd(), here.parent, here.parent.parent):
        f = d / ".env"
        if f.is_file() and f.resolve() not in seen:
            seen.add(f.resolve()); out.append(f)
    return out


def load():
    """returns dict(keys=[unique values in slot order], slots={slot: source}, sources={name: count}, loaded=n, unique=n, skipped=[notes], ask=bool)"""
    skipped, chosen, src = [], {}, {}
    sources = [("env", {i: os.environ.get(f"GEMINI_API_KEY_{i}", "").strip() for i in SLOTS})]
    if HOME_FILE.is_file():
        if stat.S_IMODE(HOME_FILE.stat().st_mode) & 0o077:
            skipped.append(f"{HOME_FILE} is not chmod 600 (read anyway; run: chmod 600 {HOME_FILE})")
        sources.append(("home-file", _parse(HOME_FILE)))
    for f in _repo_env_files():
        if _gitignored(f):
            sources.append(("repo .env", _parse(f)))
        else:
            skipped.append(f"{f} is NOT gitignored: refused (add .env to .gitignore first)")
    for name, d in sources:
        for i in SLOTS:
            if i not in chosen and d.get(i):
                chosen[i] = d[i]; src[i] = name
    uniq, seen = [], set()
    for i in SLOTS:
        v = chosen.get(i)
        if v and v not in seen:
            seen.add(v); uniq.append(v)
    counts = {}
    for n in src.values():
        counts[n] = counts.get(n, 0) + 1
    return dict(keys=uniq, slots=src, sources=counts, loaded=len(chosen), unique=len(uniq), skipped=skipped, ask=len(chosen) == 0)


def summary(r=None):
    r = r or load()
    s = f"GEMINI keys: {r['loaded']}/7 loaded (unique {r['unique']}; env {r['sources'].get('env', 0)}, home-file {r['sources'].get('home-file', 0)}, repo .env {r['sources'].get('repo .env', 0)})"
    if r["ask"]:
        s += f' - 0/7: ask the user to inject GEMINI_API_KEY_1..7 from the restricted Drive Doc "{DRIVE_DOC}"'
    return s


def load_keys():
    """for scripts: unique keys in slot order (values stay in memory only)"""
    return load()["keys"]


if __name__ == "__main__":
    r = load()
    print(summary(r))
    for n in r["skipped"]:
        print("note:", n)
    sys.exit(3 if r["ask"] else 0)
