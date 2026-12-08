#!/usr/bin/env python3
"""Part 2 festival-panel edits (owner's decision 8 Dec 2026, second directive, point C), applied on top of the logo-frame sheets.

Two edits, nothing else:
  AUGUST   the two Krishnashtami variants that were hidden on purpose, "24 కృష్ణాష్టమి (ఏపీ సెలవు)" and "26 కృష్ణాష్టమి (టీజీ ఉత్తర్వు)",
           are shown, and the rows below them move down so the list stays in date order with no two rows on the same line
           (24 / 25 / 26 are three rows, 25 = the tithi day, kept as printed).  16 rows at the 25 px step end at y 1139 + 24, inside the
           panel frame (shape49, y 708 + 476 = 1184).
  DECEMBER one row added, "26  క్రిస్మస్ మరుసటి రోజు (టీజీ)" (Telangana general holiday, the day after Christmas), cloned from the 25 Dec row;
           the 27 Dec row moves down one step (33 px).  11 rows at the 33 px step end at y 1094 + 28, inside the frame.
Optional holidays are not added.  July, September, October and November are copied byte for byte.

Proof for every file: parsed `data.plab` compared with the source, only the listed object ids differ (and, in December, objectsIds gains the two
new ids); every other zip entry is byte-equal; entry names and order are equal.  The thumbnail entry is NOT regenerated (it is PixelLab's own picture
of the earlier layout; PixelLab redraws it on the first save).

    python3 -I scripts/plp-part2-festivals.py --src <folder with the six logo-frame PLPs> --out <empty folder outside every repository>
"""
import argparse, copy, glob, json, os, shutil, sys, zipfile

MONTHS = ["July", "August", "September", "October", "November", "December"]

# August: (id, new shapeY).  Rows are 25 px apart starting at 764; 16 rows in date order.
AUG_UNHIDE = ["text2214", "text2215", "text2218", "text2219"]
AUG_MOVE = {  # id -> y
    "text2216": 1039, "text2217": 1039,   # 25 Aug  శ్రీకృష్ణాష్టమి
    "text2220": 1089, "text2221": 1089,   # 28 Aug  అజ ఏకాదశి
    "text2222": 1114, "text2223": 1114,   # 29 Aug  ప్రదోషం
    "text2224": 1139, "text2225": 1139,   # 31 Aug  అమావాస్య
}
AUG_EXPECT_Y = {"text2214": 1014, "text2215": 1014, "text2218": 1064, "text2219": 1064}  # already in place

DEC_NEW_DATE, DEC_NEW_NAME = "text9201", "text9202"
DEC_NAME = "క్రిస్మస్ మరుసటి రోజు (టీజీ)"
DEC_ROW_Y = 1061
DEC_MOVE = {"text3211": 1094, "text3212": 1094}   # 27 Dec అమావాస్య
OCT_TG_DATE_ID = "text3209"                         # the "10  దసరా మరుసటి రోజు (టీజీ)" date: its colour marks a Telangana holiday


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


def dump(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf8")


def set_text(obj, s):
    obj["textTextString"] = s
    for key in ("textTextColor", "textTextFont"):
        for iv in obj[key].values():
            iv["textsIntervalsEnd"] = len(s)


def edit_august(data):
    ob = data["objectsBundle"]
    for i in AUG_UNHIDE:
        if ob[i]["objectHidden"] is not True or float(ob[i]["shapeY"]) != AUG_EXPECT_Y[i]:
            sys.exit("August %s is not the expected hidden variant row" % i)
        ob[i]["objectHidden"] = False
    for i, y in AUG_MOVE.items():
        if ob[i]["objectHidden"] is not False:
            sys.exit("August %s should be visible" % i)
        ob[i]["shapeY"] = y
    return set(AUG_UNHIDE) | set(AUG_MOVE)


def edit_december(data, tg_date_color):
    ob = data["objectsBundle"]
    ids = data["objectsIds"]
    if DEC_NEW_DATE in ob or DEC_NEW_NAME in ob:
        sys.exit("December already has the new row ids")
    if ob["text3207"]["textTextString"] != "25" or ob["text3211"]["textTextString"] != "27":
        sys.exit("December rows 25 / 27 are not where expected")
    d = copy.deepcopy(ob["text3207"])
    n = copy.deepcopy(ob["text3208"])
    set_text(d, "26")
    set_text(n, DEC_NAME)
    for iv in d["textTextColor"].values():
        iv["textsIntervalsColor"] = tg_date_color
    d["textReference"], n["textReference"] = "T9201", "T9202"
    d["shapeY"] = n["shapeY"] = DEC_ROW_Y
    ob[DEC_NEW_DATE], ob[DEC_NEW_NAME] = d, n
    pos = ids.index("text3208") + 1
    ids[pos:pos] = [DEC_NEW_DATE, DEC_NEW_NAME]
    for i, y in DEC_MOVE.items():
        ob[i]["shapeY"] = y
    return {DEC_NEW_DATE, DEC_NEW_NAME} | set(DEC_MOVE)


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
    oct_data = json.loads(zipfile.ZipFile(find(args.src, "October")).read("data.plab").decode("utf8"))
    oc = oct_data["objectsBundle"][OCT_TG_DATE_ID]
    if oc["textTextString"] != "10":
        sys.exit("October %s is not the 10 Oct date row" % OCT_TG_DATE_ID)
    tg_date_color = oc["textTextColor"]["interval1"]["textsIntervalsColor"]
    report = []
    for m in MONTHS:
        src = find(args.src, m)
        dst = os.path.join(args.out, os.path.basename(src))
        if m not in ("August", "December"):
            shutil.copyfile(src, dst)
            if open(src, "rb").read() != open(dst, "rb").read():
                sys.exit(m + ": copy differs")
            report.append(dict(month=m, edited=False))
            continue
        zin = zipfile.ZipFile(src)
        raw = zin.read("data.plab")
        data = json.loads(raw.decode("utf8"))
        if dump(data) != raw:
            sys.exit(m + ": data.plab does not round-trip byte for byte")
        edited = json.loads(raw.decode("utf8"))
        touched = edit_august(edited) if m == "August" else edit_december(edited, tg_date_color)
        new_raw = dump(edited)
        with zipfile.ZipFile(dst, "w") as zout:
            for it in zin.infolist():
                zout.writestr(copy.copy(it), new_raw if it.filename == "data.plab" else zin.read(it.filename))
        z2 = zipfile.ZipFile(dst)
        d2 = json.loads(z2.read("data.plab").decode("utf8"))
        diffs = deep_diff(data, d2)
        allowed = tuple("/objectsBundle/%s" % i for i in touched) + (("/objectsIds",) if m == "December" else ())
        bad = [p for p in diffs if not p.startswith(allowed)]
        entries_equal = all(zin.read(i.filename) == z2.read(i.filename) for i in zin.infolist() if i.filename != "data.plab")
        names_equal = [i.filename for i in zin.infolist()] == [i.filename for i in z2.infolist()]
        ids_ok = (d2["objectsIds"] == data["objectsIds"]) if m == "August" else (
            [i for i in d2["objectsIds"] if i not in (DEC_NEW_DATE, DEC_NEW_NAME)] == data["objectsIds"] and len(d2["objectsIds"]) == len(data["objectsIds"]) + 2)
        if bad or not entries_equal or not names_equal or not ids_ok:
            sys.exit("%s: unexpected change %r (entries equal %s, names equal %s, ids ok %s)" % (m, bad[:5], entries_equal, names_equal, ids_ok))
        report.append(dict(month=m, edited=True, objects_before=len(data["objectsIds"]), objects_after=len(d2["objectsIds"]), touched=sorted(touched)))
    json.dump(report, open(os.path.join(args.out, "_festivals-report.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    for r in report:
        print(r)
    print("OK: only the listed festival rows changed in August and December; the other four files are byte-identical copies; wrote", args.out)


if __name__ == "__main__":
    main()
