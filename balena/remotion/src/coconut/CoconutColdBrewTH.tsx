import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CUT_AT, ending as E, FPS, media, TOTAL_FRAMES, voiceOver } from "./config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const f = (s: number) => Math.round(s * FPS);

/** Full-frame layer with a top-left-anchored translate + scale. */
const Framed: React.FC<{ x: number; y: number; s: number; opacity?: number; children: React.ReactNode }> = ({ x, y, s, opacity = 1, children }) => (
  <AbsoluteFill style={{ opacity, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${s})` }}>{children}</AbsoluteFill>
);

const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;

/** No titles, captions, logos or recipe text: original footage, supplied thumbnail and Thai narration only. */
export const CoconutColdBrewTH: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const push = interpolate(t, [E.pushFrom, E.pushTo], [0, 1], { ...clamp, easing: ease });
  const thumbIn = interpolate(t, [E.dissolveFrom, E.dissolveTo], [0, 1], { ...clamp, easing: ease });
  const settle = interpolate(t, [E.settleFrom, E.settleTo], [0, 1], { ...clamp, easing: ease });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* 0–8 s: ice drop, then coconut water pour (clip A, real time) */}
      <Sequence name="A · ice + coconut water" durationInFrames={f(CUT_AT)}>
        <Video src={staticFile(media.clipA)} muted style={fill} />
      </Sequence>

      {/* 8–16 s: match cut to the cold brew pour, stir and settled drink (clip B, real time) */}
      <Sequence name="B · cold brew + stir" from={f(CUT_AT)} durationInFrames={TOTAL_FRAMES - f(CUT_AT)}>
        <Framed x={E.bx * push} y={E.by * push} s={1 + (E.s - 1) * push}>
          <Video src={staticFile(media.clipB)} muted style={fill} />
        </Framed>
      </Sequence>

      {/* 14.5–16 s: dissolve into the supplied ending thumbnail at the matched framing, then settle to its full frame */}
      <Sequence name="Ending thumbnail" from={f(E.dissolveFrom)}>
        <Framed x={0} y={0} s={E.s + (1 - E.s) * settle} opacity={thumbIn}>
          <Img src={staticFile(media.endThumb)} style={fill} />
        </Framed>
      </Sequence>

      {/* Thai voice-over only: no music, no SFX, clip audio muted */}
      {voiceOver.map((v) => (
        <Sequence key={v.id} name={`VO · ${v.text}`} from={f(v.at)} layout="none">
          <Audio src={staticFile(v.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
