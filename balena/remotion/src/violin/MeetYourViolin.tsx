import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import data from "./violin-layers.json";

// "Meet Your Violin": a 45-second first lesson for a six-year-old. The drawing is the Anatomy-kit
// figure built by violin/figure/build.mjs (same SVG layers, same projection); every motion here is a
// function of the video frame.

const FONT = "Kanit Violin";
loadFont({ family: FONT, url: staticFile("fonts/KanitBalena-SemiBold.ttf"), weight: "600" });
loadFont({ family: FONT, url: staticFile("fonts/KanitBalena-Medium.ttf"), weight: "500" });

type Pt = [number, number];
type P3 = [number, number, number];
const W = data.width, H = data.height;
const GOLD = "#ffb21a";
const INK = "#3a1d0c";

// ---------------------------------------------------------------- the kit's camera, in TS
const RAD = Math.PI / 180;
const cam = (() => {
  const a = data.P.azimuth * RAD, e = data.P.elevation * RAD;
  return { sinA: Math.sin(a), cosA: Math.cos(a), sinE: Math.sin(e), cosE: Math.cos(e), k: data.P.scale * Math.sqrt(1.6) };
})();
const iso = ([x, y, z]: P3): Pt => [
  data.P.origin[0] + (x * cam.sinA - y * cam.cosA) * cam.k,
  data.P.origin[1] + ((x * cam.cosA + y * cam.sinA) * cam.sinE - z * cam.cosE) * cam.k,
];
const lerp3 = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const d = (pts: Pt[], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");

// ---------------------------------------------------------------- timeline (seconds)
const VO = {
  intro: { at: 0.7, file: "intro", text: ["Hi there! This is your violin.", "Let's meet its parts!"] },
  pegs: { at: 4.8, file: "pegs", text: ["These are the tuning pegs.", "Turn them to tune the strings."] },
  fingerboard: { at: 9.3, file: "fingerboard", text: ["This is the fingerboard.", "Your fingers press the strings here."] },
  strings: { at: 13.9, file: "strings", text: ["Your violin has four strings:", "G, D, A and E."] },
  bridge: { at: 20.2, file: "bridge", text: ["This little wooden bridge", "holds the strings up high."] },
  fholes: { at: 24.1, file: "fholes", text: ["These are the f-holes.", "They look like the letter f!"] },
  bow: { at: 28.1, file: "bow", text: ["Now, let's pull the bow slowly,", "straight across the strings."] },
  vibe: { at: 33.6, file: "vibe", text: ["The string wiggles. The bridge passes the wiggle", "into the wooden body… and the whole violin sings!"] },
} as const;
const VO_LEN: Record<keyof typeof VO, number> = { intro: 3.44, pegs: 3.48, fingerboard: 3.62, strings: 5.3, bridge: 2.9, fholes: 2.96, bow: 4.06, vibe: 6.94 };
const SEG = {
  pegs: [4.5, 9.0], fingerboard: [9.0, 13.6], strings: [13.6, 19.9], bridge: [19.9, 23.8], fholes: [23.8, 27.8],
  bow: [27.8, 41.2], outro: [41.2, 45.0],
} as const;
// word times from Whisper (take strings_1 and vibe_2), shifted to the timeline
const LETTERS: { name: "G" | "D" | "A" | "E"; at: number }[] = [
  { name: "G", at: VO.strings.at + 2.14 }, { name: "D", at: VO.strings.at + 3.02 },
  { name: "A", at: VO.strings.at + 3.9 }, { name: "E", at: VO.strings.at + 5.1 },
];
const BOW = { enter: 28.4, down: 30.4, from: 31.0, to: 40.0, lift: 40.3, gone: 41.0, start: 72, travel: 420 };
const V = {
  wiggle: VO.vibe.at + 0.12, // "The string wiggles"
  bridge: VO.vibe.at + 1.92, // "The bridge passes the wiggle"
  body: VO.vibe.at + 3.94, // "into the wooden body"
  sings: VO.vibe.at + 5.56, // "and the whole violin sings!"
};

// ---------------------------------------------------------------- small helpers
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.35) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
const byName = Object.fromEntries(data.model.strings.map((s) => [s.name, s])) as Record<string, (typeof data.model.strings)[number]>;
const layerSvg = Object.fromEntries(data.layers.map((l) => [l.id, l.svg]));

// ---------------------------------------------------------------- pieces
const Layer: React.FC<{ id: string; style?: React.CSSProperties; transform?: string }> = ({ id, style, transform }) => (
  <g transform={transform} style={style} dangerouslySetInnerHTML={{ __html: layerSvg[id] }} />
);

const Glow: React.FC<{ paths: string[]; o: number }> = ({ paths, o }) =>
  o <= 0.001 ? null : (
    <g opacity={o}>
      <g filter="url(#v-halo)">{paths.map((p, i) => <path key={i} d={p} />)}</g>
      <g filter="url(#v-ring)">{paths.map((p, i) => <path key={i} d={p} />)}</g>
    </g>
  );

/** A label chip joined to its part by a wire whose terminal dot lands on the part. */
const Chip: React.FC<{ at: Pt; to: Pt; text: string; o: number; size?: number; accent?: string }> = ({ at, to, text, o, size = 36, accent = GOLD }) => {
  if (o <= 0.001) return null;
  const w = text.length * size * 0.56 + size * 1.2, h = size * 1.7;
  const cx = Math.max(Math.min(to[0], at[0] + w / 2 - 14), at[0] - w / 2 + 14);
  const cy = to[1] > at[1] ? at[1] + h / 2 : at[1] - h / 2;
  const s = 0.85 + 0.15 * o;
  return (
    <g opacity={o}>
      <path d={d([[cx, cy], to])} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <circle cx={to[0]} cy={to[1]} r={7} fill="#fff" stroke={INK} strokeWidth={2.6} />
      <circle cx={to[0]} cy={to[1]} r={2.6} fill={accent} />
      <g transform={`translate(${at[0]} ${at[1]}) scale(${s}) translate(${-at[0]} ${-at[1]})`}>
        <rect x={at[0] - w / 2} y={at[1] - h / 2} width={w} height={h} rx={h / 2} fill="#fffdf8" stroke={accent} strokeWidth={4} />
        <text x={at[0]} y={at[1] + size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={size} fill={INK}>{text}</text>
      </g>
    </g>
  );
};

/** One string drawn from its model points, with an optional lateral standing-wave displacement (mm). */
const stringPath = (name: string, amp: number) => {
  const s = byName[name];
  const pts: Pt[] = [iso(s.tail as P3)];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const p = lerp3(s.bridge as P3, s.nut as P3, u);
    p[1] += amp * Math.sin(Math.PI * u);
    pts.push(iso(p));
  }
  return d(pts);
};
const lens = (name: string, amp: number) => {
  const s = byName[name];
  const side = (sgn: number) => Array.from({ length: 49 }, (_, i) => { const u = i / 48; const p = lerp3(s.bridge as P3, s.nut as P3, u); p[1] += sgn * amp * Math.sin(Math.PI * u); return iso(p); });
  return d([...side(1), ...side(-1).reverse()], true);
};
const LiveString: React.FC<{ name: string; amp: number; glow?: number; env?: number }> = ({ name, amp, glow = 0, env }) => {
  const s = byName[name];
  const path = stringPath(name, amp);
  return (
    <g>
      {Math.abs(amp) > 0.05 || (env ?? 0) > 0.05 ? <path d={lens(name, env ?? Math.abs(amp))} fill={GOLD} opacity={0.38} /> : null}
      {glow > 0 ? <path d={path} stroke={GOLD} strokeWidth={9} opacity={0.75 * glow} fill="none" strokeLinecap="round" filter="url(#v-soft)" /> : null}
      <path d={path} className="v-string-under" style={{ strokeWidth: s.width + 1.6 }} />
      <path d={path} className="v-string-core" style={{ strokeWidth: s.width }} />
    </g>
  );
};

// ---------------------------------------------------------------- the composition
export const MeetYourViolin: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const A = data.anchors;

  // camera: push in on the bridge for the bow and the vibration, back out for the recap
  const zoomIn = ramp(t, 19.5, 21.0) * (1 - ramp(t, 41.0, 42.4));
  const Z = 1 + 0.62 * zoomIn;
  const focus = A.bridgeBase as Pt, target: Pt = [930, 520];
  const tx = (target[0] - Z * focus[0]) * zoomIn, ty = (target[1] - Z * focus[1]) * zoomIn;
  const appear = ramp(t, 0.15, 1.1);
  const camP = (p: Pt): Pt => [Z * p[0] + tx, Z * p[1] + ty];
  const stringAt = (n: string, x: number): Pt => { const st = byName[n]; const u = (x - (st.bridge as P3)[0]) / ((st.nut as P3)[0] - (st.bridge as P3)[0]); return iso(lerp3(st.bridge as P3, st.nut as P3, u)); };

  // part windows
  const on = (k: keyof typeof SEG) => win(t, SEG[k][0] + 0.2, SEG[k][1]);
  const recap = ramp(t, SEG.outro[0] + 0.6, SEG.outro[0] + 1.4);

  // strings: pluck wiggles in the strings section, the bowed A string later
  const pluck = (n: string) => {
    const L = LETTERS.find((l) => l.name === n)!;
    const dt = t - L.at;
    return dt < 0 || dt > 1.6 ? 0 : 2.2 * Math.exp(-dt * 2.6) * Math.sin(dt * 2 * Math.PI * 7.3);
  };
  const bowEnv = ramp(t, BOW.from, BOW.from + 0.9) * (1 - ramp(t, BOW.to - 0.2, BOW.to + 0.9));
  const aAmp = bowEnv * 6.5 * Math.sin(t * 2 * Math.PI * 7.3) + pluck("A");
  const liveA = Math.abs(aAmp) > 0.02 || bowEnv > 0;

  // bridge rocking: it pushes the top plate one foot at a time (Yamaha guide)
  const rockEnv = ramp(t, V.bridge - 0.3, V.bridge + 0.4) * (1 - ramp(t, BOW.to, BOW.to + 1.0));
  const th = rockEnv * 2.6 * RAD * Math.sin(t * 2 * Math.PI * 3.6);
  const [ey, ez] = [data.model.unitY as Pt, data.model.unitZ as Pt];
  const det = ey[0] * ez[1] - ez[0] * ey[1];
  const inv = [[ez[1] / det, -ez[0] / det], [-ey[1] / det, ey[0] / det]];
  const R = [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];
  const E = [[ey[0], ez[0]], [ey[1], ez[1]]];
  const mul = (a: number[][], b: number[][]) => [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]], [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]];
  const Mx = mul(mul(E, R), inv);
  const bb = A.bridgeBase as Pt;
  const bridgeTf = `matrix(${Mx[0][0]} ${Mx[1][0]} ${Mx[0][1]} ${Mx[1][1]} ${bb[0] - Mx[0][0] * bb[0] - Mx[0][1] * bb[1]} ${bb[1] - Mx[1][0] * bb[0] - Mx[1][1] * bb[1]})`;

  // pulse that runs from the bow along the A string to the bridge crown, then down to both feet
  const s = byName.A;
  const contactU = (data.model.bowX - data.model.bridgeX) / ((s.nut as P3)[0] - data.model.bridgeX);
  const p1 = ramp(t, V.bridge - 0.25, V.bridge + 0.45), p2 = ramp(t, V.bridge + 0.45, V.bridge + 1.0);
  const pulseOn = win(t, V.bridge - 0.3, V.bridge + 1.25, 0.15, 0.25);
  const crown = s.bridge as P3;
  const pulseA = p2 <= 0 ? iso(lerp3(s.bridge as P3, s.nut as P3, contactU * (1 - p1))) : iso(lerp3(crown, data.model.bridgeFeet[1] as P3, p2));
  const pulseB = iso(lerp3(crown, data.model.bridgeFeet[0] as P3, p2));

  // ripples across the top plate from the bridge feet
  const ripples: { r: number; o: number; foot: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const born = V.bridge + 1.0 + i * 0.42;
    const age = t - born;
    if (age < 0 || age > 1.9 || born > BOW.to + 0.6) continue;
    const u = age / 1.9;
    for (const foot of [0, 1]) ripples.push({ r: 8 + u * 230, o: (1 - u) ** 1.5 * 0.9, foot });
  }
  const bodyGlow = win(t, V.body - 0.1, BOW.to + 1.2, 0.4, 0.8) * (0.7 + 0.3 * Math.sin(t * 2 * Math.PI * 1.4));
  const sing = win(t, V.sings - 0.2, 42.2, 0.3, 0.9);

  // bow: lowers onto the strings, one slow down-bow, then lifts away
  const bowShift = BOW.start + BOW.travel * ramp(t, BOW.from, BOW.to);
  const lift = 30 * (1 - ramp(t, BOW.enter, BOW.down)) + 40 * ramp(t, BOW.lift, BOW.gone);
  const bowO = ramp(t, BOW.enter, BOW.enter + 0.6) * (1 - ramp(t, BOW.lift + 0.2, BOW.gone));
  const bowTf = `translate(${(ey[0] * bowShift + ez[0] * lift).toFixed(2)} ${(ey[1] * bowShift + ez[1] * lift).toFixed(2)})`;

  // fingertips on the tapes (A string) while "your fingers press the strings here"
  const tips = data.model.fingerTips.map((f, i) => {
    const u = (f.x - data.model.bridgeX) / ((s.nut as P3)[0] - data.model.bridgeX);
    const p = lerp3(s.bridge as P3, s.nut as P3, u);
    p[2] += 2.5;
    const a = VO.fingerboard.at + 1.7 + i * 0.32;
    return { at: iso(p), o: win(t, a, SEG.fingerboard[1], 0.25, 0.35), pop: interpolate(t, [a, a + 0.18, a + 0.36], [0.4, 1.25, 1], clamp) };
  });

  // labels
  const chips: { key: string; at: Pt; to: Pt; text: string; o: number }[] = [
    { key: "pegs", at: [1415, 815], to: A.pegs as Pt, text: "Tuning pegs", o: Math.max(on("pegs"), recap) },
    { key: "fingerboard", at: [1190, 330], to: A.fingerboard as Pt, text: "Fingerboard", o: Math.max(on("fingerboard"), recap) },
    { key: "bridge", at: [1180, 300], to: A.bridge as Pt, text: "Bridge", o: on("bridge") },
    { key: "fholes", at: [430, 760], to: A.fholes as Pt, text: "f-holes", o: on("fholes") },
    { key: "bridgeR", at: [735, 152], to: A.bridge as Pt, text: "Bridge", o: recap },
    { key: "fholesR", at: [455, 640], to: A.fholes as Pt, text: "f-holes", o: recap },
    { key: "strings", at: [990, 168], to: stringAt("D", 300), text: "4 strings", o: recap },
  ];
  const letterChips = (["G", "D", "A", "E"] as const).map((n, i) => {
    const L = LETTERS[i];
    const pos = ({ G: [1300, 410], D: [1190, 345], A: [1065, 715], E: [930, 700] } as Record<string, Pt>)[n];
    const x = ({ G: 430, D: 380, A: 330, E: 280 } as Record<string, number>)[n];
    return { n, at: pos, to: stringAt(n, x), o: win(t, L.at - 0.15, SEG.strings[1], 0.25, 0.4) };
  });
  const stringGlow = (n: string) => {
    const L = LETTERS.find((l) => l.name === n)!;
    return win(t, L.at - 0.15, SEG.strings[1], 0.2, 0.4) * (0.55 + 0.45 * Math.exp(-Math.max(0, t - L.at) * 1.5));
  };
  const pegPulse = (i: number) => {
    const a = VO.pegs.at + 0.4 + i * 0.35;
    return interpolate(t, [a, a + 0.25, a + 0.9], [0, 1, 0], clamp);
  };

  // caption: one short line per part
  const current = (Object.keys(VO) as (keyof typeof VO)[]).find((k) => t >= VO[k].at - 0.25 && t <= VO[k].at + VO_LEN[k] + 0.7);
  const capO = current ? win(t, VO[current].at - 0.25, VO[current].at + VO_LEN[current] + 0.7, 0.25, 0.3) : 0;
  const outroO = ramp(t, 42.0, 42.8);

  const steps = [
    { n: 1, text: "String wiggles", at: V.wiggle },
    { n: 2, text: "Bridge passes it on", at: V.bridge },
    { n: 3, text: "Wooden body sings", at: V.body },
  ];
  const stepsO = win(t, V.wiggle - 0.2, 41.4, 0.35, 0.6);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #fffaf0 0%, #f6ecdc 62%, #ecdcc4 100%)" }}>
      <div className="iso" data-theme="light" style={{ position: "absolute", inset: 0, background: "transparent", ["--anatomy-weight" as string]: "1.35px" }}>
        <style>{data.css}</style>
        <svg className="iso-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="v-ring" filterUnits="userSpaceOnUse" x={-400} y={-400} width={W + 800} height={H + 800}>
              <feMorphology in="SourceAlpha" operator="dilate" radius={3.2} result="d" />
              <feComposite in="d" in2="SourceAlpha" operator="out" result="ring" />
              <feFlood floodColor={GOLD} />
              <feComposite in2="ring" operator="in" />
            </filter>
            <filter id="v-halo" filterUnits="userSpaceOnUse" x={-400} y={-400} width={W + 800} height={H + 800}>
              <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="d" />
              <feGaussianBlur in="d" stdDeviation={7} result="b" />
              <feComposite in="b" in2="SourceAlpha" operator="out" result="ring" />
              <feFlood floodColor="#ffc94a" floodOpacity={0.85} />
              <feComposite in2="ring" operator="in" />
            </filter>
            <filter id="v-soft" filterUnits="userSpaceOnUse" x={-400} y={-400} width={W + 800} height={H + 800}>
              <feGaussianBlur stdDeviation={3} />
            </filter>
            <clipPath id="v-body">
              <polygon points={data.model.outline.map((p) => p.join(",")).join(" ")} />
            </clipPath>
          </defs>

          <g transform={`translate(${tx} ${ty}) scale(${Z})`} opacity={appear}>
            <g transform={`translate(0 ${(1 - appear) * 26})`}>
              <Layer id="stand" />
              <Layer id="endbutton" />
              <Layer id="body" />
              <Layer id="top" />
              {/* ripples live in the plane of the top plate, under everything that stands on it */}
              {ripples.length ? (
                <g transform={`matrix(${data.model.topMatrix.join(" ")})`}>
                  <g clipPath="url(#v-body)">
                    {ripples.map((r, i) => (
                      <circle key={i} cx={(data.model.bridgeFeet[r.foot] as P3)[0]} cy={(data.model.bridgeFeet[r.foot] as P3)[1]} r={r.r} fill="none" stroke={GOLD} strokeWidth={4.5} opacity={r.o} vectorEffect="non-scaling-stroke" />
                    ))}
                  </g>
                </g>
              ) : null}
              <Layer id="chinrest" />
              <Layer id="tailpiece" />
              <Layer id="tuners" />
              <Layer id="bridge" transform={bridgeTf} />
              <Layer id="neck" />
              <Layer id="fingerboard" />
              <Layer id="pegsFar" />
              <Layer id="strings" style={{ opacity: 1 }} />
              {liveA ? null : <Layer id="stringA" />}
              <Layer id="pegbox" />
              <Layer id="scroll" />
              <Layer id="pegsNear" />

              {/* highlights */}
              <Glow paths={data.hl.pegs} o={Math.max(on("pegs") * (0.75 + 0.25 * Math.sin(t * 5)), recap * 0.0)} />
              {on("pegs") > 0 ? data.hl.pegs.map((p, i) => <path key={i} d={p} fill={GOLD} opacity={0.35 * pegPulse([0, 1, 2, 3][i])} />) : null}
              <Glow paths={data.hl.fingerboard} o={on("fingerboard") * (0.8 + 0.2 * Math.sin(t * 5))} />
              <Glow paths={data.hl.bridge} o={Math.max(on("bridge"), win(t, V.bridge - 0.2, BOW.to + 0.8, 0.3, 0.6)) * (0.8 + 0.2 * Math.sin(t * 5))} />
              <Glow paths={data.hl.fholes} o={Math.max(on("fholes"), sing) * (0.8 + 0.2 * Math.sin(t * 5))} />
              <Glow paths={data.hl.body} o={bodyGlow} />
              {(["G", "D", "E"] as const).map((n) => {
                const amp = pluck(n);
                const g = stringGlow(n);
                return amp !== 0 || g > 0 ? <LiveString key={n} name={n} amp={amp} glow={g} /> : null;
              })}
              {liveA ? <LiveString name="A" amp={aAmp} env={bowEnv * 6.5} glow={Math.max(stringGlow("A"), win(t, V.wiggle - 0.2, V.bridge + 0.3, 0.3, 0.4))} /> : stringGlow("A") > 0 ? <LiveString name="A" amp={0} glow={stringGlow("A")} /> : null}

              {/* fingertips pressing the A string on the finger tapes */}
              {tips.map((f, i) => (f.o > 0 ? (
                <g key={i} opacity={f.o} transform={`translate(${f.at[0]} ${f.at[1]}) scale(${f.pop})`}>
                  <ellipse cx={0} cy={-2} rx={13} ry={10} fill="#f7c3a0" stroke="#a4593a" strokeWidth={2.4} />
                  <ellipse cx={-3} cy={-5} rx={4} ry={2.4} fill="#fde3cf" />
                </g>
              ) : null))}

              {/* the pulse from the bow, along the string, down the bridge */}
              {pulseOn > 0 ? (
                <g opacity={pulseOn}>
                  {[pulseA, ...(p2 > 0 ? [pulseB] : [])].map((p, i) => (
                    <g key={i}>
                      <circle cx={p[0]} cy={p[1]} r={13} fill={GOLD} opacity={0.35} />
                      <circle cx={p[0]} cy={p[1]} r={6.5} fill="#fff" stroke={GOLD} strokeWidth={3} />
                    </g>
                  ))}
                </g>
              ) : null}

              {/* the bow */}
              {bowO > 0 ? <g opacity={bowO} transform={bowTf} dangerouslySetInnerHTML={{ __html: data.bow.svg }} /> : null}

              {/* sound leaving the f-holes */}
              {sing > 0
                ? [A.fholes as Pt, A.fholesFar as Pt].flatMap((c, j) =>
                    [0, 1, 2].map((kk) => {
                      const ph = ((t - V.sings) * 0.75 + kk / 3 + j * 0.17 + 10) % 1;
                      const y = c[1] - 14 - ph * 120, r = 16 + ph * 46;
                      return <path key={`${j}${kk}`} d={`M${c[0] - r} ${y} Q${c[0]} ${y - r * 0.75} ${c[0] + r} ${y}`} stroke={GOLD} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={sing * (1 - ph) * 0.95} />;
                    }),
                  )
                : null}
              {sing > 0
                ? [0, 1, 2, 3].map((kk) => {
                    const c = (kk % 2 ? A.fholesFar : A.fholes) as Pt;
                    const ph = ((t - V.sings) * 0.5 + kk / 4) % 1;
                    const x = c[0] + Math.sin(ph * 6 + kk) * 18 + (kk - 1.5) * 14, y = c[1] - 40 - ph * 170;
                    return (
                      <g key={kk} opacity={sing * Math.min(1, ph * 5) * (1 - ph)} transform={`translate(${x} ${y}) rotate(${-12 + kk * 7})`}>
                        <ellipse cx={0} cy={0} rx={9} ry={6.5} fill={INK} transform="rotate(-20)" />
                        <path d="M8 -2 V-34 Q17 -28 20 -18" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
                      </g>
                    );
                  })
                : null}
            </g>
          </g>

          {/* labels (drawn in screen space, before the camera pushes in) */}
          <g>
            {chips.map((c) => <Chip key={c.key} at={c.at} to={camP(c.to)} text={c.text} o={c.o} />)}
            {letterChips.map((c) => <Chip key={c.n} at={c.at} to={camP(c.to)} text={c.n} o={c.o} size={40} />)}
          </g>
        </svg>

        {/* title */}
        <div style={{ position: "absolute", left: 70, top: interpolate(ramp(t, 3.6, 4.4), [0, 1], [52, 44]), fontFamily: FONT, color: INK, transformOrigin: "left top", transform: `scale(${interpolate(ramp(t, 3.6, 4.4), [0, 1], [1.15, 1])})`, opacity: ramp(t, 0.1, 0.8) }}>
          <div style={{ fontWeight: 600, fontSize: 64, lineHeight: 1 }}>Meet Your Violin</div>
          <div style={{ fontWeight: 500, fontSize: 28, color: "#8a5a3a", marginTop: 10 }}>A first lesson · 5 parts and a bow</div>
        </div>

        {/* progress: the five parts, then the bow */}
        <div style={{ position: "absolute", right: 64, top: 52, display: "flex", gap: 14, fontFamily: FONT, opacity: ramp(t, 4.0, 4.8) }}>
          {(["Pegs", "Fingerboard", "Strings", "Bridge", "f-holes", "Bow"] as const).map((label, i) => {
            const keys = ["pegs", "fingerboard", "strings", "bridge", "fholes", "bow"] as const;
            const [a, b] = SEG[keys[i]];
            const active = t >= a && t < b, done = t >= b;
            return (
              <div key={label} style={{ padding: "8px 18px", borderRadius: 999, fontSize: 24, fontWeight: 600, background: active ? GOLD : done ? "#fff3d6" : "rgba(255,255,255,.6)", color: active ? INK : done ? "#8a5a3a" : "#b49a82", border: `2px solid ${active ? "#e09400" : "rgba(160,110,70,.25)"}` }}>{label}</div>
            );
          })}
        </div>

        {/* the three steps of the vibration */}
        <div style={{ position: "absolute", right: 64, top: 150, display: "flex", flexDirection: "column", gap: 14, fontFamily: FONT, opacity: stepsO }}>
          {steps.map((st) => {
            const lit = t >= st.at;
            return (
              <div key={st.n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 22px 10px 12px", borderRadius: 999, background: lit ? "#fffdf8" : "rgba(255,255,255,.45)", border: `3px solid ${lit ? GOLD : "rgba(160,110,70,.2)"}`, opacity: lit ? 1 : 0.55, transform: `scale(${lit ? 1 : 0.96})` }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: lit ? GOLD : "#e8d8c4", color: INK, fontSize: 28, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>{st.n}</div>
                <div style={{ fontSize: 32, fontWeight: 600, color: INK }}>{st.text}</div>
              </div>
            );
          })}
        </div>

        {/* caption */}
        {current ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, display: "flex", justifyContent: "center", opacity: capO }}>
            <div style={{ background: "rgba(255,253,248,.95)", border: "3px solid #f0c46a", borderRadius: 28, padding: "16px 40px", fontFamily: FONT, fontWeight: 500, fontSize: 44, lineHeight: 1.25, color: INK, textAlign: "center", boxShadow: "0 8px 24px rgba(90,50,20,.12)" }}>
              {VO[current].text.map((line, i) => <div key={i}>{line}</div>)}
            </div>
          </div>
        ) : null}
        {outroO > 0 ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, display: "flex", justifyContent: "center", opacity: outroO }}>
            <div style={{ background: GOLD, borderRadius: 28, padding: "16px 44px", fontFamily: FONT, fontWeight: 600, fontSize: 50, color: INK }}>You met your violin!</div>
          </div>
        ) : null}
      </div>

      {/* audio */}
      {(Object.keys(VO) as (keyof typeof VO)[]).map((k) => (
        <Sequence key={k} from={Math.round(VO[k].at * fps)} layout="none" name={`VO · ${k}`}>
          <Audio src={staticFile(`violin/vo_${VO[k].file}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={Math.round(BOW.from * fps)} layout="none" name="Bow · open A (440 Hz), one slow down-bow">
        <Audio src={staticFile("violin/bow_note.wav")} volume={(f) => { const tt = BOW.from + f / fps; return 0.9 * (1 - 0.45 * win(tt, VO.vibe.at - 0.3, VO.vibe.at + VO_LEN.vibe + 0.3, 0.3, 0.4)); }} />
      </Sequence>
    </AbsoluteFill>
  );
};
