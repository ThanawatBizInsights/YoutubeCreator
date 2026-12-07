import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import drift from "./drift.json";

// Iris – violin, "Watercolor Brush" edit (art direction: Lemo Opuscar styles/watercolor/STYLE.md).
// 1080 x 1920, 30 fps, 27.0 s. Iris's real performance is the image; the watercolor lives only in
// the paper grain, the opening brush-edge wipe, and the wash that paints in around the edges after
// she lifts the bow, ending in a paper mist (the style's chapter end). No text, no added sound.
//
// One continuous take: source 31.80 -> 58.80 s at original speed, original synced audio.
//   31.86 s  phrase start (after the only real rest)          49.72 s  last phrase -> push-in begins
//   55.2-55.75 s  final cadence; decays to the room floor by 56.9 s
//   56.7-57.0 s  bow lifts -> the wash paints in               57.4 s  talking -> audio out by 57.32 s
//   57.5-58.1 s  paper mist rises (the pianist stands at 58.0 s; by then the picture is mostly paper)
// Media prepared with FFmpeg (iris/prepare_watercolor.sh):
//   iris_wc_mezz.mp4   source 31.0-59.6 s, rotated upright, gentle exposure curve, CRF 12, 50 fps
//   iris_wc_audio.wav  source 31.80-57.32 s, 50 Hz high-pass, light denoise, fades, -16 LUFS
//   paper.jpg          warm cotton paper (iris/watercolor/paper.py, the style's paper recipe)

export const WC = {
  srcStart: 31.8,
  mezzStart: 31.0,
  duration: 27.0,
  src: { w: 1520, h: 2704 },
  wipe: [0.0, 0.55] as [number, number], // opening brush-edge wipe from paper
  camera: {
    hold: { z0: 1.25, z1: 1.27, x: 760, y: 1400 }, // Iris full length in the warm room
    pushFrom: 17.92, // source 49.72 s: the last phrase
    pushLand: 23.6, // source 55.4 s: the final cadence
    land: { z: 1.55, zEnd: 1.58, x: 740, y: 1490 },
  },
  wash: {
    from: 24.95, // source 56.75 s: the bow leaves the string
    sweep: 0.7, // seconds for the brush to travel once around the frame
    stroke: 0.4, // seconds for each part of the edge to settle
    inset: { x: 78, y: 92 }, // final band width at the frame edges (output px)
    squareness: 7, // superellipse exponent: a rounded-rectangle wash, not an oval
    bleed: [0, 30, 58], // how far each pigment pass reaches in over the picture (px)
  },
  mist: [25.7, 26.3] as [number, number], // source 57.5 -> 58.1 s
  paperGrain: 0.12,
  grade: { warm: { r: 1.045, g: 1.0, b: 0.935 }, saturation: 1.05, relight: 0.2, vignette: 0.18 },
  palette: { sky: "#9fb4c4", ochre: "#d8b088", rose: "#d99c98", ink: "#5a3b26", pool: "#7a5f4c" },
  seed: 11,
};

// ---------------------------------------------------------------- deterministic helpers
const mulberry = (s: number) => () => {
  s |= 0; s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** periodic value noise on the circle (period 2π), n knots */
const circleNoise = (seed: number, n: number) => {
  const r = mulberry(seed);
  const k = Array.from({ length: n }, () => r() * 2 - 1);
  return (th: number) => {
    const u = ((th / (2 * Math.PI)) * n + n * 8) % n;
    const i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f);
    return k[i] * (1 - s) + k[(i + 1) % n] * s;
  };
};
const ease = Easing.inOut(Easing.cubic);
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const logLerp = (a: number, b: number, u: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * u);
const pts = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z";

const N = 180; // boundary samples
const shapeA = circleNoise(WC.seed, 7), shapeB = circleNoise(WC.seed + 1, 19), delayN = circleNoise(WC.seed + 2, 9);
const passNoise = [0, 1, 2].map((i) => circleNoise(WC.seed + 10 + i, 13));
const bristles = (() => {
  const r = mulberry(WC.seed + 40);
  return Array.from({ length: 8 }, (_, i) => ({
    off: 6 + r() * 26, // px outward from the edge
    w: 0.9 + r() * 1.4,
    o: 0.3 + r() * 0.5,
    dash: `${(10 + r() * 50).toFixed(0)} ${(3 + r() * 14).toFixed(0)} ${(4 + r() * 20).toFixed(0)} ${(2 + r() * 9).toFixed(0)}`,
    end: 0.55 + r() * 0.45, // early end: the flying white runs out
    start: r() * 0.25,
    phase: i * 0.7,
  }));
})();

function camera(t: number) {
  const C = WC.camera;
  if (t < C.pushFrom) return { z: logLerp(C.hold.z0, C.hold.z1, t / C.pushFrom), x: C.hold.x, y: C.hold.y };
  if (t < C.pushLand) {
    const u = ease((t - C.pushFrom) / (C.pushLand - C.pushFrom));
    return { z: logLerp(C.hold.z1, C.land.z, u), x: C.hold.x + (C.land.x - C.hold.x) * u, y: C.hold.y + (C.land.y - C.hold.y) * u };
  }
  const u = Math.min(1, (t - C.pushLand) / (WC.duration - C.pushLand));
  return { z: logLerp(C.land.z, C.land.zEnd, u), x: C.land.x, y: C.land.y };
}
function driftAt(srcSec: number) {
  const f = Math.min((srcSec - drift.mezzStart) * drift.fps, drift.dx.length - 1.001);
  const i = Math.max(0, Math.floor(f)), u = Math.min(1, Math.max(0, f - i));
  return { dx: drift.dx[i] + (drift.dx[i + 1] - drift.dx[i]) * u, dy: drift.dy[i] + (drift.dy[i + 1] - drift.dy[i]) * u };
}

/** Painting progress (0..1) of the edge at angle th: the brush travels clockwise from the top left. */
const progressAt = (t: number, th: number) => {
  const around = (((th + Math.PI * 0.75) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
  const start = WC.wash.from + around * WC.wash.sweep + delayN(th) * 0.08;
  return ease(Math.min(1, Math.max(0, (t - start) / WC.wash.stroke)));
};

export const IrisWatercolor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const src = WC.srcStart + t;

  // ---- reframing (one push-in), following the measured camera drift
  const cam = camera(t);
  const d = driftAt(src);
  const S = (cam.z * W) / WC.src.w;
  const halfW = W / 2 / S, halfH = H / 2 / S;
  const cx = Math.min(WC.src.w - halfW, Math.max(halfW, cam.x + d.dx));
  const cy = Math.min(WC.src.h - halfH, Math.max(halfH, cam.y + d.dy));
  const left = W / 2 - cx * S, top = H / 2 - cy * S;
  const toOut = (x: number, y: number): [number, number] => [left + (x + d.dx) * S, top + (y + d.dy) * S];
  const [irisX, irisY] = toOut(700, 1330);
  const wx = W / 2, wy = H / 2; // the wash frames the picture (Iris is centred by the camera)

  // ---- the painted window: a ragged ellipse whose edge is brushed in from outside the frame
  const washOn = t >= WC.wash.from;
  const far = Math.hypot(W, H);
  const A = W / 2 - WC.wash.inset.x, Bh = H / 2 - WC.wash.inset.y, n = WC.wash.squareness;
  const superR = (th: number) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(th) / A), n) + Math.pow(Math.abs(Math.sin(th) / Bh), n), 1 / n);
  /** inner edge of a wash pass at angle th: brushed in from outside the frame, then ragged */
  const ring = (inward: number, jitter: (th: number) => number): [number, number][] =>
    Array.from({ length: N }, (_, i) => {
      const th = (i / N) * 2 * Math.PI;
      const p = progressAt(t, th);
      const r = superR(th) + 22 * shapeA(th) + 9 * shapeB(th) + 10 * jitter(th) - inward;
      const rr = r + (1 - p) * far;
      return [wx + Math.cos(th) * rr, wy + Math.sin(th) * rr];
    });
  const frameRect = `M-60 -60H${W + 60}V${H + 60}H-60Z`;
  const passes = washOn ? [0, 1, 2].map((i) => ring(WC.wash.bleed[i], passNoise[i])) : [];
  const paperRing = washOn ? ring(-12, passNoise[0]) : [];

  // bristle tracks: thin dashed ink lines just outside the edge, only where the brush has passed
  const bristlePaths = washOn
    ? bristles.map((b) => {
        const runs: string[] = []; let cur: [number, number][] = [];
        for (let i = 0; i <= N; i++) {
          const th = (i / N) * 2 * Math.PI;
          const around = (((th + Math.PI * 0.75) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
          const painted = progressAt(t, th) > 0.97 && around >= b.start && around <= b.end;
          if (painted) {
            const r = superR(th) + 22 * shapeA(th) + 9 * shapeB(th) - 14 + b.off + Math.sin(th * 7 + b.phase) * 4;
            cur.push([wx + Math.cos(th) * r, wy + Math.sin(th) * r]);
          } else if (cur.length) { runs.push(cur.map(([x, y], j) => `${j ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")); cur = []; }
        }
        if (cur.length) runs.push(cur.map(([x, y], j) => `${j ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""));
        return { ...b, d: runs.join("") };
      })
    : [];

  // ---- opening brush-edge wipe and closing mist (paper over the picture, wavy edges)
  const wipeP = interpolate(t, WC.wipe, [0, 1], { ...clampX, easing: Easing.out(Easing.cubic) });
  const wipeEdge = (y: number) => -120 + wipeP * (W + 260) + 38 * Math.sin(y * 0.011 + 1.3) + 16 * Math.sin(y * 0.037);
  const wipePath = wipeP < 1 ? `M${W + 60} -60L${Array.from({ length: 41 }, (_, i) => { const y = -60 + (i * (H + 120)) / 40; return `${wipeEdge(y).toFixed(1)} ${y.toFixed(1)}`; }).join("L")}L${W + 60} ${H + 60}Z` : "";
  const mistP = interpolate(t, WC.mist, [0, 1], { ...clampX, easing: Easing.inOut(Easing.sin) });
  const mistEdge = (x: number) => H + 160 - mistP * (H + 420) + 34 * Math.sin(x * 0.012 + 0.6) + 14 * Math.sin(x * 0.041 + 2);
  const mistPath = mistP > 0 ? `M-60 ${H + 60}L${Array.from({ length: 31 }, (_, i) => { const x = -60 + (i * (W + 120)) / 30; return `${x.toFixed(1)} ${mistEdge(x).toFixed(1)}`; }).join("L")}L${W + 60} ${H + 60}Z` : "";

  const g = WC.grade, P = WC.palette;
  return (
    <AbsoluteFill style={{ backgroundColor: "#f1e9da" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="wc-warm" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${g.warm.r} 0 0 0 0.004  0 ${g.warm.g} 0 0 0  0 0 ${g.warm.b} 0 0  0 0 0 1 0`} />
          <feColorMatrix type="saturate" values={String(g.saturation)} />
        </filter>
      </svg>

      {/* Iris: the real performance, warm-graded */}
      <div style={{ position: "absolute", left, top, width: WC.src.w * S, height: WC.src.h * S, filter: "url(#wc-warm)" }}>
        <Video src={staticFile("iris/iris_wc_mezz.mp4")} trimBefore={Math.round((WC.srcStart - WC.mezzStart) * fps)} muted style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", opacity: g.relight, background: `radial-gradient(ellipse ${380 * S}px ${720 * S}px at ${irisX}px ${irisY}px, rgba(255,236,214,1) 0%, rgba(255,236,214,0.55) 45%, rgba(255,236,214,0) 100%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 75% 62% at 50% 52%, rgba(0,0,0,0) 58%, rgba(60,38,20,${g.vignette}) 100%)` }} />
      {/* the page under everything: a faint paper grain so the footage sits on the sheet */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("iris/paper.jpg")})`, backgroundSize: "cover", mixBlendMode: "multiply", opacity: WC.paperGrain }} />

      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="wc-paper" patternUnits="userSpaceOnUse" width={W} height={H}>
            <image href={staticFile("iris/paper.jpg")} width={W} height={H} />
          </pattern>
          {/* ragged, pooled watercolour edge */}
          <filter id="wc-rag" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={WC.seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={26} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation={0.7} />
          </filter>
 <filter id="wc-feather" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={16} /></filter>
          <filter id="wc-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.4} /></filter>
          <filter id="wc-mist" x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={WC.seed + 3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={40} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation={14} />
          </filter>
          <linearGradient id="wc-g0" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.sky} /><stop offset="0.35" stopColor={P.sky} /><stop offset="0.55" stopColor={P.ochre} /><stop offset="0.85" stopColor={P.ochre} /><stop offset="1" stopColor={P.rose} />
          </linearGradient>
          <linearGradient id="wc-g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={P.sky} /><stop offset="0.45" stopColor={P.ochre} /><stop offset="0.75" stopColor={P.rose} /><stop offset="1" stopColor={P.ochre} />
          </linearGradient>
          <radialGradient id="wc-g2" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.5" stopColor={P.ochre} /><stop offset="0.8" stopColor={P.rose} /><stop offset="1" stopColor={P.pool} />
          </radialGradient>
        </defs>

        {/* closing mist: paper rises over the picture (under the painted border) */}
        {mistPath ? <path d={mistPath} fill="url(#wc-paper)" filter="url(#wc-mist)" /> : null}

        {washOn ? (
          <g>
            <g filter="url(#wc-rag)">
              {/* paper fills the margin, then three transparent passes; darker where they overlap */}
              <path d={frameRect + pts(paperRing)} fill="url(#wc-paper)" fillRule="evenodd" filter="url(#wc-feather)" opacity={0.86} />
              {passes.map((r, i) => (
                <path key={i} d={frameRect + pts(r)} fill={`url(#wc-g${i})`} fillRule="evenodd" opacity={[0.46, 0.3, 0.2][i]} style={{ mixBlendMode: "multiply" }} />
              ))}
              {/* pooled pigment along each wet edge: darker where the passes stop */}
              {passes.map((r, i) => (
                <path key={`e${i}`} d={pts(r)} fill="none" stroke={P.pool} strokeWidth={[7, 4, 3][i]} opacity={[0.38, 0.1, 0.07][i]} filter="url(#wc-soft)" style={{ mixBlendMode: "multiply" }} />
              ))}
            </g>
            {/* dry-brush bristle tracks (flying white) */}
            {bristlePaths.map((b, i) => (
              <path key={`b${i}`} d={b.d} fill="none" stroke={P.ink} strokeWidth={b.w} strokeDasharray={b.dash} strokeLinecap="round" opacity={b.o} style={{ mixBlendMode: "multiply" }} />
            ))}
          </g>
        ) : null}

        {/* opening brush-edge wipe: the paper is pulled away to reveal Iris */}
        {wipePath ? <path d={wipePath} fill="url(#wc-paper)" filter="url(#wc-rag)" /> : null}
      </svg>

      <Audio src={staticFile("iris/iris_wc_audio.wav")} />
    </AbsoluteFill>
  );
};
