#!/usr/bin/env python3
"""Prepare the six Jul-Dec 2027 PLP files for the Part 2 pack (owner's decision 8 Dec 2026, point 7).

What it does, and only this: in every sheet the logo frame (object `shape22`, image A0103, a blank cream 90 x 70 box that was
HIDDEN and LOCKED and sat across the Saturday header card and the shop strip's top edge) is moved fully inside the shop strip, over the
left flourish, resized to 130 x 84 and UNLOCKED. It stays HIDDEN, so the printed sheets and their 4K PNGs are unchanged; a shop shows the
frame in PixelLab's Layers list when it wants a logo there. PixelLab objects carry no user-assignable layer names (no name-like key exists
in data.plab), so "naming" is not possible at file level: the frame is identified by its position and thumbnail.

Safety: the source files are only read. For each file the script rewrites `data.plab` (JSON round-trips byte for byte on all six files) and
then proves, by a deep comparison of the parsed JSON and a byte comparison of every other zip entry, that shape22 is the ONLY change.
No festival date, text or other layer is touched. No password is read or written.

    python3 -I scripts/plp-part2-prep.py --src <folder with the six source PLPs> --out <empty folder outside every repository>
"""
import argparse, copy, glob, json, os, sys, zipfile

MONTHS = ["July", "August", "September", "October", "November", "December"]
LOGO_ID = "shape22"
# x, y, width, height of the logo frame inside the shop strip (strip = x 24..1416, y 1725..1834); chosen by rendering two candidates
# (A: 130 x 84 at 64,1745 covers the left flourish completely; B: 116 x 80 at 66,1738 left a flourish stub showing).
LOGO_BOX = (64, 1745, 130.0, 84.0)


def find(src, month):
    hits = glob.glob(os.path.join(src, "*_2027_%s_Print_Master.plp" % month))
    if len(hits) != 1:
        sys.exit("expected exactly one %s PLP in %s, found %d" % (month, src, len(hits)))
    return hits[0]


def deep_diff(a, b, path=""):
    out = []
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a or k not in b:
                out.append(path + "/" + k + " (added/removed)")
            else:
                out += deep_diff(a[k], b[k], path + "/" + k)
    elif a != b:
        out.append(path)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.abspath(os.path.join(here, "..", ".."))
    if os.path.abspath(args.out).startswith(repo):
        sys.exit("--out must be outside the repository")
    os.makedirs(args.out, exist_ok=True)
    if os.listdir(args.out):
        sys.exit("--out must be empty")
    x, y, w, h = LOGO_BOX
    report = []
    for m in MONTHS:
        src = find(args.src, m)
        zin = zipfile.ZipFile(src)
        raw = zin.read("data.plab")
        data = json.loads(raw.decode("utf8"))
        if json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf8") != raw:
            sys.exit(m + ": data.plab does not round-trip byte for byte; refusing to rewrite it")
        o = data["objectsBundle"][LOGO_ID]
        before = dict(hidden=o["objectHidden"], locked=o["objectLocked"], x=o["shapeX"], y=o["shapeY"], w=o["shapeWidth"], h=o["shapeHeight"], ref=o["shapeReference"])
        if before["ref"] != "A0103" or before["hidden"] is not True:
            sys.exit(m + ": %s is not the expected hidden A0103 logo frame: %r" % (LOGO_ID, before))
        edited = json.loads(raw.decode("utf8"))
        e = edited["objectsBundle"][LOGO_ID]
        e["objectLocked"] = False
        e["shapeX"], e["shapeY"] = x, y
        e["shapeWidth"], e["shapeHeight"] = str(w), str(h)
        new_raw = json.dumps(edited, ensure_ascii=False, separators=(",", ":")).encode("utf8")
        dst = os.path.join(args.out, os.path.basename(src).split("-", 1)[-1] if os.path.basename(src)[8:9] == "-" else os.path.basename(src))
        with zipfile.ZipFile(dst, "w") as zout:
            for it in zin.infolist():
                # writestr() rewrites the ZipInfo it is given (offsets, CRC): hand it a copy so the source archive stays readable
                zout.writestr(copy.copy(it), new_raw if it.filename == "data.plab" else zin.read(it.filename))
        # proof: only shape22 differs
        z2 = zipfile.ZipFile(dst)
        d2 = json.loads(z2.read("data.plab").decode("utf8"))
        diffs = deep_diff(data, d2)
        bad = [p for p in diffs if not p.startswith("/objectsBundle/" + LOGO_ID + "/")]
        other_entries_equal = all(zin.read(i.filename) == z2.read(i.filename) for i in zin.infolist() if i.filename != "data.plab")
        names_equal = [i.filename for i in zin.infolist()] == [i.filename for i in z2.infolist()]
        if bad or not other_entries_equal or not names_equal:
            sys.exit(m + ": unexpected change %r (other entries equal: %s, names equal: %s)" % (bad[:5], other_entries_equal, names_equal))
        after = d2["objectsBundle"][LOGO_ID]
        report.append(dict(month=m, file=os.path.basename(dst), objects=len(data["objectsIds"]), before=before,
                           after=dict(hidden=after["objectHidden"], locked=after["objectLocked"], x=after["shapeX"], y=after["shapeY"], w=after["shapeWidth"], h=after["shapeHeight"]),
                           changed_keys=sorted(p.split("/")[-1] for p in diffs)))
    json.dump(report, open(os.path.join(args.out, "_prep-report.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    for r in report:
        print("%-9s %3d objects  logo frame %s -> %s  keys changed: %s" % (r["month"], r["objects"], r["before"], r["after"], ",".join(r["changed_keys"])))
    print("OK: only %s changed in each of the %d files; originals untouched; wrote %s" % (LOGO_ID, len(report), args.out))


if __name__ == "__main__":
    main()
