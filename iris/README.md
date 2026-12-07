# Iris – violin reel

`output/Iris-Violin-Cinematic.mp4`: a 26.3 s vertical reel with no text. It is 1080 × 1920, 30 fps, H.264 High with AAC 48 kHz stereo, at −15.9 LUFS and −1.6 dBTP.

It uses one continuous passage of Iris's performance from `GH010462.mp4`, at its original speed with its original synced audio, the piano accompaniment included. The original file is kept untouched and read-only in `source/iris/`, with sha256 `9dc9342f…50fef0`.

## Source (inspected with FFmpeg)

The file is not what the brief described (512 × 910, 30 fps). It is a GoPro file: 2704 × 1520 stored with a 90° rotation, so it displays as **1520 × 2704** at **50 fps**, 70.2 s long, with AAC 48 kHz stereo.

The shot is full-length, with the bright window behind her, the upright piano with its accompanist to the right, and a music stand.

The camera drifts slowly, up to ±60 px vertically and ±14 px horizontally. I measured this drift and the crop follows it.

## The musical ending (confirmed against the audio)

| Source time | Picture | Audio |
|---|---|---|
| 31.55–31.85 s | — | The only real rest in the second half (−40 dB). The next phrase starts at 31.9 s. **The reel starts at 31.80 s.** |
| 54.6 s | Final cadence | — |
| 55.6 s | Last down-bow | Last note |
| 56.7–57.0 s | **Bow lifts off the string** | The note decays to the room floor by 56.9 s |
| 57.4 s | — | Talking begins, so **the audio fades out by 57.32 s** |
| 57.5 s | She lowers the violin and relaxes | — |
| 58.0 s | The pianist stands up | — |
| 57.45–58.10 s | Picture holds and fades to black | — |

The bow lift is at about 0:57, slightly before the 0:58 in the brief.

## The edit (Remotion, `balena/remotion/src/iris/IrisViolinCinematic.tsx`, composition `Iris-Violin-Cinematic`)

Every edit decision sits in the `IRIS` block at the top of the file. These are the camera keyframes; reel time 0 equals source 31.80 s, and zoom 1 is the full frame:

| Reel time | Source time | Zoom | What |
|---|---|---|---|
| 0–4.3 s | 31.8–36.1 s | 1.95 → 1.88 | Modest crop on her face, violin and bow hand, drifting slowly |
| 4.3–8.6 s | 36.1–40.4 s | → 1.08 | After the breath at 36.1 s, eases out to the whole room: window, piano and pianist |
| 12.95–15.9 s | 44.75–47.7 s | 1.10 → 1.42 | One subtle push-in at the phrase change at 44.75 s (a −40 dB breath). She stays full-length |
| to 26.3 s | to 58.1 s | → 1.48 | Creeps in through the ending |

- **Fades:** 0.3 s fade-in from black at the start; 0.65 s fade to black after the bow lift.
- **Sharpness:** the tightest crop uses about 780 × 1390 source pixels, an upscale of 1.4×. No sharpening is applied.
- **Drift:** the crop follows the smoothed camera drift in `drift.json`, measured by phase correlation on the ceiling and window.
- **Grade** (an SVG filter plus two soft overlays):
  - a tone curve that lifts the shadows with the blacks anchored (face 0.13 → about 0.19)
  - a highlight shoulder that rolls the top end off to 0.94, which tames the window
  - warmth: R ×1.035, B ×0.95
  - saturation ×1.06
  - a soft-light relight window that tracks Iris
  - a light vignette

The reel has no text, titles, graphics or logos.

## Media preparation (FFmpeg, `iris/prepare.sh`)

- **`iris_mezz.mp4`** is the picture from source 31.0–59.0 s, rotated upright, CRF 12, at the original 50 fps. Remotion samples it at 30 fps. Its first frame matches source 31.00 s at 55.8 dB PSNR, against 46.7 dB one frame either side.
- **`iris_audio.wav`** is the audio from source 31.80–57.32 s with a 50 Hz high-pass, short fades, and a two-pass loudness match to −16 LUFS / −1.5 dBTP.
- **Cleanup:** no hum or noise reduction was needed. The noise floor shows no hum peaks.

### Render

```bash
sh iris/prepare.sh
cd balena/remotion && NODE_USE_ENV_PROXY=1 npx remotion render Iris-Violin-Cinematic out/Iris_remotion.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k
ffmpeg -i out/Iris_remotion.mp4 -c copy -movflags +faststart -map_metadata -1 ../../iris/output/Iris-Violin-Cinematic.mp4
```

## Checks on the export

- **Specs:** 1080 × 1920, 30 fps, 789 frames (26.30 s), H.264 High yuv420p, AAC LC 48 kHz stereo, fast-start.
- **Sync:** the export's audio cross-correlates with the original at +0.05 ms (correlation 0.95). The picture starts on the exact source frame, so picture and sound share the original's timing.
- **Bow:**
  - The tight opening was checked at 5 frames per second and the ending at 10.
  - The bow tip and the bow hand stay inside the frame throughout.
  - At the lift, the bow tip peaks about 300 px below the top edge.
- **Ending:** the final note decays fully before the audio fade. The talking at 57.4 s is excluded. The picture holds on her lowering the violin, then fades. After 25.52 s the audio is digital silence.

## Not done

Nobody has listened to it. These checks are measurements and frame inspection.

The pianist is in the background of the wide and push-in shots, as in the original, and stands up during the final fade.

---

# Cut 2: `Iris-Violin-Warm-Commercial.mp4` (composition `Iris-Violin-Warm-Commercial`, `balena/remotion/src/iris/IrisWarmCommercial.tsx`)

This cut uses the same source passage, prepared media, sync and grade family as cut 1, with slightly more warmth: R ×1.04, B ×0.94. The difference is the structure: three beats with **one hard cut**, timed to the phrases.

## Phrase map, read from the audio

- **Gaps:**
  - The only real breath is 31.48–31.86 s (0.38 s).
  - The other quiet gaps last 0.02–0.16 s. These are bow changes.
- **Repeated cadence figure:** E5 → C#6 → a held F♯-minor chord with the piano. It closes phrases at 37.0–38.6 s and at 40.65–42.1 s, and closes the piece at 55.2–56.9 s.
- **New phrase:** attacks at **42.20 s**.
- **Last phrase:** begins at **49.72 s**, after the breath at 49.58–49.72 s.

## The three beats

Reel time 0 is source 31.80 s.

| Reel time | Source time | Beat |
|---|---|---|
| 0–10.37 s | 31.80–42.17 s | **Iris and the violin.** Zoom 1.95 → 1.88 on her face, fingerboard and bow hand, through two full phrases |
| frame 311 (10.37 s) | 42.17 s | **Hard cut** in the quiet just before the 42.20 s attack |
| 10.37–17.92 s | 42.17–49.72 s | **The room.** Zoom 1.08–1.10: window, upright piano and the pianist |
| 17.92–23.6 s | 49.72–55.4 s | **One gentle push-in** across the last phrase, landing on the final cadence. Zoom 1.10 → 1.55; she stays full-length |
| 23.6–26.3 s | 55.4–58.1 s | Hold on Iris (zoom 1.55 → 1.58) as the note decays, she lifts the bow at 56.7–57.0 s, and she lowers it. The audio fades out by 57.32 s, before the talking at 57.4 s. The picture fades to black from 57.45 to 58.10 s |

- **Length:** 26.3 s. The passage runs from a phrase start to the natural ending, so no trimming inside the phrase was needed.

## Checks on the export

- **Specs:** 1080 × 1920, 30 fps, 789 frames (26.30 s), H.264 High yuv420p, AAC LC 48 kHz stereo, −15.9 LUFS, −1.6 dBTP, fast-start.
- **Sync:**
  - Audio offset against the original is +0.05 ms at the start, +0.05 ms in the middle and 0.00 ms at the end.
  - The picture uses the same frame-exact mezzanine as cut 1.
- **The cut:** the only picture jump is at frame 311. The fades at frames 1–10 and 777–782 are the only other large changes.
- **Phone-size watch:**
  - Checked every 0.2 s through the opening crop, and through the push-in and hold.
  - The bow, bow hand and fingerboard stay in frame throughout.
  - At the lift (≈25.5 s) the whole bow is inside the frame.
- **Last note:** it decays fully (reel 23.8–25.1 s) before the audio fade, and the picture holds a further second before going to black.
- **Not checked:** nobody has listened to it.

---

# Cut 3: `Iris-Violin-Watercolor.mp4` (composition `Iris-Violin-Watercolor`, `balena/remotion/src/iris/IrisWatercolor.tsx`)

Art direction comes from **Lemo Opuscar's Watercolor Brush** style (`styles/watercolor/STYLE.md`). Iris's real performance stays the main image. The style is applied only where it doesn't cover her:

| Style rule | Here |
|---|---|
| Warm fibrous cotton paper; "paper is the white" | `paper.jpg` comes from the style's own paper recipe (`iris/watercolor/paper.py`, portrait). It sits under the footage as a faint grain at 12 % multiply. The FFmpeg curve brings the window's whites to 0.955, so they read as paper rather than pure white |
| Brush-edge wipes, no hard cuts | The reel opens with a 0.55 s brush-edge wipe that pulls the paper off Iris. It has no cuts |
| Transparent passes, pooled edges, dry-brush "flying white" | After the bow lifts, the edges paint in clockwise like a moving brush, in 0.7 s plus 0.4 s settle per edge: <ul><li>feathered paper</li><li>three transparent pigment passes that bleed 0–58 px over the picture</li><li>a soft, darker pooled rim</li><li>eight dashed ink bristle tracks that end early</li></ul> |
| 3–5 hues plus ink, one accent | Blue-grey `#9fb4c4` (the window), ochre `#d8b088` (the warm wall), rose `#d99c98` (accent: her dress), ink `#5a3b26` |
| Mist washes back to paper (chapter end) | A paper mist with a wavy edge rises from 0:25.7 to 0:26.3 and leaves the painted page, held to 0:27.0 |
| Everything a pure function of `t`, seeded | All wash geometry is seeded value noise on the frame time, so the edit is editable and re-renders identically |
| Annotations, subtitles, music, foley | **Left out**, as the brief asks (no text, narration or added sound) |

## Timeline

Reel time 0 is source 31.80 s.

- **0:00–0:17.9 (source 31.8–49.7):** Iris full length in the warm room, zoom 1.25 → 1.27. Her face, hands, violin and bow are clear.
- **0:17.9–0:23.6 (source 49.7–55.4):** **the one subtle push-in** across the last phrase, landing on the final cadence (zoom → 1.55).
- **0:24.95 (source 56.75):** the bow leaves the string and the wash paints in. The last note has already decayed to the room floor (≈ −40 dB) by source 56.9 s.
- **0:25.52:** the audio fade ends, just before the talking that starts at source 57.4 s.
- **0:25.7–0:26.3 (source 57.5–58.1):** the mist rises. The pianist stands at source 58.0 s and shows for about 0.3 s before the mist covers him.
- **0:26.3–0:27.0:** the painted page holds in silence.

## FFmpeg (`iris/prepare_watercolor.sh`)

- **Exposure (gentle curve):** face 0.134 → 0.167, dress 0.286 → 0.333. The window's clipped area goes from 8.3 % to 0 %.
- **Audio cleanup:** a 50 Hz high-pass plus light `afftdn` (6 dB):
  - The music is unchanged: every band is within 0.5 dB and the level within 0.1 dB.
  - The hiss in the rests drops about 7 dB, from −34.9 to −42.0 dB.
  - The last note's decay is untouched.
- **Denoiser delay:** `afftdn` delays audio by exactly 1200 samples (25.000 ms). Measured, then removed in the prep.
- **Loudness:** −16 LUFS, two-pass.

## Remotion

- **Warm grade:** R ×1.045, B ×0.935, saturation ×1.05, plus a soft-light relight on Iris and a light warm vignette.
- **Push-in:** the single push-in also follows the measured camera drift (`drift.json`).
- **Editable:** every value (times, zooms, wash band, palette, seed) sits in the `WC` block at the top of the file.

## Checks on the export

- **Specs:** 1080 × 1920, 30 fps, 810 frames (27.0 s), H.264 High yuv420p, AAC LC 48 kHz stereo, −15.9 LUFS, −1.6 dBTP, fast-start.
- **Sync:**
  - The audio's offset against the original is +0.05 / +0.05 / 0.00 ms at 1, 12 and 22 s. The first render was 25 ms late from the denoiser; that is now fixed in the prep.
  - The mezzanine's first frame matches source 31.00 s at 55.1 dB PSNR, against 46.5 dB one frame off.
- **Phone-size watch:**
  - Face, hands, violin and bow are clear for the whole performance.
  - The wash stays in the edge band. The bow tip at the lift and the lowered bow stay inside the picture.
- **Last note:** −23 dB at the cadence, then −29 → −36 → −40 dB at the room floor, then the fade (−49 → −75 dB), then silence.
- **Not checked:** nobody has listened to it.
