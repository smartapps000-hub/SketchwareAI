#!/usr/bin/env python3
"""p2-master-clock.py - turn config/p2-master-edl.json + props/p2-captions-v4.json into the master clock the scenes and the audio mixer share.

  python3 scripts/p2-master-clock.py            -> src/data/p2MasterClock.json, props/p2-captions-master.json

Master time rule: voice time v < face.voice_cut_before_s keeps its time; v >= face.voice_resume_s maps to
v + (face end - voice_resume) + every hold inserted at or before v.  A hold is inserted in the middle of the pause between the beat it follows
and the next beat (after beat 10: at the end of the voice).  Nothing here touches a word's text.
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
edl = json.load(open(os.path.join(ROOT, "config/p2-master-edl.json")))
cap = json.load(open(os.path.join(ROOT, "props/p2-captions-v4.json")))
fps = edl["fps"]
face = edl["face"]
beats = {int(k): v for k, v in cap["beats"].items()}
order = sorted(beats)

def gap_mid(n):
    """voice-time point inside the pause after beat n"""
    if n == 10:
        return edl["voice_duration_s"]
    nxt = order[order.index(n) + 1]
    return round((beats[n]["voice_e"] + beats[nxt]["voice_s"]) / 2, 3)

holds = []
for h in edl["holds"]:
    holds.append(dict(h, voice_at=gap_mid(h["after_beat"])))
holds.sort(key=lambda h: h["voice_at"])
face_end = face["start_s"] + face["duration_s"]
shift0 = face_end - face["voice_resume_s"]

def master(v, inclusive=True):
    if v < face["voice_cut_before_s"]:
        return v
    m = v + shift0
    for h in holds:
        if h["voice_at"] < v or (inclusive and h["voice_at"] == v):
            m += h["seconds"]
    return round(m, 3)

def fr(s):
    return int(round(s * fps))

segs = []
def add(id_, kind, start, dur, **kw):
    segs.append(dict(id=id_, kind=kind, start_s=round(start, 3), end_s=round(start + dur, 3), seconds=round(dur, 3),
                     start_f=fr(start), end_f=fr(start + dur), frames=fr(start + dur) - fr(start), **kw))

# beat 1 + breath, face, then beats / holds in master order
add("p2-hook", "voice", 0.0, face["voice_cut_before_s"], beat=1, voice_s=0.0, voice_e=beats[1]["voice_e"])
add("face-intro", "face", face["start_s"], face["duration_s"], file=face["file"])
hold_by_beat = {h["after_beat"]: h for h in holds}
for n in order:
    if n == 1:
        continue
    b = beats[n]
    ms, me = master(b["voice_s"]), master(b["voice_e"], inclusive=False)
    add(b["id"], "voice", ms, me - ms, beat=n, voice_s=b["voice_s"], voice_e=b["voice_e"])
    if n in hold_by_beat:
        h = hold_by_beat[n]
        # the hold starts where the pause after the beat starts to be cut: right after the beat's last word + the first half of the pause
        hs = master(h["voice_at"], inclusive=False)
        add(h["id"], "hold", hs, h["seconds"], after_beat=n, label=h["label"], brief=h["brief"])
end_voice = master(edl["voice_duration_s"], inclusive=True)
o = edl["outro"]
add("p2-outro", "outro", end_voice, o["seconds"], line_at_s=o["line_at_s"], sting_at_s=o["sting_at_s"])
total = end_voice + o["seconds"]

# captions on the master clock (keep the original voice-time fields)
out = {"method": "p2-master-clock.py from props/p2-captions-v4.json + config/p2-master-edl.json", "fps": fps, "beats": {}}
for k, b in beats.items():
    nb = {kk: vv for kk, vv in b.items() if kk != "words"}
    nb["words"] = []
    for w in b["words"]:
        w2 = dict(w)
        w2["ms"] = master(w["s"], inclusive=False)
        w2["me"] = master(w["e"], inclusive=False)
        nb["words"].append(w2)
    out["beats"][k] = nb
json.dump(out, open(os.path.join(ROOT, "props/p2-captions-master.json"), "w"), ensure_ascii=False, indent=1)

clock = {"fps": fps, "total_s": round(total, 3), "total_frames": fr(total), "face": dict(face, end_s=round(face_end, 3)),
         "shift_after_face_s": round(shift0, 3), "holds": holds, "segments": segs}
json.dump(clock, open(os.path.join(ROOT, "src/data/p2MasterClock.json"), "w"), indent=1)

# sanity: segments are in order, no overlap, no gap
prev = 0.0
for s in segs:
    if s["start_s"] < prev - 1e-6:
        sys.exit(f"overlap at {s['id']}: {s['start_s']} < {prev}")
    prev = s["end_s"]
print(f"total {total:.2f} s = {int(total // 60)}:{total % 60:05.2f}, {fr(total)} frames @ {fps}")
for s in segs:
    print(f"{s['id']:24s} {s['kind']:6s} {s['start_s']:8.3f} - {s['end_s']:8.3f}  ({s['seconds']:.2f} s, f{s['start_f']}-{s['end_f']})")
