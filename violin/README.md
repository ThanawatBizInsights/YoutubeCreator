# Meet Your Violin

A 45-second first lesson for a six-year-old beginner (1920×1080, 30 fps). An isometric violin, built with the Anatomy kit, is shown one part at a time: tuning pegs, fingerboard, four strings, bridge, f-holes. Then it plays one slow bow stroke and shows how the string's vibration travels through the bridge into the body.

## How it is built

| Piece | Where | What it does |
|---|---|---|
| Geometry | `figure/geometry.mjs` | One model in millimetres at 4/4 proportions, drawn as kit solids (about 56 solids and 500 paths). The model holds: <ul><li>the body outline</li><li>ribs</li><li>top plate with grain, purfling and f-holes</li><li>chinrest, saddle, tailgut, tailpiece and 4 fine tuners</li><li>maple bridge with heart and kidney cutouts</li><li>neck, fingerboard with 4 green finger tapes, and nut</li><li>pegbox, 4 pegs and scroll</li><li>the bow: stick, hair, frog, ferrule and button</li><li>a display stand with ruler and label plate</li></ul> |
| Build | `figure/build.mjs` | Writes `figure/violin.html` (the Anatomy card with a calm parts tour) and `balena/remotion/src/violin/violin-layers.json`, which holds the same SVG layers plus highlight shapes, anchors, the projection and the model. |
| Video | `balena/remotion/src/violin/MeetYourViolin.tsx`, composition `Meet-Your-Violin` | Reuses those layers. Every motion is a function of the frame: <ul><li>highlights, label wires and finger presses</li><li>string plucks</li><li>the down-bow (the bow is built at rest and slid along its axis)</li><li>the string's standing wave</li><li>the bridge rocking about its feet</li><li>ripples drawn in the plane of the top plate, clipped to the body</li><li>the body glowing</li><li>sound arcs and notes leaving the f-holes</li><li>the camera push-in</li></ul> |
| Kit | `figure/kit/` | Vendored from the Anatomy skill (MIT, see `kit/LICENSE-anatomy`). |

### Render

```bash
sh violin/stage.sh
cd balena/remotion && NODE_USE_ENV_PROXY=1 npx remotion render Meet-Your-Violin out/Meet_Your_Violin_remotion.mp4 --codec=h264 --crf=16
cd balena && sh tools/finalize_remotion.sh remotion/out/Meet_Your_Violin_remotion.mp4 ../violin/output/Meet_Your_Violin.mp4 -16 -1.5
```

## Timeline

| Time (s) | Part | Narration (voice: Shanny – Kids American Storyteller, ElevenLabs `eleven_v4`) |
|---|---|---|
| 0.0–4.5 | Title; the violin fades in | "Hi there! This is your violin. Let's meet its parts!" |
| 4.5–9.0 | Tuning pegs (glow; each peg pulses in turn) | "These are the tuning pegs. Turn them to tune the strings." |
| 9.0–13.6 | Fingerboard; four fingertips press the A string on the tapes | "This is the fingerboard. Your fingers press the strings here." |
| 13.6–19.9 | Strings; G, D, A and E each light up and wiggle exactly when spoken | "Your violin has four strings: G, D, A and E." |
| 19.9–23.8 | Bridge (the camera pushes in) | "This little wooden bridge holds the strings up high." |
| 23.8–27.8 | f-holes | "These are the f-holes. They look like the letter f!" |
| 27.8–41.2 | Bow: lowers between the bridge and the fingerboard; one slow down-bow from 31.0 to 40.0 s on the open A (440 Hz) | "Now, let's pull the bow slowly, straight across the strings." |
| 33.6–41.5 | Vibration, in three steps: <ol><li>the string wiggles</li><li>a pulse runs to the bridge, which rocks and pushes the top one foot at a time</li><li>ripples spread from both feet across the top plate, the body glows and sound leaves the f-holes</li></ol> | "The string wiggles. The bridge passes the wiggle into the wooden body… and the whole violin sings!" |
| 41.2–45.0 | Recap: all five labels; "You met your violin!" | — |

## Verification

### Against Yamaha's Musical Instrument Guide

Sources: yamaha.com/en/musical_instrument_guide/violin, the pages mechanism/, mechanism002–004, play/play002–003 and trivia/trivia002. The model follows each of these points:

- **Bridge position.** "The cross of the f shape marks the position of the bridge and the sound post." The bridge stands on the f-hole notches, 195 mm from the top of the body.
- **Strings.** Four strings, E A D G from high to low. G is on the far (bass) side and E on the near (treble) side.
- **Pegs.** The pegbox drawing shows them two per side. From the nut: E (treble), G (bass), A (treble), D (bass).
- **Bowing.** Yamaha: "at right angles to the strings… between the end of the fingerboard and the bridge." The bow runs across the strings at x = 186 mm, between the bridge (161) and the fingerboard end (216).
- **Sound.** "Vibrations from the strings are transmitted to the top plate… through the bridge… pushes down on the top plate alternately one foot at a time." The bridge rocks about its feet, and the ripples start from both feet.
- **Bass bar and sound post.** The bass bar is on the left (G side) and the sound post under the bridge on the right (E side). The model's `soundPost` sits under the E-side foot. The sound post is not drawn, because it is inside the violin.
- **Proportions.** Measured from the pixels of Yamaha's parts diagram (body length = 1):

  | | Yamaha diagram | Model |
  |---|---|---|
  | Lower bout | 0.599 | 0.584 |
  | C-bout waist | 0.277 | 0.300 |
  | Upper bout | 0.483 | 0.472 |
  | Overall length | 1.685 | 1.666 |
  | Fingerboard end, from tail | 0.629 | 0.607 |
  | f-hole centre / bridge line | 0.434 | 0.452 |

  The waist was narrowed from 0.315 after the first comparison. Shading on the ribs makes the diagram's waist read slightly narrow, so the model keeps a standard-size waist of 107 mm.

### Against the photo

- Four pegs, two per side, and a scroll on the right.
- Black fingerboard, black chinrest on the bass side, maple bridge with a heart cutout.
- **Four green finger tapes.** Their spacing in the photo matches 2, 4, 5 and 7 semitones on the A string. The model places them at 35.7, 67.5, 82.0 and 108.8 mm from the nut, which equals 327 × (1 − 2^(−n/12)).
- The tailpiece is too dark in the photo to see whether it has fine tuners. Four built-in adjusters are drawn, as on most fractional violins, and Yamaha notes "some violins come with four adjusters".

### Label positions

Checked in the browser on the rendered figure:
- Every label wire ends on its part's rendered shape and on the topmost pixel there: pegs, fingerboard, bridge, and both f-holes.
- The G/D/A/E anchors lie on their own strings, along the speaking length.
- The Remotion projection matches the kit's `iso()` with a difference of 0 px.

### Drawing

`scripts/lines.mjs` from the Anatomy skill reports **0 of 227 line ends float**.

### Audio

- **Narration.** All 16 takes (8 lines × 2) were transcribed word-for-word by Whisper large-v3. Take 1 of each line is used, except "bow" and "vibe", which use take 2.
- **Bow.** Take 2 is a steady 440 Hz, the open A string. Take 1 was about 292 Hz (the D string), so it was rejected. The note is stretched to 9 s with atempo; pitch was checked at 440 Hz throughout.

## ElevenLabs usage (Creator plan)

Narration was 16 takes and the bow sound 2 takes. The account went from 2,008 to 4,344 of 144,577 characters, with $0 overage. Everything is on flow `O9fqyEVu3LVfjLo4e4ts`.

## Not done

- Nobody has listened to the audio. The checks above are measurements and transcriptions.
- The kit's geometry audit (`kit/audit.mjs`) was not run. Painter's order was checked visually and by the label occlusion test.
- The child's photo and Yamaha's images were used only as references. Neither is stored in the repository.
