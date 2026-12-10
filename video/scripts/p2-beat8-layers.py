#!/usr/bin/env python3
"""p2-beat8-layers.py - text-layer data of the December and August Part 2 sheets for the Beat 8 typing animations (data only, no layout).

  python3 -I scripts/p2-beat8-layers.py <folder with the six .plp> [--out src/data/p2Beat8Layers.json]

For each month: canvas size, every TEXT layer in z-order with id, string, x / y (PixelLab's shapeX / shapeY on the 1440 x 1920 canvas), font size,
colour, font file name, hidden / locked flags and an area tag (shop strip, header, special-tithi box, festival list, legend, footer, grid).
Nothing is changed in a .plp.  The strings are the sheets' own printed text (festival names, dates), no password and no personal data.
"""
import json, os, sys, zipfile

SHOP = {"text14", "text15"}
HEADER = {f"text{n}" for n in range(333, 339)}
TITHI = {f"text{n}" for n in range(36, 49)}
LEGEND = {f"text{n}" for n in list(range(25, 34)) + [1239, 1240, 1241]}
FOOTER = {"text2", "text4", "text5", "text10", "text11"} | {f"text900{n}" for n in range(1, 7)}

def area(oid, o):
    if oid in SHOP: return "shop_strip"
    if oid in HEADER: return "header"
    if oid in TITHI: return "special_tithi_box"
    if oid in LEGEND: return "legend"
    if oid in FOOTER: return "footer"
    y = o.get("shapeY", 0)
    if oid == "text51" or (o.get("shapeX", 0) >= 1040 and 715 <= y <= 1600):
        return "festival_list"
    return "grid_or_other"

def argb(v):
    v &= 0xFFFFFFFF
    return "#%02X%02X%02X" % ((v >> 16) & 255, (v >> 8) & 255, v & 255)

def main():
    folder = sys.argv[1]
    out = "src/data/p2Beat8Layers.json"
    if "--out" in sys.argv:
        out = sys.argv[sys.argv.index("--out") + 1]
    res = {}
    for month in ("December", "August"):
        p = os.path.join(folder, f"AiTechApp_2027_{month}_Print_Master.plp")
        d = json.loads(zipfile.ZipFile(p).read("data.plab"))
        ob = d["objectsBundle"]
        layers = []
        for oid in d["objectsIds"]:
            o = ob.get(oid)
            if not o or "textTextString" not in o:
                continue
            col = next(iter(o.get("textTextColor", {}).values()), {}).get("textsIntervalsColor")
            font = next(iter(o.get("textTextFont", {}).values()), {}).get("textsIntervalsFont", "")
            layers.append({"id": oid, "text": o["textTextString"], "x": o.get("shapeX"), "y": o.get("shapeY"),
                           "size": o.get("textTextSize"), "color": argb(col) if col is not None else None,
                           "font": os.path.basename(font), "hidden": bool(o.get("objectHidden")), "locked": bool(o.get("objectLocked")),
                           "area": area(oid, o)})
        counts = {}
        for l in layers:
            counts[l["area"]] = counts.get(l["area"], 0) + 1
        res[month] = {"canvas": [d.get("bgWidth", 1440), d.get("bgHeight", 1920)], "text_layers": len(layers), "by_area": counts, "layers": layers}
        print(month, len(layers), counts)
    json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote", out, os.path.getsize(out), "bytes")

main()
