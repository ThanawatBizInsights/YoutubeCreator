import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import drift from "./drift.json";

// Iris – violin, a text-free 26.3 s vertical reel (1080 x 1920, 30 fps).
// Source: GH010462.mp4 (GoPro, 2704 x 1520 rotated 90° -> 1520 x 2704, 50 fps, 70.2 s).
// The reel is one continuous take: source 31.80 s (the phrase start after the only real rest)
// to 58.10 s. Final note 55.6 s, decays to the room floor by 56.9 s, bow lifts 56.7–57.0 s,
// she lowers the violin from 57.5 s. Speech begins at 57.4 s, so the original audio fades out
// by 57.32 s and the picture holds and fades to black by 58.10 s.
// Media (prepared with FFmpeg, see iris/README.md):
//   public/iris/iris_mezz.mp4   picture, source 31.0–59.0 s, rotated, CRF 12, 50 fps, no audio
//   public/iris/iris_audio.wav  synced audio, source 31.80–57.32 s, 50 Hz high-pass, fades, -16 LUFS

// ---------------------------------------------------------------- edit decisions (all editable)
export const IRIS = {
  srcStart: 31.8, // source second shown at reel frame 0
  mezzStart: 31.0, // source second of mezzanine frame 0
  duration: 26.3, // seconds
  src: { w: 1520, h: 2704 },
  fadeIn: [0, 0.3] as [number, number],
  fadeOut: [25.65, 26.3] as [number, number], // source 57.45 -> 58.10
  // camera: zoom (1 = full frame) and the crop centre in source pixels, keyed on reel seconds.
  // Musical anchors: 4.3 s = source 36.1 (breath) -> ease out; 12.95 s = source 44.75 (phrase change) -> push-in.
  camera: [
    { t: 0.0, z: 1.95, x: 690, y: 1290 }, // modest crop: face, violin, bow hand
    { t: 4.3, z: 1.88, x: 695, y: 1300 }, // slow drift through the first phrase
    { t: 8.6, z: 1.08, x: 760, y: 1352 }, // eased out: window, piano, the whole room
    { t: 12.95, z: 1.1, x: 760, y: 1362 }, // hold the wide
    { t: 15.9, z: 1.42, x: 765, y: 1470 }, // one subtle push-in at the phrase change (full length kept)
    { t: 26.3, z: 1.48, x: 765, y: 1480 }, // creeps in through the ending
  ],
  followDrift: 1, // 1 = the crop follows the measured (smoothed) camera drift
  grade: {
    lift: 1.0, // shadow lift: y = x + lift * x^1.2 * (1-x)^3
    shoulder: 0.06, // highlight roll-off above 0.75 (white -> 0.94)
    warm: { r: 1.035, g: 1.0, b: 0.95 },
    saturation: 1.06,
    relight: 0.26, // soft-light power window on Iris (face and dress)
    vignette: 0.3,
  },
};

// ---------------------------------------------------------------- helpers
const ease = Easing.inOut(Easing.cubic);
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function cameraAt(t: number) {
  const k = IRIS.camera;
  let i = 0;
  while (i < k.length - 2 && t > k[i + 1].t) i++;
  const a = k[i], b = k[i + 1];
  const u = ease(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  // interpolate zoom in log space so the move feels even
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  return { z, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

function driftAt(srcSec: number) {
  const f = (srcSec - drift.mezzStart) * drift.fps;
  const i = Math.max(0, Math.min(drift.dx.length - 2, Math.floor(f)));
  const u = Math.min(1, Math.max(0, f - i));
  return { dx: drift.dx[i] + (drift.dx[i + 1] - drift.dx[i]) * u, dy: drift.dy[i] + (drift.dy[i + 1] - drift.dy[i]) * u };
}

const toneTable = (() => {
  const { lift, shoulder } = IRIS.grade;
  return Array.from({ length: 33 }, (_, i) => {
    const x = i / 32;
    let y = x + lift * Math.pow(x, 1.2) * Math.pow(1 - x, 3);
    if (x > 0.75) y -= shoulder * ((x - 0.75) / 0.25) ** 2;
    return Math.min(1, Math.max(0, y)).toFixed(4);
  }).join(" ");
})();

// ---------------------------------------------------------------- composition
export const IrisViolinCinematic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const src = IRIS.srcStart + t;

  const cam = cameraAt(t);
  const d = driftAt(src);
  const S = (cam.z * W) / IRIS.src.w; // screen px per source px
  // crop centre follows the scene, then is clamped so the picture always covers the frame
  const halfW = W / 2 / S, halfH = H / 2 / S;
  const cx = Math.min(IRIS.src.w - halfW, Math.max(halfW, cam.x + IRIS.followDrift * d.dx));
  const cy = Math.min(IRIS.src.h - halfH, Math.max(halfH, cam.y + IRIS.followDrift * d.dy));
  const left = W / 2 - cx * S, top = H / 2 - cy * S;

  // Iris's torso in output coordinates (for the soft relight), following the drift
  const irisX = left + (700 + d.dx) * S, irisY = top + (1330 + d.dy) * S;

  const fade = interpolate(t, IRIS.fadeIn, [0, 1], clampX) * interpolate(t, IRIS.fadeOut, [1, 0], { ...clampX, easing: Easing.inOut(Easing.quad) });
  const g = IRIS.grade;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="iris-grade" colorInterpolationFilters="sRGB">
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
        <div style={{ position: "absolute", left, top, width: IRIS.src.w * S, height: IRIS.src.h * S, filter: "url(#iris-grade)" }}>
          <Video
            src={staticFile("iris/iris_mezz.mp4")}
            trimBefore={Math.round((IRIS.srcStart - IRIS.mezzStart) * fps)}
            muted
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        {/* soft power window: lifts face and dress a touch more than the room */}
        <div
          style={{
            position: "absolute", inset: 0, mixBlendMode: "soft-light", opacity: g.relight,
            background: `radial-gradient(ellipse ${380 * S}px ${720 * S}px at ${irisX}px ${irisY}px, rgba(255,236,214,1) 0%, rgba(255,236,214,0.55) 45%, rgba(255,236,214,0) 100%)`,
          }}
        />
        {/* gentle vignette */}
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 55%, rgba(18,10,6,${g.vignette}) 100%)` }} />
      </AbsoluteFill>

      <Audio src={staticFile("iris/iris_audio.wav")} />
    </AbsoluteFill>
  );
};
