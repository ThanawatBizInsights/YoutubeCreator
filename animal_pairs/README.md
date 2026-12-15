# Animal Pairs 1 – subtitles

The subtitles are burned into `output/Animal_Pairs_1_subtitled.mp4`, made from `Animal_Pairs_1.mp4`. The video is 1080 × 1920, 30 fps and 28.0 s. The original audio is copied unchanged.

- **Transcript:** Whisper large-v3 transcribed the narration as English with word timings. The names are high-confidence: Momo 0.98, Iris 0.99, Nori 0.97.
- **Cues:** 9 cues, at most two lines each. Each starts with its first word and ends about 0.2 s after its last word. Every line was measured with the real font so it fits inside 70 px side margins.
- **Look:** Fredoka SemiBold 70 px, white, with a 6 px warm brown outline and a soft shadow, plus a short fade in and out.
  - Cues 1–7 sit in the lower area, above the bottom UI zone.
  - The two end-card cues sit at the top, above the app icon, so they never cover the App Store badge.
- **Files:**
  - `Animal_Pairs_1.srt`: sidecar subtitles for upload platforms.
  - `Animal_Pairs_1.ass`: the styled version that gets burned in.
  - `build_subs.py`: writes both from one cue list. Edit the text or timing there.

## Rebuild

```bash
python3 build_subs.py
ffmpeg -i Animal_Pairs_1.mp4 -vf "ass=Animal_Pairs_1.ass:fontsdir=fonts" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart output/Animal_Pairs_1_subtitled.mp4
```
