#!/usr/bin/env python3
"""Build a calendar download pack: the PLP files + one true-4K print PNG per PLP, in a password ZIP (CLAUDE.md Rule I).

  python3 -I scripts/plp-print-pack.py --plp-dir DIR --out-dir DIR --zip-name AiTechApp_2027_Calendars_Jan-Jun_PLP.zip \
          --password-file /path/outside/the/repo/pw.txt [--scale 2]

DIR holds the six `AiTechApp_<year>_<Month>_Print_Master.plp`. For each one:
  1. render it with plp-render.py at --scale 2 (the "ultra" size: 2880 x 3840 for the 1440 x 1920 canvas; never 8K),
  2. rewrite the PNG without touching a pixel: 8-bit RGB (no alpha), sRGB chunk, gAMA 45455, pHYs 300 DPI (11811 px/m),
  3. check it (pixels equal to the render, at least 2160 px wide, chunks present).
Then it makes the ZIP (ZipCrypto, stored, flat: PLP bytes unchanged + the PNGs) and checks it the way a viewer meets it
(wrong password fails, right one tests clean, every file's sha256 equals its source, nothing is AES). The password is
read from a file and never printed or written anywhere; `zip -P` shows it in the process list while zip runs, so run
this on a machine you own or a cloud session, not on a shared host.
It does not host anything and does not say a print app accepts the file: see Rule I for the checks done by eye and the limits.
"""
import argparse, glob, hashlib, io, os, re, struct, subprocess, sys, tempfile, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
RENDER = os.path.join(HERE, "plp-render.py")
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def chunks(data):
    assert data[:8] == b"\x89PNG\r\n\x1a\n", "not a PNG"
    i = 8
    while i < len(data):
        n, = struct.unpack(">I", data[i:i + 4])
        yield data[i + 4:i + 8], data[i + 8:i + 8 + n]
        i += 12 + n


def chunk(typ, body):
    return struct.pack(">I", len(body)) + typ + body + struct.pack(">I", zlib.crc32(typ + body) & 0xFFFFFFFF)


def normalise(src, dst):
    """Same pixels, 8-bit RGB, sRGB + gAMA + pHYs 300 DPI (Pillow writes pHYs, the other two are inserted after IHDR)."""
    from PIL import Image
    im = Image.open(src).convert("RGB")
    buf = io.BytesIO()
    im.save(buf, "PNG", optimize=True, compress_level=9, dpi=(300, 300))
    out = [b"\x89PNG\r\n\x1a\n"]
    for typ, body in chunks(buf.getvalue()):
        if typ in (b"sRGB", b"gAMA", b"cHRM", b"iCCP"):
            continue
        out.append(chunk(typ, body))
        if typ == b"IHDR":
            out.append(chunk(b"sRGB", b"\x00"))
            out.append(chunk(b"gAMA", struct.pack(">I", 45455)))
    with open(dst, "wb") as f:
        f.write(b"".join(out))


def check_png(png, raw, min_width):
    from PIL import Image, ImageChops
    data = open(png, "rb").read()
    seen, ihdr, phys = [], None, None
    for typ, body in chunks(data):
        seen.append(typ)
        if typ == b"IHDR":
            ihdr = struct.unpack(">IIBBBBB", body)
        if typ == b"pHYs":
            phys = struct.unpack(">IIB", body)
    w, h, depth, ctype = ihdr[0], ihdr[1], ihdr[2], ihdr[3]
    problems = []
    if w < min_width:
        problems.append(f"width {w} < {min_width}")
    if depth != 8 or ctype != 2:
        problems.append(f"bit depth {depth} / colour type {ctype} (want 8 / 2, RGB without alpha)")
    if b"sRGB" not in seen:
        problems.append("no sRGB chunk")
    if not phys or phys[2] != 1 or round(phys[0] * 0.0254) != 300:
        problems.append("pHYs is not 300 DPI")
    a, b = Image.open(png).convert("RGB"), Image.open(raw).convert("RGB")
    if a.size != b.size or ImageChops.difference(a, b).getbbox() is not None:
        problems.append("pixels differ from the render")
    return (w, h), problems


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plp-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--zip-name", required=True)
    ap.add_argument("--password-file", required=True)
    ap.add_argument("--scale", type=float, default=2)
    ap.add_argument("--min-width", type=int, default=2160)
    ap.add_argument("--raw-dir", help="reuse renders named <Month>.png from here instead of rendering again (a rerun)")
    a = ap.parse_args()

    here = os.path.realpath(HERE)
    for p in (a.password_file, a.out_dir):
        if os.path.realpath(p).startswith(os.path.realpath(os.path.join(here, "..", "..")) + os.sep):
            sys.exit(f"refusing {p}: keep the password file and the output outside the repository")
    password = open(a.password_file, encoding="utf8").read().strip()
    if not password:
        sys.exit("empty password file")

    plps = sorted(glob.glob(os.path.join(a.plp_dir, "AiTechApp_*_Print_Master.plp")),
                  key=lambda p: MONTHS.index(re.search(r"_(" + "|".join(MONTHS) + r")_Print_Master", p).group(1)))
    if len(plps) != 6:
        sys.exit(f"expected 6 PLP files in {a.plp_dir}, found {len(plps)}")
    os.makedirs(a.out_dir, exist_ok=True)
    pack = os.path.join(a.out_dir, "pack")
    raw = a.raw_dir or os.path.join(a.out_dir, "raw")
    os.makedirs(pack, exist_ok=True)
    os.makedirs(raw, exist_ok=True)

    expected = {}  # name in the ZIP -> sha256 of its source
    for plp in plps:
        base = os.path.basename(plp)
        month = re.search(r"_(" + "|".join(MONTHS) + r")_Print_Master", base).group(1)
        r = os.path.join(raw, month + ".png")
        if not (a.raw_dir and os.path.exists(r)):
            res = run([sys.executable, RENDER, plp, r, "--scale", str(a.scale)])
            if res.returncode != 0 or not os.path.exists(r):
                sys.exit(f"render of {base} failed:\n{res.stdout}\n{res.stderr}")
            for line in (res.stdout + res.stderr).splitlines():
                if line.startswith("note:"):
                    print(f"  {month}: {line}")
        png_name = base.replace(".plp", "_4K.png")
        png = os.path.join(pack, png_name)
        normalise(r, png)
        size, problems = check_png(png, r, a.min_width)
        print(f"{month}: {size[0]}x{size[1]}  {'OK' if not problems else 'FAIL ' + '; '.join(problems)}")
        if problems:
            sys.exit(1)
        with open(plp, "rb") as s, open(os.path.join(pack, base), "wb") as d:
            d.write(s.read())
        expected[base] = sha(plp)
        expected[png_name] = sha(png)

    zip_path = os.path.join(a.out_dir, a.zip_name)
    if os.path.exists(zip_path):
        os.remove(zip_path)
    names = sorted(expected)
    res = run(["zip", "-0", "-X", "-q", "-P", password, zip_path] + names, cwd=pack)
    if res.returncode != 0:
        sys.exit("zip failed: " + res.stderr.replace(password, "<password>"))

    # how a viewer meets it
    bad = run(["unzip", "-P", "wrong-password-check", "-t", zip_path])
    if bad.returncode == 0:
        sys.exit("FAIL: the ZIP opened with a wrong password")
    good = run(["unzip", "-P", password, "-t", zip_path])
    if good.returncode != 0 or "No errors detected" not in good.stdout:
        sys.exit("FAIL: unzip -t with the real password: " + good.stdout[-300:].replace(password, "<password>"))
    verbose = run(["unzip", "-Z", "-v", zip_path]).stdout
    if re.search(r"AES|WinZip", verbose):
        sys.exit("FAIL: AES entries (ZArchiver needs ZipCrypto)")
    if verbose.count("none (stored)") != len(expected) or verbose.count("encrypted") < len(expected):
        sys.exit("FAIL: entries are not all stored + encrypted")
    with tempfile.TemporaryDirectory() as tmp:
        ex = run(["unzip", "-q", "-P", password, zip_path, "-d", tmp])
        if ex.returncode != 0:
            sys.exit("FAIL: extraction")
        got = sorted(os.listdir(tmp))
        if got != names:
            sys.exit(f"FAIL: ZIP holds {got}, expected {names}")
        for n in names:
            if sha(os.path.join(tmp, n)) != expected[n]:
                sys.exit(f"FAIL: {n} differs from its source after extraction")
    print(f"ZIP OK: {len(names)} files, {os.path.getsize(zip_path)} bytes, sha256 {sha(zip_path)}")
    print("Still by eye (Rule I): contact sheet, a PLP-thumbnail parity pair, a 100 % crop of the smallest Telugu lines; "
          "and the password joined from the video's own card frames must open this ZIP.")


if __name__ == "__main__":
    main()
