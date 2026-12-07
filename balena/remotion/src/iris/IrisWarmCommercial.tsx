import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import drift from "./drift.json";

// Iris – violin, "warm commercial" cut: a 26.3 s vertical reel (1080 x 1920, 30 fps), no text or graphics.
// One continuous take, source 31.80 -> 58.10 s, original speed, original synced audio (violin + piano).
//
// Musical map (measured from the audio, see iris/README.md):
//   31.86 s  phrase starts after the only real rest (31.48-31.86 s)               -> reel start
//   37.0-38.6 and 40.65-42.1 s  cadence figure (E5-C#6, held F#-minor chord)        -> phrases end
//   42.20 s  next phrase attacks                                                    -> CUT to the room
//   49.72 s  last phrase begins (after the 49.58-49.72 s breath)                    -> push-in begins
//   55.2-55.75 s  final cadence (C#6 -> F#-minor), decays to the room floor by 56.9 s
//   56.7-57.0 s  bow lifts; 57.4 s talking starts -> audio fades out by 57.32 s
//   57.45-58.10 s  picture fades to black after the sound has settled
//
// Media prepared with FFmpeg (iris/prepare.sh):
//   public/iris/iris_mezz.mp4   picture, source 31.0-59.0 s, rotated upright (1520 x 2704), CRF 12, 50 fps
//   public/iris/iris_audio.wav  audio, source 31.80-57.32 s, 50 Hz high-pass, short fades, -16 LUFS

export const WARM = {
  srcStart: 31.8,
  mezzStart: 31.0,
  duration: 26.3,
  src: { w: 1520, h: 2704 },
  fadeIn: [0, 0.35] as [number, number],
  fadeOut: [25.65, 26.3] as [number, number],
  // three beats; times are reel seconds (source = reel + 31.8). Zoom 1 = full frame. Centre in source px.
  beats: {
    open: { from: 0, z0: 1.95, z1: 1.88, x: 690, y: 1290 }, // Iris and the violin: face, fingerboard, bow hand
    cutAtFrame: 311, // source 42.17 s, in the gap before the 42.20 s attack
    room: { z0: 1.08, z1: 1.1, x: 760, y: 1352 }, // window, upright piano, the whole room
    pushFrom: 17.92, // source 49.72 s, the last phrase
    pushLand: 23.6, // source 55.4 s, the final cadence
    hold: { z: 1.55, zEnd: 1.58, x: 740, y: 1490 }, // hold on Iris through the bow lift
  },
  followDrift: 1,
  grade: { lift: 1.0, shoulder: 0.06, warm: { r: 1.04, g: 1.0, b: 0.94 }, saturation: 1.06, relight: 0.26, vignette: 0.28 },
};

const easeIO = Easing.inOut(Easing.cubic);
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const logLerp = (a: number, b: number, u: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * u);

/** The camera for a frame: zoom and crop centre (source px), before drift. */
export function warmCamera(frame: number, fps: number) {
  const t = frame / fps;
  const B = WARM.beats;
  const cutT = B.cutAtFrame / fps;
  if (frame < B.cutAtFrame) {
    // beat 1: a slow, almost imperceptible settle on Iris
    const u = easeIO(Math.min(1, t / cutT));
    return { z: logLerp(B.open.z0, B.open.z1, u), x: B.open.x, y: B.open.y };
  }
  if (t < B.pushFrom) {
    // beat 2: the room, held (a hair of drift so it breathes)
    const u = (t - cutT) / (B.pushFrom - cutT);
    return { z: logLerp(B.room.z0, B.room.z1, u), x: B.room.x, y: B.room.y };
  }
  // beat 3: one gentle push-in across the last phrase, landing on the cadence, then a quiet hold
  const zStart = B.room.z1;
  if (t < B.pushLand) {
    const u = easeIO((t - B.pushFrom) / (B.pushLand - B.pushFrom));
    return { z: logLerp(zStart, B.hold.z, u), x: B.room.x + (B.hold.x - B.room.x) * u, y: B.room.y + (B.hold.y - B.room.y) * u };
  }
  const u = Math.min(1, (t - B.pushLand) / (WARM.duration - B.pushLand));
  return { z: logLerp(B.hold.z, B.hold.zEnd, u), x: B.hold.x, y: B.hold.y };
}

function driftAt(srcSec: number) {
  const f = (srcSec - drift.mezzStart) * drift.fps;
  const i = Math.max(0, Math.min(drift.dx.length - 2, Math.floor(f)));
  const u = Math.min(1, Math.max(0, f - i));
  return { dx: drift.dx[i] + (drift.dx[i + 1] - drift.dx[i]) * u, dy: drift.dy[i] + (drift.dy[i + 1] - drift.dy[i]) * u };
}

const toneTable = (() => {
  const { lift, shoulder } = WARM.grade;
  return Array.from({ length: 33 }, (_, i) => {
    const x = i / 32;
    let y = x + lift * Math.pow(x, 1.2) * Math.pow(1 - x, 3); // lift the shadows, blacks anchored
    if (x > 0.75) y -= shoulder * ((x - 0.75) / 0.25) ** 2; // roll the window highlights off
    return Math.min(1, Math.max(0, y)).toFixed(4);
  }).join(" ");
})();

export const IrisWarmCommercial: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const src = WARM.srcStart + t;

  const cam = warmCamera(frame, fps);
  const d = driftAt(src);
  const S = (cam.z * W) / WARM.src.w;
  const halfW = W / 2 / S, halfH = H / 2 / S;
  const cx = Math.min(WARM.src.w - halfW, Math.max(halfW, cam.x + WARM.followDrift * d.dx));
  const cy = Math.min(WARM.src.h - halfH, Math.max(halfH, cam.y + WARM.followDrift * d.dy));
  const left = W / 2 - cx * S, top = H / 2 - cy * S;
  const irisX = left + (700 + d.dx) * S, irisY = top + (1330 + d.dy) * S;

  const fade = interpolate(t, WARM.fadeIn, [0, 1], clampX) * interpolate(t, WARM.fadeOut, [1, 0], { ...clampX, easing: Easing.inOut(Easing.quad) });
  const g = WARM.grade;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="warm-grade" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues={toneTable} />
            <feFuncG type="table" tableValues={toneTable} />
            <feFuncB type="table" tableValues={toneTable} />
          </feComponentTransfer>
          <feColorMatrix type="matrix" values={`${g.warm.r} 0 0 0 0.004  0 ${g.warm.g} 0 0 0  0 0 ${g.warm.b} 0 0  0 0 0 1 0`} />
          <feColorMatrix type="saturate" values={String(g.saturation)} />
        </filter>
      </svg>
      <AbsoluteFill style={{ opacity: fade }}>
        <div style={{ position: "absolute", left, top, width: WARM.src.w * S, height: WARM.src.h * S, filter: "url(#warm-grade)" }}>
          <Video src={staticFile("iris/iris_mezz.mp4")} trimBefore={Math.round((WARM.srcStart - WARM.mezzStart) * fps)} muted style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", opacity: g.relight, background: `radial-gradient(ellipse ${380 * S}px ${720 * S}px at ${irisX}px ${irisY}px, rgba(255,236,214,1) 0%, rgba(255,236,214,0.55) 45%, rgba(255,236,214,0) 100%)` }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 55%, rgba(18,10,6,${g.vignette}) 100%)` }} />
      </AbsoluteFill>
      <Audio src={staticFile("iris/iris_audio.wav")} />
    </AbsoluteFill>
  );
};
