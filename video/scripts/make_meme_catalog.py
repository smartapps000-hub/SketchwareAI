#!/usr/bin/env python3
"""Build public/assets/sfx/telugu-memes/meme-catalog.json from the owner's meme clips.

The clips are only READ (decoded to PCM in memory); nothing is re-encoded or written next to them.
Run from video/:  python3 -I scripts/make_meme_catalog.py public/assets/sfx/telugu-memes

Per clip: size + sha256, codec facts, duration in seconds and in 60 fps frames, integrated loudness
and true peak (ffmpeg EBU R128 scanner), lead-in / tail silence in frames, a per-frame RMS envelope
(0-100 of the clip's own loudest frame) for mouth / head-screen sync, syllable peaks (frames),
exact and near duplicates, and the scene the teaser uses it in.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

FPS = 60
SR = 48000  # decode rate: 800 samples per 60 fps frame
HOP = SR // FPS
SILENCE_DB = -45.0  # absolute floor for "sound starts / ends"
SILENCE_REL_DB = 35.0  # and within this many dB of the clip's loudest frame

# Teaser use (owner's directive, 5 Dec 2026). Archetypes: .claude/skills/character-animator/.
SCENES = {
    "First shot.mp3": {
        "act": "act03",
        "at_s": 15.2,
        "archetype": "Venu Madhav",
        "action": "1.6x -> 1.0x zoom-back on Chitti, heroic low angle",
    },
    "Thanks darling.mp3": {
        "act": "act04",
        "at_s": 27.5,
        "archetype": "Brahmanandam",
        "action": "flying kiss with heart sparkles, then a welcoming hug",
    },
}


def slug(name: str) -> str:
    s = re.sub(r"\.mp3$", "", name.strip(), flags=re.I)
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()
    return s


def probe(path: Path) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "format=duration,bit_rate:stream=codec_name,sample_rate,channels",
         "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    st = j["streams"][0]
    return {
        "codec": st.get("codec_name"),
        "sample_rate": int(st.get("sample_rate", 0)),
        "channels": int(st.get("channels", 0)),
        "bit_rate": int(j["format"].get("bit_rate", 0) or 0),
        "container_duration_s": round(float(j["format"]["duration"]), 4),
    }


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR),
         "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<f4").astype(np.float64)


def loudness(path: Path) -> dict:
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
         "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    summary = err[err.rfind("Summary:"):] if "Summary:" in err else err
    i = re.search(r"I:\s+(-?[\d.]+|-inf)\s+LUFS", summary)
    tp = re.search(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS", summary)
    f = lambda m: None if (m is None or m.group(1) == "-inf") else float(m.group(1))
    return {"integrated_lufs": f(i), "true_peak_dbtp": f(tp)}


def envelope(pcm: np.ndarray):
    n = int(np.ceil(len(pcm) / HOP))
    pad = np.zeros(n * HOP)
    pad[: len(pcm)] = pcm
    rms = np.sqrt(np.mean(pad.reshape(n, HOP) ** 2, axis=1))
    db = 20 * np.log10(np.maximum(rms, 1e-9))
    return rms, db


def silences(db: np.ndarray):
    floor = max(SILENCE_DB, float(db.max()) - SILENCE_REL_DB)
    loud = np.where(db > floor)[0]
    if len(loud) == 0:
        return len(db), len(db), floor
    return int(loud[0]), int(len(db) - 1 - loud[-1]), floor


def syllable_peaks(env: np.ndarray, min_gap: int = 6, min_level: int = 35):
    """Local maxima of the 3-frame smoothed envelope, at least min_gap frames apart."""
    if len(env) < 3:
        return []
    sm = np.convolve(env, np.ones(3) / 3, mode="same")
    cand = [i for i in range(1, len(sm) - 1)
            if sm[i] >= sm[i - 1] and sm[i] > sm[i + 1] and sm[i] >= min_level]
    cand.sort(key=lambda i: -sm[i])
    picked = []
    for i in cand:
        if all(abs(i - p) >= min_gap for p in picked):
            picked.append(i)
    return sorted(picked)


def main(folder: str) -> None:
    root = Path(folder)
    # A " (1)" copy sorts after its original, so the original keeps the name and the copy is the dup.
    files = sorted((p for p in root.iterdir() if p.suffix.lower() == ".mp3"),
                   key=lambda p: (re.sub(r" \(\d+\)(?=\.mp3$)", "", p.name, flags=re.I).lower(),
                                  bool(re.search(r" \(\d+\)\.mp3$", p.name, flags=re.I)), p.name))
    clips, envs, by_sha = [], {}, {}
    for p in files:
        data = p.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        info = probe(p)
        pcm = decode(p)
        rms, db = envelope(pcm)
        peak = float(rms.max()) or 1e-9
        env = np.round(rms / peak * 100).astype(int)
        lead, tail, floor = silences(db)
        frames = len(env)
        entry = {
            "id": slug(p.name),
            "file": p.name,
            "src": f"assets/sfx/telugu-memes/{p.name}",
            "bytes": len(data),
            "sha256": sha,
            **info,
            "duration_s": round(len(pcm) / SR, 4),
            "frames60": frames,
            **loudness(p),
            "lead_in_frames": lead,
            "tail_frames": tail,
            "voiced_frames": max(0, frames - lead - tail),
            "silence_floor_dbfs": round(floor, 1),
            "syllable_peak_frames": syllable_peaks(env),
            "envelope": env.tolist(),
            "duplicate_of": None,
            "near_duplicate_of": None,
            "scene": SCENES.get(p.name),
        }
        if sha in by_sha:
            entry["duplicate_of"] = by_sha[sha]
        else:
            by_sha[sha] = p.name
        envs[p.name] = env.astype(float)
        clips.append(entry)

    # Near duplicates: same length within 2 frames and envelopes correlated above 0.98.
    names = [c["file"] for c in clips]
    for a_i, a in enumerate(clips):
        if a["duplicate_of"]:
            continue
        for b in clips[:a_i]:
            ea, eb = envs[a["file"]], envs[b["file"]]
            if abs(len(ea) - len(eb)) > 2 or b["near_duplicate_of"] or b["duplicate_of"]:
                continue
            n = min(len(ea), len(eb))
            if n < 10 or ea[:n].std() == 0 or eb[:n].std() == 0:
                continue
            r = float(np.corrcoef(ea[:n], eb[:n])[0, 1])
            if r > 0.98:
                a["near_duplicate_of"] = {"file": b["file"], "envelope_correlation": round(r, 4)}
                break

    catalog = {
        "about": ("Telugu meme dialogue clips from the owner's 'Telugu memes audio.zip', unaltered "
                  "(byte-identical to the zip; sha256 per clip). The MP3s are third-party film audio "
                  "and stay out of this public repository (video/.gitignore); this catalog is the "
                  "only tracked file in the folder."),
        "fps": FPS,
        "envelope": ("per 1/60 s frame: RMS of the mono mix, 0-100 of the clip's own loudest frame; "
                     "drives Chitti's head-screen waveform and mouth"),
        "silence_rule": f"a frame is silent below max({SILENCE_DB} dBFS, loudest frame - {SILENCE_REL_DB} dB)",
        "count": len(clips),
        "built_with": "scripts/make_meme_catalog.py",
        "clips": clips,
    }
    out = root / "meme-catalog.json"
    tmp = out.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(catalog, ensure_ascii=True, separators=(",", ":")) + "\n")
    tmp.replace(out)
    dups = [c for c in clips if c["duplicate_of"] or c["near_duplicate_of"]]
    print(f"{len(clips)} clips, {sum(c['frames60'] for c in clips)} frames total, "
          f"{len(dups)} duplicates -> {out}")
    for c in dups:
        print("  dup:", c["file"], "->", c["duplicate_of"] or c["near_duplicate_of"])
    for c in clips:
        if c["scene"]:
            print(f"  scene: {c['file']} {c['duration_s']} s = {c['frames60']} f, lead {c['lead_in_frames']} f, "
                  f"tail {c['tail_frames']} f, {c['integrated_lufs']} LUFS, TP {c['true_peak_dbtp']}, "
                  f"syllables {c['syllable_peak_frames']}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/assets/sfx/telugu-memes")
