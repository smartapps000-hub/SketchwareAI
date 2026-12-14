#!/usr/bin/env python3 -I
"""Read the layers of a PixelLab-style `.plp` calendar file and write a small layer map.

A `.plp` is a ZIP with `data.plab` (JSON), `thumb` and `/res/*` pictures. This script treats it as UNTRUSTED data:
it never extracts anything to disk, reads only `data.plab` (size capped) and the entry sizes, and writes one JSON file.
Run it with `python3 -I` (isolated mode: no cwd / user site on sys.path).

What it reports (from the real file, nothing invented):
  * canvas size and the editor's container size (every layer's own x / y live in container units),
  * how many layers there are, how many are locked / hidden, and which ones are locked,
  * the editable SLOTS the user changes (church name, photo placeholder, pastor, address, contact, footer name,
    footer strip, source line, footer tag) with position, size and colour,
  * the date grid (two months side by side) as columns / weekday rows,
  * the header picture entry.

The calendar files themselves are the owner's and are never committed; only this script is.

  python3 -I video/engine/rivalry/plp_layers.py <file.plp|dir> [...] --out video/out/plp/christian-layers.json
"""
from __future__ import annotations

import argparse
import collections
import json
import os
import sys
import zipfile

MAX_PLAB = 8 * 1024 * 1024        # data.plab is ~650 KB; refuse anything absurd
MAX_ENTRIES = 64

# Placeholder strings the calendars ship with, by role. Matching is by text (the layer ids shift between files).
# role -> (roman label for on-screen use, what the user types there)
SLOT_TEXT = {
    "మీ చర్చి పేరు": "church_name",          # mee charchi peru
    "ఫొటో ఇక్కడ": "photo_line_1",                       # photo ikkada
    "చేర్చుకోండి": "photo_line_2",            # cherchukondi
    "పాస్టర్ పేరు": "pastor_name",            # pastor peru
    "చర్చి చిరునామా": "church_address",   # charchi chirunama
    "సంప్రదింపు నంబరు": "contact_number",  # sampradimpu nambaru
}
ROLE_LABEL = {
    "church_name": "Church name",
    "photo_line_1": "Photo placeholder (line 1)",
    "photo_line_2": "Photo placeholder (line 2)",
    "pastor_name": "Pastor name",
    "church_address": "Church address",
    "contact_number": "Contact number",
    "footer_name": "Footer church name",
    "footer_strip": "Footer address + contact strip",
    "reading_note": "Daily reading note",
    "source_line": "Source line",
    "footer_tag": "Footer tag (AiTechApp | 2027 | n / 6)",
}


def hex_argb(v):
    """-15257792 -> '#RRGGBB' (Android-style signed ARGB int)."""
    try:
        n = int(v) & 0xFFFFFFFF
    except (TypeError, ValueError):
        return None
    return "#{:02X}{:02X}{:02X}".format((n >> 16) & 255, (n >> 8) & 255, n & 255)


def first_color(o):
    c = o.get("textTextColor")
    if isinstance(c, dict):
        iv = c.get("interval1") or next(iter(c.values()), None)
        if isinstance(iv, dict):
            return hex_argb(iv.get("textsIntervalsColor"))
    return hex_argb(c)


def load_plp(path):
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        if len(infos) > MAX_ENTRIES:
            raise ValueError(f"{path}: too many entries ({len(infos)})")
        entries = {i.filename: i.file_size for i in infos}
        info = z.getinfo("data.plab")
        if info.file_size > MAX_PLAB:
            raise ValueError(f"{path}: data.plab too large ({info.file_size} bytes)")
        data = json.loads(z.read("data.plab").decode("utf-8"))
    return data, entries


def layer(o, lid):
    return {
        "id": lid,
        "chars": len(o.get("textTextString") or ""),
        "x": o.get("shapeX"),
        "y": o.get("shapeY"),
        "size": float(o["textTextSize"]) if o.get("textTextSize") not in (None, "") else None,
        "color": first_color(o),
        "locked": bool(o.get("objectLocked")),
        "hidden": bool(o.get("objectHidden")),
        "rotation": o.get("textRotation"),
    }


def describe(path):
    data, entries = load_plp(path)
    ob = data["objectsBundle"]
    cw = collections.Counter((o.get("shapeOldContainerWidth"), o.get("shapeOldContainerHeight")) for o in ob.values())
    (cont_w, cont_h), _ = cw.most_common(1)[0]
    texts = {k: o for k, o in ob.items() if "textTextString" in o}
    others = [k for k, o in ob.items() if "textTextString" not in o]

    slots = []
    footer_candidates = []
    for k, o in texts.items():
        s = o["textTextString"]
        role = SLOT_TEXT.get(s)
        if role == "church_name" and o.get("shapeY", 0) >= 800:
            role = "footer_name"  # the same placeholder text sits in the footer, larger
        if role:
            slots.append({"role": role, "label": ROLE_LABEL[role], **layer(o, k)})
        elif o.get("shapeY", 0) >= 800:
            footer_candidates.append((o["shapeY"], k, o))
    # the other footer rows by position: 858 address + contact strip, 893 note + source (two layers), 911 tag
    footer_candidates.sort(key=lambda t: (t[0], t[2].get("shapeX", 0)))
    by_y = collections.defaultdict(list)
    for y, k, o in footer_candidates:
        by_y[y].append((k, o))
    ys = sorted(by_y)
    # classified from the bottom: the last row is the footer tag; the row above it with two layers is the reading note + source line;
    # a single-layer row is the address + contact strip
    def add(role, k, o):
        slots.append({"role": role, "label": ROLE_LABEL[role], **layer(o, k)})
    rows = list(reversed(ys))
    for n, y in enumerate(rows):
        row = sorted(by_y[y], key=lambda t: t[1].get("shapeX", 0))
        if n == 0:
            for k, o in row: add("footer_tag", k, o)
        elif len(row) >= 2:
            add("reading_note", *row[0]); add("source_line", *row[-1])
        else:
            for k, o in row: add("footer_strip", k, o)
    slots.sort(key=lambda s: (s["y"] or 0, s["x"] or 0))

    slot_ids = {s["id"] for s in slots}
    # date grid: text layers in the two month columns above the centre-box row, not slots, not locked separators
    grid = [(k, o) for k, o in texts.items() if k not in slot_ids and not o.get("objectLocked") and 90 <= o.get("shapeY", 0) < 800]
    left = [o for k, o in grid if o["shapeX"] < cont_w / 2]
    right = [o for k, o in grid if o["shapeX"] >= cont_w / 2]
    rows = sorted({o["shapeY"] for k, o in grid})
    locked = [layer(o, k) for k, o in ob.items() if o.get("objectLocked")]
    sizes = collections.Counter(round(float(o["textTextSize"]), 1) for o in texts.values() if o.get("textTextSize") not in (None, ""))

    return {
        "file": os.path.basename(path),
        "canvas": {"w": data.get("bgWidth"), "h": data.get("bgHeight")},
        "container": {"w": cont_w, "h": cont_h},
        "layers": {
            "total": len(ob),
            "text": len(texts),
            "other": len(others),
            "other_ids": others,
            "locked": len(locked),
            "hidden": sum(1 for o in ob.values() if o.get("objectHidden")),
            "locked_detail": locked,
            "unlocked": len(ob) - len(locked),
        },
        "slots": slots,
        "date_grid": {
            "layers": len(grid),
            "left_month": len(left),
            "right_month": len(right),
            "weekday_rows_y": rows,
            "text_sizes_top": sizes.most_common(6),
        },
        "date_points": [[round(o["shapeX"]), round(o["shapeY"])] for k, o in grid],
        "header_art": {"entry": "/res/HEADER_ART", "bytes": entries.get("/res/HEADER_ART"), "layer_id": others[0] if others else None,
                       "x": ob[others[0]].get("shapeX") if others else None, "y": ob[others[0]].get("shapeY") if others else None,
                       "w": float(ob[others[0]].get("shapeWidth") or 0) if others else None, "h": float(ob[others[0]].get("shapeHeight") or 0) if others else None},
        "entries": entries,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("paths", nargs="+", help=".plp files or folders holding them")
    ap.add_argument("--out", required=True)
    a = ap.parse_args(argv)
    files = []
    for p in a.paths:
        if os.path.isdir(p):
            files += sorted(os.path.join(p, n) for n in os.listdir(p) if n.lower().endswith(".plp"))
        else:
            files.append(p)
    if not files:
        print("no .plp files found", file=sys.stderr)
        return 2
    out = {"note": "Layer map read from the supplied .plp files (data.plab). Nothing here is a recording of the app.", "files": []}
    for f in files:
        out["files"].append(describe(f))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    tmp = a.out + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    os.replace(tmp, a.out)
    for d in out["files"]:
        L = d["layers"]
        print(f"{d['file']}: {L['total']} layers ({L['text']} text, {L['other']} picture), locked {L['locked']}, "
              f"slots {len(d['slots'])}, date layers {d['date_grid']['layers']} (L {d['date_grid']['left_month']} / R {d['date_grid']['right_month']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
