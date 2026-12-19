# Balena Coconut Cold Brew ad (Thai, Thanawat voiceover)

Remotion compositions: `Balena-Coconut-Ad-TH-Subtitled` and `Balena-Coconut-Ad-TH-Clean`, in `balena/remotion/src/coconut-ad/`. `timeline.json` holds every timing: shots, VO segments, subtitle phrases and the mix. Both the component and `export_srt.py` read it.

## Outputs (`output/`, MP4s gitignored)

| File | |
|---|---|
| `balena-coconut-cold-brew-ad-th-subtitled.mp4` | 1080×1920, 30 fps, **22.400 s (672 frames)**, H.264 High yuv420p, AAC 48 kHz stereo, faststart, −15.3 LUFS, −1.4 dBTP |
| `balena-coconut-cold-brew-ad-th-clean.mp4` | Same picture and audio, without burned-in subtitles |
| `balena-coconut-cold-brew-ad-th.srt` | UTF-8 Thai SRT, 9 phrase cues, frame-snapped to the burned-in subtitles |
| `../vo/thanawat_vo_full_take.mp3` | The chosen ElevenLabs take, unedited (14.52 s) |
| `../vo/thanawat_vo_timeline_stem.wav` | The VO as placed in the edit, 22.4 s, aligned to the video |

## Source

- **Footage:** the two supplied 8 s anime clips, 1080×1920, 24 fps, 16.0 s in total. Both live in `../source/`, which is gitignored.
- **Thumbnail:** the supplied ending thumbnail, `../assets/ending_thumbnail_drink_and_pouch.webp`, showing the finished drink and the Balena Cold Brew Concentrate Original 500 mL pouch. It is used full screen as the opening preview and the ending.
- **No opening thumbnail:** no separate opening thumbnail was supplied.

## Edit

| Time | Shot | VO (speech onset) |
|---|---|---|
| 0–3.9 s | Preview: thumbnail, full screen, very slow 1.0→1.035 push | 0.25 s "เปลี่ยนบ้านให้เป็นคาเฟ่ ด้วยโคลด์บรูว์มะพร้าว!" |
| 3.9–11.4 s | Clip A, 0–7.5 s: ice (cubes land at 5.07 s), then the coconut-water pour | 4.36 s "ใส่น้ำแข็ง" · 6.65 s "เติมน้ำมะพร้าว" |
| 11.4 s | Match cut on the clean glass to clip B (from 0.1 s) | |
| 11.4–19.3 s | Clip B: cold brew pour and swirl, then the stir (spoon enters at 15.13 s), then the settled drink | 12.00 s "ตามด้วยบาเลนาโคลด์บรูว์" · 15.20 s "คนเบา ๆ ก็ได้กาแฟหอม ๆ สดชื่น" |
| 18.3–18.8 s | 0.5 s dissolve into the thumbnail (finished drink and product) | |
| 18.8–22.4 s | Thumbnail held full screen | 18.75 s CTA, speech ends 21.38 s, then a 1.02 s hold |

- All footage plays at real speed: no reversed pours and no loops.
- The voiceover is one take, cut only at its own pauses. Each phrase is placed where its action begins, so the pauses between steps are longer than in the raw take.
- Nothing in the voice was sped up or trimmed.

## Voice

| | |
|---|---|
| Voice | ElevenLabs **Thanawat**, `oxn407sNi5lBxdmvWSld` (professional clone), model `eleven_v4` |
| Note | The account also has an older instant clone named "Thanawat" (`cwyg0ex7RHvMqSXNWT02`). Neither ID was referenced in the project. |
| Prompt | The exact script plus delivery tags only: `[warmly]` and `[short pause]` between the steps. Emphasis on น้ำมะพร้าว and บาเลนาโคลด์บรูว์ comes from isolating them between pauses; eleven_v4 emphasis is by capitals, which don't exist in Thai. |
| Takes | 2 (`zHHwy3jsamZk42V5AXVz`, `mLdUDiFunVxiTcdvOkXt`), 250 credits. Take b is used: Whisper heard "มะพร้าว" correctly in b and as "มะคร้าว" twice in a. |
| Cache | `cache/voice/3f61517080575942570e.mp3`, via `tools/cache.py` (key = text + voice + model). The same script and voice will not be regenerated. |

## Subtitles

- **Text:** the generated VO, split into phrases. Spelling follows the script.
  - Whisper writes the loanwords as โคลบรู / บาเลน่า / ลิงค์. The audible "บาเลน่า" tone matches common Thai pronunciation, but the subtitle keeps the script's brand spelling "บาเลนา".
- **Style:** Kanit (Kanit Balena SemiBold, OFL), 58 px, line-height 1.55. Warm-white `#FFF7E8` text on a translucent navy backing (`rgba(16,38,74,0.58)`). One line per cue.
- **Position:** the box sits at y ≈ 1528–1620, below the glass base (~1500 px in both clips) and above the bottom ~300 px of Reels UI. It is clear of the pour, the glass, and the pouch name and logo.
- **Check:** Thai upper and lower marks were checked unclipped at full resolution.

## Audio

| Source | Treatment |
|---|---|
| VO | 1.0 |
| Clip sound: ice clinks, both pours with their fill tone, the swirl, spoon clinks | 90 Hz high-pass (low room rumble). 0.75, lowered to 0.55× under speech. Fades out with the dissolve. |
| Music | The approved Balena series master `assets/music/balena_series_music_master.mp3` (take 2, ElevenLabs Music). Starts at 37.4 s so its own resolving ending closes the video. 0.8 s fade-in, 0.22 gain, ducked to 0.09 under speech. |

- The clip audio contains no speech and no music. Whisper output on it was a no-speech hallucination.
- Its ice clinks are frame-accurate (cube lands at 1.17 s, clink at 1.15 s), so no sound effects were added.
- **Finish:** loudnorm to −15 LUFS / −1.5 dBTP via `tools/finalize_remotion.sh`.

## Rebuild

Run these from `balena/`. The first block stages media into `remotion/public/coconut-ad/` (gitignored):

```bash
P=remotion/public/coconut-ad; mkdir -p $P
cp coconut/source/clip_a_ice_coconut_water.mp4 $P/clip_a.mp4
cp coconut/source/clip_b_cold_brew_stir.mp4 $P/clip_b.mp4
cp coconut/assets/ending_thumbnail_drink_and_pouch.webp $P/thumb.webp
cp cache/voice/3f61517080575942570e.mp3 $P/vo_thanawat.mp3
cp assets/music/balena_series_music_master.mp3 $P/music.mp3
for c in a b; do ffmpeg -y -i $P/clip_$c.mp4 -vn -af highpass=f=90 -ar 48000 $P/fx_$c.wav; done
```

```bash
cd remotion && for v in Subtitled Clean; do NODE_USE_ENV_PROXY=1 npx remotion render Balena-Coconut-Ad-TH-$v out/coconut_ad_$v.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k; done && cd ..
```

```bash
sh tools/finalize_remotion.sh remotion/out/coconut_ad_Subtitled.mp4 coconut/ad/output/balena-coconut-cold-brew-ad-th-subtitled.mp4 -15 -1.5
```

```bash
sh tools/finalize_remotion.sh remotion/out/coconut_ad_Clean.mp4 coconut/ad/output/balena-coconut-cold-brew-ad-th-clean.mp4 -15 -1.5
```

```bash
python3 coconut/ad/export_srt.py coconut/ad/output/balena-coconut-cold-brew-ad-th.srt
```
