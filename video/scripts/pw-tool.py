#!/usr/bin/env python3
"""Password tool for the calendar ZIP packs (CLAUDE.md Rules A, B, I; owner's decision of 7 Dec 2026: a brand-new password for
Part 2, and no password in any tracked file or git history).

  pw-tool.py gen   --dir DIR [--half-len 6] [--force]   make a new two-half password in DIR (outside every repository)
  pw-tool.py check --dir DIR [--repo PATH] [--full-only]  look for the password (and each half) in the working tree and in the WHOLE history
  pw-tool.py selftest                                      prove the checker on a throw-away repository (planted leak, then removed)

What `gen` writes, all mode 0600 in a 0700 folder, and what prints (never a secret: paths, lengths, a fingerprint):
  password.txt   the joined password: `plp-print-pack.py --password-file DIR/password.txt` (it refuses paths inside a repository)
  halves.json    {"first": "...", "second": "..."}
  props.json     {"pw": {"first": "...", "second": "..."}}: the cards read it at render time, `remotion render ... --props=DIR/props.json`
                 (`getInputProps().pw`); nothing about the password is ever written into src/ or plpTimeline.json
Alphabet: 31 characters with no look-alikes (no i l o 0 1), lower case, so a viewer can copy it from the screen; 6 + 6 characters
= about 59 bits. ZipCrypto is a casual lock, not strong encryption (CLAUDE.md Rule A): the aim is "watch the video to get it".

`check` scans (1) every tracked or untracked-not-ignored file of the working tree, (2) every commit on every ref with the pickaxe
(`git log --all -i -G<secret>`: diffs that add or remove it), (3) commit messages, (4) ref names (branches, tags). It prints only
commit ids, paths and the secret's fingerprint, and exits 1 on any hit. Not covered, said every time: objects no ref reaches
(`git fsck --lost-found`), other clones and the GitHub pull-request refs, and files that are git-ignored (they are never pushed).
git receives the secret as an argument, so it is visible in the process list while git runs: use a cloud session or a machine you own.
Run it before every push and before any merge to `main`. Halves are checked too unless --full-only (use that only to test the tool on
an old password whose halves are ordinary words).
"""
import argparse, hashlib, json, os, re, secrets, shutil, subprocess, sys, tempfile

ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"
CHUNK = 4 * 1024 * 1024


def sh(args, cwd=None, check=False):
    r = subprocess.run(args, cwd=cwd, capture_output=True, text=True, errors="replace")
    if check and r.returncode:
        sys.exit(f"{args[0]} {args[1]} failed: {r.stderr.strip()[:200]}")
    return r


def repo_root(path):
    r = sh(["git", "-C", path, "rev-parse", "--show-toplevel"])
    return os.path.realpath(r.stdout.strip()) if r.returncode == 0 else None


def ere(s):
    """escape a literal for git's -G (POSIX extended regex): a password with . + * ( [ ... must still be searched as text"""
    return re.sub(r"([.^$*+?()\[\]{}|\\])", r"\\\1", s)


def fp(s):
    return hashlib.sha256(s.encode()).hexdigest()[:8]


def must_be_outside(path):
    path = os.path.realpath(path)
    probe = path
    while not os.path.isdir(probe):
        probe = os.path.dirname(probe)
    if repo_root(probe):
        sys.exit(f"refusing {path}: it is inside a git repository; keep the password folder outside every repository")
    here = repo_root(os.path.dirname(os.path.abspath(__file__)))
    if here and (path == here or path.startswith(here + os.sep)):
        sys.exit(f"refusing {path}: it is inside this repository")
    return path


def cmd_gen(a):
    d = must_be_outside(a.dir)
    pw_file = os.path.join(d, "password.txt")
    if os.path.exists(pw_file) and not a.force:
        sys.exit(f"{pw_file} exists: a changed password after the video was rendered breaks the cards; use --force only before rendering")
    os.makedirs(d, mode=0o700, exist_ok=True)
    os.chmod(d, 0o700)
    first = "".join(secrets.choice(ALPHABET) for _ in range(a.half_len))
    second = "".join(secrets.choice(ALPHABET) for _ in range(a.half_len))
    for name, text in (("password.txt", first + second + "\n"),
                       ("halves.json", json.dumps({"first": first, "second": second}) + "\n"),
                       ("props.json", json.dumps({"pw": {"first": first, "second": second}}) + "\n")):
        p = os.path.join(d, name)
        fd = os.open(p, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(text)
    print(f"new password written to {d} (password.txt, halves.json, props.json; mode 0600)")
    print(f"length {len(first) + len(second)} = {len(first)} + {len(second)}; fingerprint sha256[:8] {fp(first + second)}")
    print("not printed on purpose. Give it to the owner in the Rule D report only; render with --props=<dir>/props.json.")


def load_secrets(d, full_only):
    pw = open(os.path.join(d, "password.txt"), encoding="utf8").read().strip()
    out = [("full", pw)]
    if not full_only:
        try:
            h = json.load(open(os.path.join(d, "halves.json"), encoding="utf8"))
            out += [("half1", h["first"]), ("half2", h["second"])]
        except FileNotFoundError:
            pass
    return [(n, s) for n, s in out if s]


def scan_file(path, needles):
    """needles: list of (label, lowercase bytes). Returns the labels found (case-insensitive, chunked with overlap)."""
    found = set()
    keep = max(len(n) for _, n in needles) - 1
    tail = b""
    try:
        with open(path, "rb") as f:
            while True:
                buf = f.read(CHUNK)
                if not buf:
                    break
                data = (tail + buf).lower()
                for label, n in needles:
                    if label not in found and n in data:
                        found.add(label)
                tail = data[-keep:] if keep else b""
    except (OSError, IsADirectoryError):
        pass
    return found


def cmd_check(a):
    d = os.path.realpath(a.dir)
    secs = load_secrets(d, a.full_only)
    repo = repo_root(a.repo) if a.repo else repo_root(os.getcwd())
    if not repo:
        sys.exit("not inside a git repository (use --repo PATH)")
    print(f"checking {repo} for {', '.join(f'{n} [{fp(s)}]' for n, s in secs)}")
    leaks = []
    # 1 working tree: tracked + untracked-not-ignored
    files = sh(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"], cwd=repo, check=True).stdout.split("\0")
    needles = [(n, s.lower().encode()) for n, s in secs]
    scanned = 0
    for rel in files:
        if not rel:
            continue
        p = os.path.join(repo, rel)
        if not os.path.isfile(p) or os.path.islink(p):
            continue
        scanned += 1
        for label in sorted(scan_file(p, needles)):
            leaks.append(f"LEAK {label}: working tree file {rel}")
    print(f"working tree: {scanned} files scanned")
    # 2 history (pickaxe), 3 commit messages, 4 ref names
    ncommit = len(sh(["git", "rev-list", "--all"], cwd=repo).stdout.split())
    for label, s in secs:
        r = sh(["git", "log", "--all", "-i", "-G" + ere(s), "--format=%h"], cwd=repo)
        for sha in r.stdout.split():
            leaks.append(f"LEAK {label}: history commit {sha} (a diff adds or removes it; `git show {sha} --stat` to see where)")
        r = sh(["git", "log", "--all", "-i", "--fixed-strings", "--grep=" + s, "--format=%h"], cwd=repo)
        for sha in r.stdout.split():
            leaks.append(f"LEAK {label}: commit message of {sha}")
        refs = sh(["git", "for-each-ref", "--format=%(refname)"], cwd=repo).stdout
        if s.lower() in refs.lower():
            leaks.append(f"LEAK {label}: a branch or tag name")
    print(f"history: {ncommit} commits reachable from any ref, pickaxe + messages + ref names checked")
    for l in leaks:
        print("  " + l)
    print("PASSWORD CHECK:", "clean" if not leaks else f"{len(leaks)} leak(s) found")
    print("not covered: unreachable objects, other clones, GitHub pull-request refs, git-ignored files")
    sys.exit(1 if leaks else 0)


def cmd_selftest(_):
    tmp = tempfile.mkdtemp(prefix="pwtool_selftest_")
    try:
        sd = os.path.join(tmp, "secret")
        repo = os.path.join(tmp, "repo")
        os.makedirs(repo)
        me = os.path.abspath(__file__)
        sh([sys.executable, me, "gen", "--dir", sd], check=True)
        pw = open(os.path.join(sd, "password.txt")).read().strip()
        half1 = json.load(open(os.path.join(sd, "halves.json")))["first"]
        g = lambda *x: sh(["git", "-c", "user.name=t", "-c", "user.email=t@t", *x], cwd=repo, check=True)
        g("init", "-q")
        open(os.path.join(repo, "a.txt"), "w").write("nothing here\n")
        g("add", "-A"); g("commit", "-q", "-m", "clean start")
        ok = []
        r = sh([sys.executable, me, "check", "--dir", sd, "--repo", repo]); ok.append(("clean repo -> exit 0", r.returncode == 0))
        open(os.path.join(repo, "card.tsx"), "w").write(f'const word = "{half1.upper()}";\n')  # upper case: the check is case-insensitive
        g("add", "-A"); g("commit", "-q", "-m", "oops")
        r = sh([sys.executable, me, "check", "--dir", sd, "--repo", repo])
        ok.append(("planted half in the tree -> exit 1, file named", r.returncode == 1 and "card.tsx" in r.stdout and half1 not in r.stdout))
        os.remove(os.path.join(repo, "card.tsx"))
        g("add", "-A"); g("commit", "-q", "-m", "removed again")
        r = sh([sys.executable, me, "check", "--dir", sd, "--repo", repo])
        ok.append(("removed from the tree, still in history -> exit 1, commit named", r.returncode == 1 and "history commit" in r.stdout and "working tree file" not in r.stdout))
        g("checkout", "-q", "-b", pw[:4] + "-branch")  # a ref name holding a fragment is NOT a leak of the whole secret
        r = sh([sys.executable, me, "check", "--dir", sd, "--repo", repo, "--full-only"])
        ok.append(("--full-only ignores the half, history has only the half -> exit 0", r.returncode == 0))
        out = r.stdout + r.stderr
        ok.append(("the secret itself is never printed", pw not in out and half1 not in out))
        for name, good in ok:
            print(("PASS  " if good else "FAIL  ") + name)
        print(f"SELFTEST {sum(g_ for _, g_ in ok)}/{len(ok)}")
        sys.exit(0 if all(g_ for _, g_ in ok) else 1)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("gen"); g.add_argument("--dir", required=True); g.add_argument("--half-len", type=int, default=6); g.add_argument("--force", action="store_true")
    c = sub.add_parser("check"); c.add_argument("--dir", required=True); c.add_argument("--repo"); c.add_argument("--full-only", action="store_true")
    sub.add_parser("selftest")
    a = ap.parse_args()
    {"gen": cmd_gen, "check": cmd_check, "selftest": cmd_selftest}[a.cmd](a)
