#!/usr/bin/env python3
"""Objective temporal-stability check for a rendered clip (supports QA criterion 'animation', defect F04).

Usage: temporal_check.py CLIP.mp4 [--size 180] [--k 4.0] [--loop]
Decodes frames with ffmpeg at reduced size, computes mean absolute difference between consecutive
frames, and flags spikes above k x median (possible flicker/pops). --loop also compares the first and
last frame (seamless-loop check). Also reports fps, resolution and whether an audio stream exists.
Use on single shots (one take); in an edited sequence every hard cut registers as a spike.
Numbers support, never replace, visual review at full size and normal speed.
"""
from __future__ import annotations

import argparse
import json
import statistics
import subprocess
import sys


def probe(path: str) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate",
                          "-show_entries", "format=duration", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    data = json.loads(out)
    v = next(s for s in data["streams"] if s["codec_type"] == "video")
    num, den = map(int, v["r_frame_rate"].split("/"))
    return {"width": v["width"], "height": v["height"], "fps": round(num / den, 3),
            "duration_s": round(float(data["format"]["duration"]), 3),
            "has_audio": any(s["codec_type"] == "audio" for s in data["streams"])}


def frame_diffs(path: str, w: int) -> tuple[list[float], float]:
    info = probe(path)
    h = int(round(info["height"] * w / info["width"] / 2) * 2)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={w}:{h}", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    n = w * h
    frames = [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]
    diffs = [sum(abs(a - b) for a, b in zip(f1, f2)) / n for f1, f2 in zip(frames, frames[1:])]
    loop = sum(abs(a - b) for a, b in zip(frames[0], frames[-1])) / n if len(frames) > 1 else 0.0
    return diffs, loop


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("clip")
    ap.add_argument("--size", type=int, default=180)
    ap.add_argument("--k", type=float, default=4.0)
    ap.add_argument("--loop", action="store_true")
    a = ap.parse_args(argv)
    info = probe(a.clip)
    diffs, loop = frame_diffs(a.clip, a.size)
    med = statistics.median(diffs) if diffs else 0.0
    thr = max(a.k * med, 1.0)
    spikes = [{"frame": i + 1, "t_s": round((i + 1) / info["fps"], 2), "diff": round(d, 2)} for i, d in enumerate(diffs) if d > thr]
    res = {**info, "frames": len(diffs) + 1, "median_diff": round(med, 3), "max_diff": round(max(diffs, default=0), 3),
           "spike_threshold": round(thr, 3), "spikes": spikes,
           "verdict": "stable" if not spikes else "inspect spikes"}
    if a.loop:
        res["loop_first_last_diff"] = round(loop, 3)
        res["loop_verdict"] = "seamless" if loop <= max(2 * med, 1.0) else "visible loop jump"
    print(json.dumps(res, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
