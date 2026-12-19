import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import T from "./timeline.json";

// Kanit (OFL), the Balena reel caption font.
const FONT = "Kanit Balena";
loadFont({ family: FONT, url: staticFile("fonts/KanitBalena-SemiBold.ttf"), weight: "600" });

const FPS = T.fps;
export const AD_FRAMES = Math.round(T.durationSec * FPS);
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;

type Seg = (typeof T.voSegments)[number];
const seg = (id: string) => T.voSegments.find((s) => s.id === id) as Seg;
/** file time → output time for a VO segment */
const toT = (s: Seg, fileTime: number) => s.t + (fileTime - s.onset);

/** Speech windows on the output timeline (used for ducking). */
export const speechWindows: [number, number][] = T.subtitles.map((c) => {
  const s = seg(c.seg);
  return [toT(s, c.file[0]), toT(s, c.file[1])];
});

/** Phrase-level subtitle cues on the output timeline. Exported so the SRT uses exactly the same timing. */
export const subtitleCues = T.subtitles.map((c, i) => {
  const st = T.subtitleTiming;
  const [a, b] = speechWindows[i];
  const next = speechWindows[i + 1];
  const start = a - st.lead;
  const end = next ? Math.min(b + st.tail, next[0] - st.lead - st.gap) : Math.min(b + st.lastTail, T.durationSec);
  return { text: c.text, start, end };
});

const duck = (t: number, depth: number) => {
  const r = T.mix.duckRamp;
  let g = 1;
  for (const [a, b] of speechWindows) g = Math.min(g, interpolate(t, [a - r, a, b, b + r], [1, depth, depth, 1], clamp));
  return g;
};

/** Warm-white Kanit on a translucent navy backing, one phrase per cue, in the band between the glass base and the
 *  bottom Reels UI (top 1528 px, bottom ≤ ~1640 px; the glass ends at ~1500 px in both clips). */
const Subtitle: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 4, dur - 3, dur], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1528,
          opacity,
          maxWidth: 1080 - 2 * 90,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 58,
          lineHeight: 1.55, // room for Thai upper vowels/tone marks and lower vowels
          color: "#FFF7E8",
          background: "rgba(16, 38, 74, 0.58)",
          padding: "2px 30px 6px",
          borderRadius: 16,
          textAlign: "center",
          textShadow: "0 0 2px rgba(16, 38, 74, 0.9)",
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const CoconutColdBrewAd: React.FC<{ subtitles: boolean }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const S = T.shots;
  const M = T.mix;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* 1 · finished-drink preview: supplied thumbnail, full screen, very slow push */}
      <Sequence name="Preview · thumbnail" durationInFrames={f(S.preview.t[1])}>
        <AbsoluteFill style={{ scale: interpolate(t, S.preview.t, S.preview.push, clamp) }}>
          <Img src={staticFile(T.media.thumb)} style={fill} />
        </AbsoluteFill>
      </Sequence>

      {/* 2-3 · ice, then coconut water (clip A, real time) */}
      <Sequence name="A · ice + coconut water" from={f(S.clipA.t[0])} durationInFrames={f(S.clipA.t[1]) - f(S.clipA.t[0])}>
        <Video src={staticFile(T.media.clipA)} trimBefore={f(S.clipA.srcFrom)} muted style={fill} />
      </Sequence>

      {/* 4-5 · match cut to the cold brew pour, swirl and gentle stir (clip B, real time) */}
      <Sequence name="B · cold brew + stir" from={f(S.clipB.t[0])} durationInFrames={f(S.clipB.t[1]) - f(S.clipB.t[0])}>
        <Video src={staticFile(T.media.clipB)} trimBefore={f(S.clipB.srcFrom)} muted style={fill} />
      </Sequence>

      {/* 6 · finished drink and product: supplied thumbnail, full screen, short dissolve, held to the end */}
      <Sequence name="End · thumbnail" from={f(S.endThumb.t[0])}>
        <AbsoluteFill style={{ opacity: interpolate(t, S.endThumb.dissolve, [0, 1], clamp) }}>
          <Img src={staticFile(T.media.thumb)} style={fill} />
        </AbsoluteFill>
      </Sequence>

      {subtitles &&
        subtitleCues.map((c, i) => (
          <Sequence key={i} name={`Sub · ${c.text}`} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)}>
            <Subtitle text={c.text} dur={f(c.end) - f(c.start)} />
          </Sequence>
        ))}

      {/* ---- audio ---- */}
      {/* Thanawat VO: one take, split only at its own pauses, each phrase placed on its action */}
      {T.voSegments.map((s) => (
        <Sequence key={s.id} name={`VO · ${s.id}`} from={f(toT(s, s.file[0]))} durationInFrames={f(s.file[1] - s.file[0])} layout="none">
          <Audio src={staticFile(T.media.vo)} trimBefore={f(s.file[0])} trimAfter={f(s.file[1])} volume={M.voGain} />
        </Sequence>
      ))}

      {/* Original clip sound (ice, pours, swirl, spoon), 90 Hz high-passed, slightly lowered under speech */}
      <Sequence name="FX · clip A" from={f(S.clipA.t[0])} durationInFrames={f(S.clipA.t[1]) - f(S.clipA.t[0])} layout="none">
        <Audio
          src={staticFile(T.media.fxA)}
          trimBefore={f(S.clipA.srcFrom)}
          volume={(fr) => M.fxGain * duck(S.clipA.t[0] + fr / FPS, M.fxUnderVo)}
        />
      </Sequence>
      <Sequence name="FX · clip B" from={f(S.clipB.t[0])} durationInFrames={f(S.clipB.t[1]) - f(S.clipB.t[0])} layout="none">
        <Audio
          src={staticFile(T.media.fxB)}
          trimBefore={f(S.clipB.srcFrom)}
          volume={(fr) => {
            const tt = S.clipB.t[0] + fr / FPS;
            return M.fxGain * duck(tt, M.fxUnderVo) * interpolate(tt, M.fxFadeOutB, [1, 0], clamp);
          }}
        />
      </Sequence>

      {/* Approved Balena series music master; started so its own resolving ending closes the video */}
      <Audio
        name="Music · Balena series master"
        src={staticFile(T.media.music)}
        trimBefore={f(M.musicStartAt)}
        volume={(fr) => {
          const tt = fr / FPS;
          return M.musicGain * interpolate(tt, [0, M.musicFadeIn], [0, 1], clamp) * (duck(tt, M.musicUnderVo / M.musicGain));
        }}
      />
    </AbsoluteFill>
  );
};
