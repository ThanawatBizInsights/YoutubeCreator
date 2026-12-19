"""Write the Thai SRTs from remotion/src/coldbrew-science/timeline.json,
using exactly the cue formula of ColdBrewScience.tsx (snapped to the 30 fps grid).

Usage (from balena/):
  python3 coldbrew-science/export_srt.py coldbrew-science/output/X.srt            # burned cues only
  python3 coldbrew-science/export_srt.py coldbrew-science/output/X_full.srt --all # + lines printed on thumbnails
"""
import json, sys

T = json.load(open("remotion/src/coldbrew-science/timeline.json", encoding="utf-8"))
FPS = T["fps"]
seg = {s["id"]: s for s in T["voSegments"]}
toT = lambda s, ft: s["t"] + (ft - s["onset"])
win = [(toT(seg[c["seg"]], c["file"][0]), toT(seg[c["seg"]], c["file"][1])) for c in T["subtitles"]]
st = T["subtitleTiming"]
snap = lambda x: round(x * FPS) / FPS

cues = []
for i, c in enumerate(T["subtitles"]):
    a, b = win[i]
    nxt = win[i + 1] if i + 1 < len(win) else None
    end = min(b + st["tail"], nxt[0] - st["lead"] - st["gap"]) if nxt else min(b + st["lastTail"], T["durationSec"])
    cues.append((snap(a - st["lead"]), snap(end), c["text"], c.get("burn", True)))

def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

out, every = sys.argv[1], "--all" in sys.argv
rows = [c for c in cues if every or c[3]]
with open(out, "w", encoding="utf-8", newline="\n") as fh:
    for n, (a, b, text, _) in enumerate(rows, 1):
        fh.write(f"{n}\n{ts(a)} --> {ts(b)}\n{text}\n\n")
print(f"wrote {out}: {len(rows)} cues")
