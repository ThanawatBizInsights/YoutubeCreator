# Animal Pairs: Match & Play — "Little Moments, Happy Memories" (Christmas)

**Production report, 17 December 2026.** The project is in `animal_pairs/ad/`; its workflow is documented in `animal_pairs/ad/README.md`.

## Deliverables

| File | Size | Length | Frames | Loudness | True peak | LRA |
|---|---|---|---|---|---|---|
| `animal-pairs-reel-30s.mp4` | 1080 × 1920 | 30.0 s | 900 | −14.0 LUFS | −1.1 dBTP | 7.6 LU |
| `animal-pairs-feed-30s.mp4` | 1080 × 1350 | 30.0 s | 900 | −14.0 LUFS | −1.1 dBTP | 7.6 LU |
| `animal-pairs-landscape-30s.mp4` | 1920 × 1080 | 30.0 s | 900 | −14.0 LUFS | −1.1 dBTP | 7.6 LU |
| `animal-pairs-short-15s.mp4` | 1080 × 1920 | 15.0 s | 450 | −14.3 LUFS | −1.2 dBTP | 5.4 LU |
| `animal-pairs-gameplay-demo.mp4` | 1920 × 1080 | 67.1 s | 2013 | −14.2 LUFS | −1.1 dBTP | 8.2 LU |

All five are H.264 High (yuv420p, CRF 16), 30 fps CFR, AAC LC 48 kHz stereo at 256 kb/s, with fast-start and metadata stripped.

The folder also contains:
- `animal-pairs-captions.srt`: the narration of the 30 s versions, 6 cues with no overlaps.
- `thumbnail-reel.jpg` (1080 × 1920) and `thumbnail-feed.jpg` (1080 × 1350): end-card frames with no captions.
- `accessibility-test-checklist.md`.

Each layout was designed for its own frame, not cropped from another:
- **Vertical (Reel, Short):** headline above, gameplay in a floating rounded viewport, captions below. Everything stays inside the Instagram safe area, clear of the top 230 px and the bottom 400 px.
- **Feed:** a compact version of the vertical layout.
- **Landscape:** gameplay on the left, with the headline and captions in a right-hand column.
- **Demo:** a large gameplay viewport with a side panel showing the wordmark, chapter notes and live progress.

## 1. Source and footage selection

**File:** `ScreenRecording_12-13-2026 13-50-54_1.mp4`.

**What FFprobe actually shows:**
- **Picture:** H.264 Main, stored 892 × 1280 with a 90° display rotation, so it displays as **1280 × 892 landscape**. It is variable frame rate, averaging 54.6 fps, 67.26 s long.
- **Audio:** AAC stereo at 44.1 kHz, −28.0 LUFS, −8.0 dBFS peak.
- **Compared with the brief:** the brief said 736 × 512. This file has the same aspect ratio (1.44:1) at a higher resolution.

**Method.** The whole recording was analysed, so no event below is guessed:
- **Card states:** every card on the 4 × 5 board was classified 10 times a second as face-down, face-up or matched.
- **Sounds:** the game's bundled sound files (`AnimalPairs/Resources/Sounds`) were matched against the recording's audio.
- **Checks:** the result is 42 flips = 10 matches × 2 + 11 misses × 2, and **10 + 11 = 21 tries**, exactly what the results screen shows ("Tries: 21, Hints: 0").

| Source time (s) | Event |
|---|---|
| 0.0–2.0 | iOS Control Center from starting the recording (system UI). **Not used.** |
| 2.0–7.6 | **Game setup**, "Let's set up!": the Christmas picture set ("Friends dressed as Santa") is selected, then Classic mode, 20 cards, and the "Animal friends" row (Momo … Rusty) |
| 7.6 | Start is tapped (`game_start` sound at 7.81 and 8.22) |
| 8.0 | **The round begins**: 20 cards are dealt face down on the Christmas board |
| 9.46, 9.88 | **First card flips** (`card_flip` sound; 38 of the 42 flips were matched at 0.97 correlation) |
| 10.27 → 11.4 | **First unsuccessful match**: the `pair_miss` sound plays and the cards turn back |
| 15.05 / 15.2 | **First successful match: Nori** (the elephant's voice clip, then the green tick) |
| 29.36 / 29.5 | Match: Iris (the kitten's voice clip) |
| 34.74 / 34.9 | Match: Maple |
| 39.72 / 39.9 | Match: **Rusty**, identified from the picture (the game played its generic match chime) |
| 44.23 / 44.4 | Match: Momo |
| 46.15 / 46.3 | Match: Pebble |
| 48.20 / 48.4 | Match: Sunny |
| 55.34 / 55.5 | Match: Mochi |
| 57.07 / 57.3 | Match: Sprout |
| 58.37 / 58.6 | Match: Clover. The board is complete, 10 of 10 pairs (`board_complete` at 58.39) |
| 59.87–63.9 | **Round complete**: "Well done! Hooray! You found every pair!" (`completion_jingle` 59.87, `confetti` 60.31) |
| 63.9–67.26 | Christmas Home screen: the wordmark and all ten friends in Santa outfits |

**Misses** (`pair_miss` sounds): 10.27, 12.40, 18.56, 20.89, 23.60, 26.50, 31.68, 36.72, 41.18, 49.69 and 52.40 s. That is 11, exactly the 11 measured.

**Original audio:**
- **Contents:** card flips, miss sounds, animal voice clips at each match, the start, board-complete and completion jingles, and confetti.
- **No game background music.** It was tested against all four bundled music loops, and the best correlation was 0.09.
- **What that allows:** the ad's Christmas music never clashes with game music. The original game sounds are kept in sync under the narration in every gameplay scene; they are part of the same recording, so no separation was needed.

**Full event data:** `animal_pairs/ad/remotion/src/config/gameplay-events.json`.

## 2. Footage used and final timings

The media prep turned the recording into a constant-30-fps proxy, upright, with the iOS status bar (top 28 px) cropped. The game's own controls start at y ≈ 40, so none were cut. In each table, the voiceover column is the narration line that starts in that scene.

**30 s versions (Reel, Feed and Landscape share one timeline):**

| Time | Scene | Source used | On-screen text | Voiceover (start–end) |
|---|---|---|---|---|
| 0.0–4.2 | Intro (`ChristmasIntro`) | Approved art only | "Meet your new animal friends." (from 1.3) | "This Christmas, discover a little world of animal friends." (0.35–4.59) |
| 4.0–9.0 | Choose your challenge | **3.2–8.2 s**: setup, Start, board deal | "Choose your challenge." | "Choose your challenge," (4.60–6.02) |
| 9.0–16.0 | Flip, remember, match | **9.2–16.2 s**: first flips 9.46/9.88, miss at 11.4, two flips, miss at 13.5, Nori match at 15.2 | "Flip." 9.35 · "Remember." 11.25 · "Match." 14.95 | "flip a card, remember, and find its matching friend." (9.35–13.23) |
| 16.0–21.2 | Celebrate every match | **43.6–48.8 s**: Momo 44.4, Pebble 46.3, Sunny 48.4 | "Little matches. Big smiles." | "Every little match brings another reason to smile." (16.90–20.42) |
| 21.0–23.4 | Round complete | **60.0–62.4 s**: "Well done! Hooray! You found every pair!" | (headline held) | — |
| 23.0–30.0 | End card (`BrandEndCard`) | Approved art | App name · slogan (from 24.6) · badge (from 27.2) · studio lockup | "Animal Pairs. Made for little moments together." (23.45–27.13); "Download now on the App Store." (27.40–29.56) |

**15 s Short:**

| Time | Scene | Source used | On-screen text | Voiceover (start–end) |
|---|---|---|---|---|
| 0.0–2.2 | Intro | Approved art | "Meet your new animal friends." | — |
| 2.0–8.9 | Flip, remember, match | **9.3–16.2 s** | "Flip." 2.15 · "Remember." 4.05 · "Match." 7.85 | "flip a card, remember…" (2.15–6.03) |
| 8.7–11.4 | Celebrate | **44.2–46.9 s**: Momo, Pebble | "Little matches. Big smiles." | "Every little match…" (8.80–12.32) |
| 11.2–15.0 | End card | Approved art | — | "Download now on the App Store." (12.45–14.61) |

**Gameplay demonstration (67.1 s):**

| Time | Scene | Source used | Side panel | Voiceover (start–end) |
|---|---|---|---|---|
| 0–63.6 | The whole round, uninterrupted | **2.0–65.6 s**: setup, all 21 tries, results, Christmas Home | Chapter notes at the measured moments (setup, first flip, first miss, first match, misses, Momo/Pebble/Sunny, Mochi/Sprout/Clover, results, Home), plus live "Pairs x of 10" and "Tries" counters | — |
| 63.4–67.1 | End card | Approved art | — | "Download now on the App Store." (64.50–66.66) |

The demo's counters are computed from the measured events, and they agree with the game's own on-screen "x of 10 pairs".

**Camera and highlights:**
- **Camera:** the restrained push-ins never go past 1.13× and are centred on the board. Every keyframe was checked to keep all 20 cards, from x 339–941 and y 94–740 in recording pixels, inside the viewport.
- **Highlights:** a soft lilac ring while a card is face up, and a mint glow with two tiny sparkles at a real match. They sit around the card frame, never over the animal, and appear only at the measured times.

## 3. Brand and character consistency

| Asset | Source | Use |
|---|---|---|
| Christmas wordmark, Christmas app icon, Christmas menu backgrounds (tall and wide), Christmas Home art for all ten friends, Santa card art for all ten | AnimalPairs repo, branch `christmas-1.0.1`, `Assets.xcassets/Christmas`, `Artwork/*_santa` (bundled, shipping art) | Intro, backgrounds, end card. The art is scaled and positioned only, never recoloured, redrawn or regenerated. |
| Everyday wordmark, app icon, Home and signature art | Same repo, `Assets.xcassets` | Evergreen theme only |
| Little Snowy Owl Studio | `https://littlesnowyowl.com/brand/snowy-mark.webp` (the mark in the site header) | End-card lockup |
| "Download on the App Store" badge, black | Apple's official SVG, from `developer.apple.com/assets/elements/badges/download-on-the-app-store.svg`. It is byte-identical to the badge on littlesnowyowl.com. | End card, unaltered |
| Fonts | Fredoka and Nunito (SIL OFL), the studio site's own display and body fonts, via `@expo-google-fonts` | All text |

**Characters on screen:**
- **Intro:** Momo, Iris, Nori, Mochi and Sunny.
- **End card:** Sprout, Iris, Momo, Nori and Mochi.
- **Gameplay:** all ten appear in the real footage: Momo, Iris, Nori, Sprout, Mochi, Sunny, Maple, Clover, Rusty and Pebble.

**The studio lockup is reconstructed.** The repository has no standalone studio logo file. The website's header lockup is the Snowy mark next to "LITTLE" over "SNOWY OWL", set as live text in Fredoka Bold uppercase. The end card rebuilds it the same way, with the same mark, font, case and two-line structure. **Please confirm** it matches your approved lockup. If you have a master logo file, drop it into `brand.studioMark` and adjust `studioLockup`.

## 4. Narration (ElevenLabs)

- **Voice:** **Elizabeth – Heartfelt Storyteller, Warm** (voice ID `N0jieEJqw6VqtLxcLm5e`), an ElevenLabs library voice: middle-aged American English female, described as warm, gentle and suited to commercials and heartfelt storytelling.
- **Model:** `eleven_v4`.
- **Takes:** five scene-level lines, 2 takes each. All 10 takes transcribe word-for-word in Whisper large-v3.
- **Used:** take A of every line. Line 2 is split at its natural pause after "challenge," (1.40 s), so "flip a card" lands on real flips.
- **Original takes:** in `animal_pairs/ad/assets/audio/vo_takes/`. They are reused whenever the text is unchanged.
- **Credentials:** the connector was used, and no API key appears anywhere in the project.

## 5. Music

- **Track:** an original instrumental generated for this ad with **ElevenLabs Music `eleven_music_v2_5`**: 75 s of gentle celesta, felt piano, glockenspiel, soft sleigh bells, plucked guitar and low strings, about 92 BPM, with no vocals.
- **Takes:** 2 were generated; **take B** was used. It opens softly and decays naturally to silence by 72 s.
- **Vocal check:** voice-activity detection finds 0.0 s of voice in either take. Whisper's "Thank you for watching" on the music is a known hallucination on instrumental audio, not singing.
- **Edits**, matched by chroma similarity so the natural ending lands on each video's final second:

  | Version | Cut | Pitch match | Level step | Crossfade |
  |---|---|---|---|---|
  | 30 s | 0–22.50 s, then 64.90–75 s | 0.89 | 0 dB | 1.5 s |
  | 15 s | 0–10.25 s, then 67.55–75 s | 0.68 | — | 2.0 s |
  | Demo | 7.9 s to the end | — | — | 1.2 s fade-in |

- **Mix:** the music is ducked under the narration (0.78 → 0.30 with 0.35 s ramps). The game sounds duck to 55 % under the voice.
- **Licensing:**
  - The track was generated on the account's ElevenLabs **Creator** plan. Under ElevenLabs' Music terms, paid plans may use generated music commercially. **Confirm** that this covers paid social advertising for your plan before running paid media.
  - The track is **not** described here as copyright-free or Content-ID-free.
  - **Not used:** no licensed third-party Christmas track was available in the project. The game's own bundled music loops are marimba-based and not Christmas, and they don't appear in the recording.

## 6. ElevenLabs credits

| Item | Credits (as billed, 50 % MCP launch discount included) |
|---|---|
| Narration: 5 lines × 2 takes | 258 (29 + 37 + 25 + 23 + 15, each × 2) |
| Music: 2 takes × 75 s | 900 (450 each). The estimate before generating was 3,300 for 4 takes, so only 2 were run. |
| Estimates (`estimate_only`) | 0 |
| **Total from per-generation prices** | **1,158** |

The account's own counter moved from **34,032 to 35,414 of 144,577 (+1,382)**. The difference from 1,158 comes from how the account counts generations. Overage stayed at **$0** and nothing was bought.

## 7. Render settings

- **Remotion 4.0.545** (`animal_pairs/ad/remotion`): 30 fps, H.264 CRF 16, yuv420p, AAC 256 kb/s, concurrency 4. Render times were 22–45 s per 30 s or 15 s file and 174 s for the demo.
- **Process:** one half-resolution preview was rendered and reviewed, then the full-resolution finals.
- **Finishing** (`finalize.sh`): two-pass EBU R128 `loudnorm` to −14 LUFS with true peak ≤ −1.2 dBTP. The picture is copied without re-encoding, and the audio is trimmed to the exact picture length.
- **Scaling:** the gameplay was **not** upscaled or sharpened by any AI tool.
  - The 1280 × 864 capture is shown at 940–1150 px wide in the 30 s versions, which is a downscale.
  - In the demo it is shown at 1400 px, about 1.09×, using Chrome's standard resampling.
  - **None of this footage is native 1080p gameplay**, and nothing in the ads says it is.

## 8. Quality assurance

| Check | Result |
|---|---|
| Specs (codec, size, fps, frame count, audio) | Pass for all five, as in the table above |
| Loudness | −14.0 to −14.3 LUFS integrated; true peak −1.1 to −1.2 dBTP (limit −1 dBTP) |
| Black or frozen frames (`blackdetect`, `freezedetect`) | None in any file |
| Narration intelligibility | Whisper large-v3 on the final Reel and Short gives the full script, word-for-word, at the planned times |
| Game-sound sync | The game sounds in the final mix line up with the original recording at **0.0 ms** (cross-correlation; Reel flip and celebrate scenes, Short, and two demo points), so picture and game sound share the source timing |
| Card framing | No camera keyframe crops any card. The game's controls (Pause, Sound, Hint, Start) stay visible. |
| Text safe areas | The vertical layouts keep text clear of the top 230 px and bottom 400 px. Captions are high-contrast (dark brown on cream, above 12:1). |
| Motion | No flashing. Transitions are cross-fades and gentle springs, and the snowfall is slow. |
| Claims | No invented gameplay, and no accessibility claims |
| Visual review | Contact sheets of every final at 1 fps, and stills of each scene in each layout |

**Not verified:**
- **Audio by ear:** nobody has listened to the mix. The audio checks above are measurements and transcription.
- **App Store link:** `https://apps.apple.com/us/app/animal-pairs-match-play/id6838152398` was not opened, because this environment doesn't allow that host. The videos show the badge and the narration, not the URL; use the link in the ad's call-to-action button.

## 9. Missing assets and limitations

- **Studio logo:** reconstructed from the website's mark and lockup style (section 3). Please confirm it, or supply the master file.
- **Christmas art source:** it comes from branch `christmas-1.0.1`, not the main branch. If that art changes before release, run `fetch_assets.sh` and render again.
- **Evergreen theme:** it is built and registered as `*-Evergreen` compositions. Its footage is still the Christmas round, so record a non-Christmas round for a fully evergreen ad.
- **On-screen "Download on the App Store.":** shown through Apple's official badge, which carries that exact wording, together with the spoken and captioned narration. No separate duplicate line was added.
- **Status bar:** trimmed from the recording (clock, recording indicator, battery). The game interface itself is unchanged.
- **App source:** the Animal Pairs app's code, game logic, monetization and App Store listing were **not** modified. Its repository was only read.
