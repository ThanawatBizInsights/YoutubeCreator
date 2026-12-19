# Balena Coconut Cold Brew: Thai how-to reel (16 s)

This is the Remotion composition `Balena-Coconut-Cold-Brew-TH`. Its source is in `balena/remotion/src/coconut/`, and every cut, transform and voice-over cue lives in `config.ts`.

| | |
|---|---|
| Output | `output/balena-coconut-cold-brew-th.mp4`: 1080×1920, 30 fps, 480 frames, 16.000 s. H.264 High, yuv420p, AAC-LC 48 kHz stereo, faststart, −14.0 LUFS, −1.5 dBTP. The MP4 is gitignored. |
| Picture | Original footage only, at real speed, with no grade, text, captions, logos or recipe text. |
| Audio | Thai voice-over only. There is no music or SFX, and the clip audio is muted. |

## Assets (identified by content)

| File | Content |
|---|---|
| `source/clip_a_ice_coconut_water.mp4` | Upload `Woman_pouring_coconut_water…`, 1080×1920, 24 fps, 8 s. Tongs drop ice into the empty glass (0.5–1.0 s), then clear coconut water is poured (2.4–7.4 s). It ends on a clean glass. |
| `source/clip_b_cold_brew_stir.mp4` | Upload `Making_coconut_cold_brew_anime…`, 1080×1920, 24 fps, 8 s. It shows the same glass of ice and coconut water, the cold brew pour (0.4–3.5 s), a stir (3.8–5.6 s) and the settled drink. |
| `assets/ending_thumbnail_drink_and_pouch.webp` | The supplied ending thumbnail (940×1672): the finished drink beside the Balena Cold Brew Concentrate Original 500 mL pouch. It shows the original printed label ("ROASTERY · BIG WHALE. SMALL BATCH."). |

- **Opening thumbnail:** an ice-drop opening thumbnail was not in the uploads or the project. Clip A already opens on the ice drop, so the edit goes straight into motion.
- **Pouch artwork:** no separate pouch artwork file was supplied. The pouch appears in both clips and in the ending thumbnail.

## Edit

| Time | Shot |
|---|---|
| 0–8 s | Clip A, 0–8 s: ice drop, then the coconut water pour. |
| 8.0 s | Hard match cut to clip B, 0 s. A ends on the filled glass with the pitcher gone, and B opens on the same glass before its pitcher enters. Glass and pouch hold their screen positions. |
| 8–13.3 s | Clip B, 0–5.3 s: the cold brew pour with amber ribbons through the ice, then the stir (spoon enters at 11.83 s). |
| 13.3–14.2 s | B pushes in to 1.16×, anchored top-left. |
| 14.2–14.55 s | Dissolve into the ending thumbnail at the same 1.16× framing, so the glasses line up. |
| 14.55–15.2 s | The thumbnail settles back to its full frame. |
| 15.2–16 s | Still hold on the finished drink and the complete, readable pouch label. |

The thumbnail is framed about 148 px left and 145 px up from clip B's last frame, at the same glass size. 1.16× is the smallest zoom at which both images fill the frame with the glasses aligned. That is why the ending uses a push-in, then a dissolve, then a settle instead of a hard cut.

## Thai voice-over

Generated with ElevenLabs `eleven_v4`, voice **HammyTH – Warm & friendly** (`MYZYcGOqrkYQcwDunXl7`, female Thai, library voice). ElevenLabs flow: `uOaUCJoVeEcy8Q8uAlM5`. Each line was generated separately with 2 takes; all 8 takes are kept in `vo_takes/` and the picks are in `vo/`.

| Line | Pick | Generation | File starts at | Speech |
|---|---|---|---|---|
| ใส่น้ำแข็งลงแก้ว | take a | N9BJTBqcpRLXoGrnlMd8 | 0.25 s | 0.37–1.88 s |
| เติมน้ำมะพร้าวหนึ่งร้อยยี่สิบมิลลิลิตร | take a | jBATsNbyvc4Ki9c7Fxn8 | 2.50 s | 2.58–4.85 s |
| ตามด้วยโคลด์บรูว์บาเลน่า สี่สิบมิลลิลิตร | take b | nAWeQk26xiGfoQSvAtiG | 8.40 s | 8.51–11.35 s |
| คนเบา ๆ ก็พร้อมดื่มแล้วค่ะ | take a | 12KJeILdCJT6e7BTyER6 | 11.90 s | 12.00–14.33 s |

- `vo/balena-coconut-cold-brew-th_vo_stem.wav` is the full 16 s VO mix, aligned to the timeline.
- **Whisper large-v3 QC:** every take matches the script. Each VO window of the final mix also transcribes correctly.
- **Credits:** 152 credits (8 generations at the MCP launch price).
- **Voice change:** the series narrator Zie is male, but the script ends with the female particle "ค่ะ", so a female voice was used.

## Rebuild

```bash
# from balena/
cp coconut/source/clip_a_ice_coconut_water.mp4 remotion/public/coconut/clip_a.mp4
cp coconut/source/clip_b_cold_brew_stir.mp4 remotion/public/coconut/clip_b.mp4
cp coconut/assets/ending_thumbnail_drink_and_pouch.webp remotion/public/coconut/end_thumb.webp
mkdir -p remotion/public/coconut/vo && cp coconut/vo/vo*.mp3 remotion/public/coconut/vo/
```

```bash
# from balena/remotion
NODE_USE_ENV_PROXY=1 npx remotion render Balena-Coconut-Cold-Brew-TH out/coconut_remotion.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k
```

```bash
# from balena/
sh tools/finalize_remotion.sh remotion/out/coconut_remotion.mp4 coconut/output/balena-coconut-cold-brew-th.mp4 -14 -1.5
```

The source clips are gitignored (`source/`), so keep the uploads. The thumbnail, VO takes and source code are in git.
