// Balena Coconut Cold Brew — 16 s Thai how-to reel (1080×1920, 30 fps, 480 frames).
// All times are in seconds on the output timeline. Both clips play at real speed.

export const FPS = 30;
export const TOTAL_FRAMES = 480;

export const media = {
  /** 8 s anime clip: tongs drop ice into the empty glass (0.5–1.0 s), then clear coconut water is poured (2.4–7.4 s). */
  clipA: "coconut/clip_a.mp4",
  /** 8 s anime clip: same set, glass of ice + coconut water; cold brew pour (0.4–3.5 s), stir (3.8–5.6 s), settled drink. */
  clipB: "coconut/clip_b.mp4",
  /** Supplied ending thumbnail: finished drink beside the Balena Cold Brew Concentrate Original 500 mL pouch. */
  endThumb: "coconut/end_thumb.webp",
};

/** Hard match cut from clip A to clip B. A ends with the pitcher gone (clean glass), B opens on the same glass before its pitcher enters. */
export const CUT_AT = 8.0;

/**
 * Ending: clip B's last frames and the thumbnail show the same set and glass size, but the thumbnail is framed
 * ~148 px left / ~145 px up. A 1.16× framing is the smallest at which both fill the screen with the glasses aligned,
 * so B pushes in to that framing, dissolves into the thumbnail at the same framing, and the thumbnail settles back
 * to its full frame so the original pouch label is complete and readable for the final hold.
 */
export const ending = {
  pushFrom: 13.3,
  pushTo: 14.2,
  dissolveFrom: 14.2,
  dissolveTo: 14.55,
  settleFrom: 14.55,
  settleTo: 15.2,
  /** matched framing (transform-origin 0 0): B → translate(bx, by) scale(s); thumbnail → scale(s). */
  s: 1.16,
  bx: -170,
  by: -169,
};

/** Thai voice-over (ElevenLabs eleven_v4, voice "HammyTH – Warm & friendly"). `at` = when the file starts. */
export const voiceOver = [
  { id: "vo1", file: "coconut/vo/vo1_ice.mp3", at: 0.25, text: "ใส่น้ำแข็งลงแก้ว", cue: "ice in the tongs; cubes drop at 0.6 s" },
  { id: "vo2", file: "coconut/vo/vo2_coconut.mp3", at: 2.5, text: "เติมน้ำมะพร้าวหนึ่งร้อยยี่สิบมิลลิลิตร", cue: "pitcher of coconut water enters at 2.4 s" },
  { id: "vo3", file: "coconut/vo/vo3_coldbrew.mp3", at: 8.4, text: "ตามด้วยโคลด์บรูว์บาเลน่า สี่สิบมิลลิลิตร", cue: "cold brew pitcher enters at 8.4 s" },
  { id: "vo4", file: "coconut/vo/vo4_stir.mp3", at: 11.9, text: "คนเบา ๆ ก็พร้อมดื่มแล้วค่ะ", cue: "spoon enters at 11.83 s" },
] as const;
