# Animal Pairs: Match & Play — accessibility test checklist

**Status: not yet tested.** None of the items below has been verified. The promotional videos in this folder are **not** accessibility evidence. They were made from one screen recording of a sighted play-through with VoiceOver off, and they must not be used to claim support for VoiceOver, Larger Text or Reduced Motion.

Until each section below is passed and signed off, do not advertise these features in App Store text, screenshots, videos or social posts.

## How to run

**Devices:** test on at least:
- an iPad (the recording was made on an iPad, landscape)
- a small iPhone (iPhone SE, 3rd generation)
- a large iPhone (Pro Max)

Use the shipping iOS version, and the App Store build that the ad points to. The Christmas branch is `christmas-1.0.1`.

**Settings:** Settings › Accessibility. Turn on one feature at a time, then test the combinations noted below.

**Recording results:** for every check, record:
- Pass, Fail or N/A
- device and iOS version
- build number
- tester
- date
- a short note, or a screen recording file name

Keep this evidence separate from the marketing assets.

## 1. VoiceOver navigation

- [ ] Every screen can be reached and operated by swiping alone, with no dead ends: Opening video, Home, Let's set up!, the board, Pause, Results, Parents, Settings.
- [ ] The focus order follows the visual reading order on each screen, in both portrait and landscape.
- [ ] Every button has a clear spoken label and trait, for example "Start, button", "Hint, button", "Pause, button", "Sound on, button" and "Home, button".
- [ ] Decorative art (snow, trees, bunting, holly, the floral corners) is not focusable and is not read aloud.
- [ ] The opening video can be skipped or stopped with VoiceOver, and its audio does not talk over VoiceOver.
- [ ] Magic Tap and the two-finger scrub (Escape) behave as expected: Escape closes Pause and Parents and goes back where that makes sense.

## 2. Hidden card labels before flipping

- [ ] A face-down card is announced without giving away its animal, for example "Card 7, face down, button". Its position (row and column, or number) is announced.
- [ ] The accessibility label, value and hint never reveal the animal, the pose or the pair, including after a card has been flipped back over.
- [ ] Cards that are already matched are announced as matched and are either not activatable or clearly marked.

## 3. Animal identification after flipping

- [ ] When a card turns face up, VoiceOver announces the animal and its picture, for example "Iris the kitten, dressed as Santa". The text comes from `Localizable.xcstrings` `art.<animal>.<pose>`, including the Christmas `santa` pictures.
- [ ] All 10 animals × every pose in the active picture set have a description. Check: Momo, Iris, Nori, Sprout, Mochi, Sunny, Maple, Clover, Rusty, Pebble.
- [ ] Look-alike poses are described distinctly enough to tell them apart in Exact Pose mode.

## 4. Successful match announcements

- [ ] A match is announced, for example "Match! Two Noris", and is not lost under the animal's voice clip or the music. Check with Music and Sound Effects both on and both off.
- [ ] A miss is announced, for example "Not a match", before the cards turn back, and VoiceOver focus does not jump unexpectedly.
- [ ] Progress ("3 of 10 pairs") can be read on demand.
- [ ] The results screen reads its title, message, tries and hints, and the "Play again", "Choose another board" and "Home" buttons, in order.

## 5. Exact Pose mode

- [ ] The mode is explained to VoiceOver users on "Let's set up!" ("Same animal and same pose make a pair").
- [ ] Pose descriptions make it possible to complete an Exact Pose round with VoiceOver alone, with no sight needed. Have a tester complete at least one full 12-card round with eyes closed.
- [ ] The "A pair" and "Not a pair" examples on the setup screen are read meaningfully.

## 6. Settings

- [ ] The Music, Sound Effects and Voice switches are labelled, report their on/off state, and take effect immediately.
- [ ] Any picture set or difficulty setting persists, and is announced after the app restarts.

## 7. Parents area

- [ ] The parental gate is usable with VoiceOver without becoming trivially bypassable, and its instructions are read aloud.
- [ ] Every link (Privacy Policy, Support, Terms of Use) is labelled as a link and opens correctly.

## 8. Purchase and restore (sandbox)

Use a sandbox Apple ID and the StoreKit configuration (`Config/Products.storekit`) or App Store Connect sandbox, with product `com.littlesnowyowl.animalpairs.fullgame`.

- [ ] The Full Game Unlock price, what it unlocks and the Buy button are read correctly with VoiceOver.
- [ ] The system purchase sheet appears, can be completed and cancelled, and the app announces the result: success, cancelled, or pending (Ask to Buy).
- [ ] Restore Purchases works on a fresh install and is announced. Locked poses become available without restarting the app.
- [ ] Locked content is announced as locked, not silently skipped.

## 9. Larger Text (Dynamic Type)

- [ ] At every text size up to the largest Accessibility sizes, all text on Home, setup, board, results, Parents and the purchase screens stays readable, with no clipping, overlap or truncation of meaning.
- [ ] Buttons grow or wrap without hiding other controls. The board still fits, or scrolls deliberately.
- [ ] Check with Bold Text on.

## 10. Reduced Motion

- [ ] With Reduce Motion on, card flips, confetti, the trophy animation, the snowfall and the opening video either stop or switch to simple cross-fades.
- [ ] Nothing flashes more than 3 times per second, with or without Reduce Motion.
- [ ] Check "Prefer Cross-Fade Transitions" and Auto-Play Animated Images off.

## 11. Also worth checking

- [ ] Colour is not the only signal for a match: the green border also has the tick icon, and a spoken announcement is covered above. Check with Increase Contrast and the colour filters (Settings › Accessibility › Display).
- [ ] Every touch target is at least 44 × 44 pt.
- [ ] The app behaves correctly with Guided Access, for parents.

## Sign-off

| Area | Result | Device / iOS | Build | Tester | Date |
|---|---|---|---|---|---|
| VoiceOver navigation | | | | | |
| Hidden card labels | | | | | |
| Animal identification | | | | | |
| Match announcements | | | | | |
| Exact Pose | | | | | |
| Settings | | | | | |
| Parents area | | | | | |
| Purchase / restore (sandbox) | | | | | |
| Larger Text | | | | | |
| Reduced Motion | | | | | |
