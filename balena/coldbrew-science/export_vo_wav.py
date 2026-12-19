"""Write the narration alone, placed exactly as in the video, as a 48 kHz WAV (same length as the video).
Usage (from balena/): python3 coldbrew-science/export_vo_wav.py coldbrew-science/vo/X.wav"""
import json, subprocess, sys

T = json.load(open("remotion/src/coldbrew-science/timeline.json", encoding="utf-8"))
P, FPS = "remotion/public/", T["fps"]
f = lambda s: round(s * FPS) / FPS  # same frame snapping as the composition
args, chains, labels = [], [], []
for i, s in enumerate(T["voSegments"]):
    args += ["-i", P + T["media"]["vo"][s["take"]]]
    start = f(s["t"] + (s["file"][0] - s["onset"]))
    a, b = f(s["file"][0]), f(s["file"][0]) + f(s["file"][1] - s["file"][0])
    d = int(round(start * 1000))
    chains.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={a}:{b},asetpts=PTS-STARTPTS,"
                  f"adelay={d}|{d}[v{i}]")
    labels.append(f"[v{i}]")
fc = ";".join(chains) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=whole_dur={T['durationSec']}[o]"
subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", fc, "-map", "[o]",
                "-t", str(T["durationSec"]), "-c:a", "pcm_s24le", sys.argv[1]], check=True)
print("wrote", sys.argv[1])
