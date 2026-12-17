# Animal Pairs ad production workflow

These are reusable Remotion compositions for **Animal Pairs: Match & Play** (Little Snowy Owl Studio): a 30 s Reel, 30 s Feed, 30 s Landscape, 15 s Short and a 67 s gameplay demonstration. They are built from a real gameplay recording, the approved app artwork, ElevenLabs narration and an ElevenLabs instrumental.

The current deliverables are in `exports/animal-pairs-christmas/`. See `production-report.md` there.

## Layout

| Path | What |
|---|---|
| `remotion/src/config/ad.config.json` | **Every edit decision**:<ul><li>scenes and their timings</li><li>source timestamps</li><li>voice files and cue times</li><li>caption and headline text</li><li>music edit and levels</li><li>transitions</li><li>brand assets</li><li>output sizes and per-format layouts</li><li>themes</li></ul> |
| `remotion/src/config/gameplay-events.json` | Measured from the recording: every flip, miss and match, with the board geometry. It drives the highlights and the demo counters. |
| `remotion/src/components/` | `ChristmasIntro`, `GameplayViewport`, `GameplayHighlight`, `CardFlipSequence`, `MatchCelebration`, `AnimatedCaption` (headlines and narration captions), `ChristmasParticles`, `BrandEndCard`, `AudioMix`, `ResponsiveAdLayout` |
| `remotion/src/AdComposition.tsx`, `Root.tsx` | One composition per output, plus an `-Evergreen` twin of each |
| `assets/audio/vo_takes`, `assets/audio/music_takes` | The original ElevenLabs takes (both takes of every line, both music takes) |
| `fetch_assets.sh` | Stages the approved brand art into `remotion/public/brand`:<ul><li>from the AnimalPairs repo: branch `christmas-1.0.1` for the Christmas art, plus the everyday art</li><li>the studio mark from littlesnowyowl.com</li><li>Apple's official badge from developer.apple.com</li></ul> |
| `prepare_media.sh` | FFmpeg steps, writing to `remotion/public/media`:<ul><li>a CFR 30 fps gameplay proxy</li><li>the game audio</li><li>the music edits</li><li>the narration WAVs</li></ul> |
| `render.sh` | Renders every deliverable and loudness-finishes it with `finalize.sh` (−14 LUFS, true peak ≤ −1.2 dBTP). It also writes the thumbnails. |

## Rebuild from scratch

```bash
cd animal_pairs/ad/remotion
npm ci
```

```bash
cd animal_pairs/ad
sh fetch_assets.sh /path/to/AnimalPairs
```

```bash
cd animal_pairs/ad
sh prepare_media.sh "/path/to/ScreenRecording_12-13-2026 13-50-54_1.mp4"
```

```bash
cd animal_pairs/ad
sh render.sh christmas
```

Preview and edit in Remotion Studio:

```bash
cd animal_pairs/ad/remotion
npx remotion studio
```

## After Christmas: evergreen version

```bash
cd animal_pairs/ad
sh render.sh evergreen
```

This renders every format with the everyday art:
- the standard wordmark and app icon
- the signature and Home character art
- a pastel gradient, with gentle sparkles instead of snow

It also leaves out the Christmas narration line. "This Christmas, discover…" is attached to the theme (`voIntro`), so the evergreen intro is music only, with its own headline. To make it permanent, set `"theme": "evergreen"` in `ad.config.json`.

**One caveat:** the gameplay recording itself shows the Christmas board, so the evergreen version is fully evergreen only after you record a non-Christmas round. Replace the recording, run `prepare_media.sh`, re-measure the events (see "New recording" below), and update the `srcFrom` values.

## Changing the edit

- **Retime a scene:** change `from`, `to` and `srcFrom` in `ad.config.json`. Headline cue times (`headlineAt`, `headlines[].at`) and voice `at` values are composition seconds.
- **Camera moves:** a list of `{ t, scale, x, y }` keyframes in recording pixels (1280 × 864). Keep `scale` ≤ about 1.14 and `y` near 430, so every card stays in frame; the composition also clamps the view at the edges.
- **New narration:** generate it with ElevenLabs, save the takes in `assets/audio/vo_takes`, convert them in `prepare_media.sh`, and update `voiceover[]`: `file`, `at`, `text` and the measured `duration`. Captions come from the same entries, and `exports/.../animal-pairs-captions.srt` is generated from `main30.voiceover`.
- **New format:** add a layout under `layouts` and an entry under `outputs`. `Root.tsx` registers it automatically.
- **New recording:** this production measured events by classifying each card ten times a second (face-down, face-up or matched) and matching the game's own sounds against the bundled sound files. Re-run that analysis and regenerate `gameplay-events.json`; `production-report.md` describes the method. Never hand-edit events to show a match that didn't happen.

## Rules this project follows

- **Real gameplay only.** No staged flips or matches, and the game's outcome is never altered. The highlights are drawn only at measured event times, around the cards, never over the animals.
- **Approved art only, unaltered.** It is only scaled, positioned or gently animated, never recoloured or redrawn.
- **Honest resolution.** The gameplay is a 1280 × 864 screen capture, shown in a viewport, with no AI upscaling or sharpening. It is not native 1080p.
- **No accessibility claims.** The ad does not advertise any accessibility feature; see `accessibility-test-checklist.md`.
- **No secrets in the repo.** ElevenLabs was used through its connector, and no API key is stored anywhere.
