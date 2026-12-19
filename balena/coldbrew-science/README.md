# Balena · Cold-brew science reel (Thai, 9:16)

"น้ำเย็นสกัดกาแฟได้ยังไง?" – wetting → dissolution → diffusion → slowing net extraction, narrated by the
**Thanawat professional voice clone**, with Thai subtitles and the approved Balena series music.

| | |
|---|---|
| Duration | **35.4 s** (1062 frames), 1080×1920, 30 fps |
| Video | H.264 High, yuv420p, CRF 16, faststart |
| Audio | AAC-LC 48 kHz stereo 192 kb/s, −15.0 LUFS integrated, −1.2 dBTP |
| Compositions | `Balena-ColdBrew-Science-TH-Subtitled`, `Balena-ColdBrew-Science-TH-Clean` |
| Timeline (single source of truth) | `remotion/src/coldbrew-science/timeline.json` |

## Outputs (`output/`, `vo/`)
- `output/balena-coldbrew-science-th_subtitled.mp4`: final, burned Thai subtitles.
- `output/balena-coldbrew-science-th_clean.mp4`: identical, without burned subtitles (the concept labels stay).
- `output/balena-coldbrew-science-th.srt`: UTF-8 SRT matching the burned subtitles (12 cues).
- `output/balena-coldbrew-science-th_full-narration.srt`: also includes the opening question and the CTA (15 cues).
  Those three lines are printed on the thumbnails, so they are not burned in; use this file only where
  full captions matter more than duplication.
- `vo/balena-coldbrew-science-th_narration.wav`: narration alone, placed exactly as in the video (35.4 s,
  48 kHz/24-bit, unprocessed take level, before the final loudness normalisation).

The MP4s are git-ignored (regenerate as below); the SRTs and the narration WAV are committed.

## Rebuild (from `balena/`)
```bash
sh coldbrew-science/prepare.sh
```
```bash
cd remotion && for v in Subtitled Clean; do NODE_USE_ENV_PROXY=1 npx remotion render Balena-ColdBrew-Science-TH-$v out/coldbrew_science_$v.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k; done; cd ..
```
```bash
for v in subtitled clean; do V=$(echo $v | sed 's/^./\U&/'); sh tools/finalize_remotion.sh remotion/out/coldbrew_science_$V.mp4 coldbrew-science/output/balena-coldbrew-science-th_$v.mp4 -15 -1.5; done
```
```bash
python3 coldbrew-science/export_srt.py coldbrew-science/output/balena-coldbrew-science-th.srt && python3 coldbrew-science/export_srt.py coldbrew-science/output/balena-coldbrew-science-th_full-narration.srt --all && python3 coldbrew-science/export_vo_wav.py coldbrew-science/vo/balena-coldbrew-science-th_narration.wav
```
`prepare.sh` makes no API calls. The narration takes are in `vo_takes/` and in the content-addressed cache
(`cache/voice/`, keyed by prompt + voice_id + model + settings, provenance in `cache/manifest.json`).

## Narration
- Voice: **Thanawat**, professional clone, `voice_id oxn407sNi5lBxdmvWSld`, model `eleven_v4`, model-default
  settings; delivery by audio tags only (`[curious]` opening, `[warmly]` the rest). Labels were not read.
- Each section generated separately, 2 takes each (424 credits total); picks checked with Whisper large-v3:
  `open_b` ("เย็น" clearest), `p1_b` (says "แล้ว" as scripted), `p2_a` (natural pauses at แพร่ออก / ความเข้มข้น;
  take b sounded like "ความต่ำ"), `slow_a` (pauses at each phrase), `end_a`.
- Each take is split only at its own pauses (energy dips) and each phrase is placed on its visual action.

## Picture: what is on screen when
| Output (s) | Source | Narration on top |
|---|---|---|
| 0–2.75 | opening thumbnail, full screen, no zoom | น้ำเย็นสกัดกาแฟได้ยังไง? (ends 2.2) |
| 2.45–4.95 | P1 0.7–2.3: jar → one fragment in water | น้ำทำหน้าที่เป็นตัวทำละลาย |
| 4.95–7.3 | P1 2.3–4.0: water flows into the pores | ซึมเข้าสู่รูพรุนของกาแฟบด |
| 7.3–12.17 | P1 4.0–6.9: pores filled → dots appear in pore water → start to leave | แล้วละลายสาร… (dots appear on "ละลายสาร") · label การละลาย |
| 12.0–14.45 | P2 1.18–2.5: dots dispersing outward | …จะแพร่ออก · label การแพร่ |
| 14.45–18.9 | P2 2.5–3.57: brown cloud spreading (concentration gradient) | ตามความต่างของความเข้มข้น / อุณหภูมิต่ำ… |
| 18.9–26.0 | P2 3.57–5.27, detail crop: surrounding liquid keeps concentrating | …หลายชั่วโมง / เมื่อสารสะสม… / ความต่างนี้ลดลง · label ความต่างของความเข้มข้นลดลง |
| 26.0–29.45 | P2 5.27–6.1: amber liquid, dots still moving | การสกัดสุทธิจึงค่อย ๆ ช้าลง / แต่โมเลกุลยังเคลื่อนที่อยู่ครับ |
| 29.45–30.65 | P2 6.1–7.0: pull back to the jar | (pause) |
| 30.25–35.4 | ending thumbnail, full screen, 0.3 s fade, held 1.2 s after the last word | CTA |

**Join.** The two clips share no matching frames (best cross-correlation 0.49) and differ in angle. P1 ends with
dots already outside the fragment, while P2 opens on ~1 s of near-static, dot-free lead-in. A direct join would
make the dots vanish (reads as reversed diffusion). So the join matches *state* instead: P1 at 6.9 s (dots in the
pores, starting to leave) cuts with a 5-frame soft transition to P2 at 1.18 s (the same stage). P2's static lead-in is dropped.

**Time.** Source time only moves forward; nothing is reversed, looped or replayed. There are no freezes during
particle motion: freezedetect finds only the two thumbnails. The footage is 13 s of source for 26 s of
narration, so it is slowed with motion-compensated interpolation (`minterpolate`, 24 → 120 fps, retimed ×4) and
not with duplicated frames. Rates: ~0.7× for wetting, ~0.5× for dissolution and diffusion, ~0.24× for the
late concentration stage. The 0.24× stage is the one judgement call: it is shown as a steady detail view with
the explanatory label, and the dots still visibly drift.

## Subtitles and labels
Kanit SemiBold (OFL), cream `#FFF7E8` with a navy outline (no box, so less of the fragment is hidden), 56 px,
line-height 1.6 so Thai upper and lower marks are not clipped. Bottom edge at 1565 px, 120 px side margins, below the pores and
particle action, clear of the Reels caption area and right-hand buttons. Phrase-aligned (lead 0.08 s, tail
0.35 s); nothing is burned over the thumbnails' printed text. Concept labels: one at a time, top-left over
open water, cream pill with navy text.

## Sound
The source clips are muted: their generated ambience and music bed conflicted with the narration, and they
contained no speech. Music: the approved `assets/music/balena_series_music_master.mp3`, started at 24.4 s so its
own resolving chord lands on the ending thumbnail. Gain 0.22 in gaps, 0.09 under speech (0.2 s ramps), with a final 1.4 s fade.
No added sound effects.

## Science guardrails kept
Dots are symbolic and the grounds stay solid. Wetting, dissolution and diffusion overlap on screen. Net extraction
slows but the dots keep moving. There are no fixed times, temperatures or ratios, no "all extracted",
acid-free, sweeter or more-caffeine claims, and no chemical formulas or simulation disclaimer.
