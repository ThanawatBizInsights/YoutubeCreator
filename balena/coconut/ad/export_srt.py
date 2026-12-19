"""Write the Thai SRT from remotion/src/coconut-ad/timeline.json.

Uses the same cue formula as CoconutColdBrewAd.tsx (subtitleCues): cue = speech window - lead,
ending at min(speech end + tail, next speech start - lead - gap); the last cue ends at speech end + lastTail.
Usage (from balena/): python3 coconut/ad/export_srt.py coconut/ad/output/balena-coconut-cold-brew-ad-th.srt
"""
import json, sys
from pathlib import Path

T = json.loads((Path(__file__).resolve().parents[2] / "remotion/src/coconut-ad/timeline.json").read_text(encoding="utf-8"))
segs = {s["id"]: s for s in T["voSegments"]}
st = T["subtitleTiming"]
win = [(segs[c["seg"]]["t"] + c["file"][0] - segs[c["seg"]]["onset"], segs[c["seg"]]["t"] + c["file"][1] - segs[c["seg"]]["onset"]) for c in T["subtitles"]]

def ts(x: float) -> str:
    # snap to the 30 fps frame grid the video uses
    ms = round(round(x * T["fps"]) / T["fps"] * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

out = []
for i, (c, (a, b)) in enumerate(zip(T["subtitles"], win)):
    start = a - st["lead"]
    end = min(b + st["tail"], win[i + 1][0] - st["lead"] - st["gap"]) if i + 1 < len(win) else min(b + st["lastTail"], T["durationSec"])
    out.append(f"{i + 1}\n{ts(start)} --> {ts(end)}\n{c['text']}\n")
Path(sys.argv[1]).write_text("\n".join(out), encoding="utf-8")
print("\n".join(out))
