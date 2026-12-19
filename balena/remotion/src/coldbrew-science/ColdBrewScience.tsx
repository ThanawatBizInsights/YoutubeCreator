import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import T from "./timeline.json";

// Kanit (OFL), the Balena caption font.
const FONT = "Kanit Balena";
loadFont({ family: FONT, url: staticFile("fonts/KanitBalena-SemiBold.ttf"), weight: "600" });

const FPS = T.fps;
export const SCIENCE_FRAMES = Math.round(T.durationSec * FPS);
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;
const NAVY = "rgb(16, 38, 74)";
const CREAM = "#FFF7E8";

type Seg = (typeof T.voSegments)[number];
const seg = (id: string) => T.voSegments.find((s) => s.id === id) as Seg;
/** file time → output time for a VO segment */
const toT = (s: Seg, fileTime: number) => s.t + (fileTime - s.onset);

/** Speech windows on the output timeline, one per phrase (all phrases, burned or not; used for ducking + SRT). */
const allWindows: [number, number][] = T.subtitles.map((c) => {
  const s = seg(c.seg);
  return [toT(s, c.file[0]), toT(s, c.file[1])];
});

/** Phrase cues. `burn` = false for lines already printed on a thumbnail (kept for the full-narration SRT). */
export const subtitleCues = T.subtitles.map((c, i) => {
  const st = T.subtitleTiming;
  const [a, b] = allWindows[i];
  const next = allWindows[i + 1];
  const start = a - st.lead;
  const end = next ? Math.min(b + st.tail, next[0] - st.lead - st.gap) : Math.min(b + st.lastTail, T.durationSec);
  return { text: c.text, start, end, burn: c.burn !== false };
});

const duck = (t: number, depth: number) => {
  const r = T.mix.duckRamp;
  let g = 1;
  for (const [a, b] of allWindows) g = Math.min(g, interpolate(t, [a - r, a, b, b + r], [1, depth, depth, 1], clamp));
  return g;
};

/** Cream Kanit with a navy outline (no box, so less of the fragment is hidden). Bottom edge at ~1565 px:
 *  below the pores and particle action, above the Reels caption/controls; 120 px side margins keep it
 *  clear of the right-hand buttons. Two-line cues grow upward. */
const Subtitle: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 4, dur - 3, dur], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          bottom: 1920 - 1565,
          opacity,
          maxWidth: 1080 - 2 * 120,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 56,
          lineHeight: 1.6, // room for Thai upper vowels/tone marks and lower vowels
          color: CREAM,
          WebkitTextStroke: `11px ${NAVY}`,
          paintOrder: "stroke fill",
          textShadow: "0 3px 14px rgba(16, 38, 74, 0.55)",
          textAlign: "center",
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** One concept label at a time, top-left over open water, visually distinct from subtitles. */
const Label: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6, dur - 6, dur], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [0, 8], [10, 0], clamp);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 250,
          opacity,
          transform: `translateY(${y}px)`,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.6,
          color: NAVY,
          background: "rgba(255, 247, 232, 0.9)",
          padding: "0px 26px 2px",
          borderRadius: 999,
          boxShadow: "0 4px 18px rgba(16, 38, 74, 0.25)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

type Shot = (typeof T.shots)[number] & { zoom?: number[]; origin?: string; fadeIn?: number[] };

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const t = shot.t[0] + frame / FPS;
  const k = T.masterSlowdown;
  const rate = (k * (shot.src[1] - shot.src[0])) / (shot.t[1] - shot.t[0]);
  const zoom = shot.zoom ? interpolate(t, shot.t, shot.zoom, clamp) : 1;
  const opacity = shot.fadeIn ? interpolate(t, shot.fadeIn, [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${zoom})`, transformOrigin: shot.origin ?? "50% 50%" }}>
      <Video
        src={staticFile(T.media[shot.clip as "p1" | "p2"])}
        trimBefore={Math.round(k * shot.src[0] * FPS)}
        playbackRate={rate}
        muted
        style={fill}
      />
    </AbsoluteFill>
  );
};

export const ColdBrewScience: React.FC<{ subtitles: boolean }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const M = T.mix;
  const TH = T.thumbs;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Opening thumbnail: full screen, no zoom, through the whole question */}
      <Sequence name="Open · thumbnail" durationInFrames={f(TH.open.t[1])}>
        <Img src={staticFile(T.media.thumbOpen)} style={fill} />
      </Sequence>

      {/* Science footage: continuous forward time; speed changes and crops only, never reversed or replayed */}
      {(T.shots as Shot[]).map((s) => (
        <Sequence key={s.name} name={s.name} from={f(s.t[0])} durationInFrames={f(s.t[1]) - f(s.t[0])}>
          <ShotView shot={s} />
        </Sequence>
      ))}

      {/* Ending thumbnail: full screen, short fade, held to the end */}
      <Sequence name="End · thumbnail" from={f(TH.end.t[0])}>
        <AbsoluteFill style={{ opacity: interpolate(t, TH.end.fadeIn, [0, 1], clamp) }}>
          <Img src={staticFile(T.media.thumbEnd)} style={fill} />
        </AbsoluteFill>
      </Sequence>

      {T.labels.map((l) => (
        <Sequence key={l.text} name={`Label · ${l.text}`} from={f(l.t[0])} durationInFrames={f(l.t[1]) - f(l.t[0])}>
          <Label text={l.text} dur={f(l.t[1]) - f(l.t[0])} />
        </Sequence>
      ))}

      {subtitles &&
        subtitleCues
          .filter((c) => c.burn)
          .map((c) => (
            <Sequence key={c.text} name={`Sub · ${c.text}`} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)}>
              <Subtitle text={c.text} dur={f(c.end) - f(c.start)} />
            </Sequence>
          ))}

      {/* ---- audio (source clips muted: their generated ambience/music is dropped) ---- */}
      {T.voSegments.map((s) => (
        <Sequence key={s.id} name={`VO · ${s.id}`} from={f(toT(s, s.file[0]))} durationInFrames={f(s.file[1] - s.file[0])} layout="none">
          <Audio
            src={staticFile(T.media.vo[s.take as keyof typeof T.media.vo])}
            trimBefore={f(s.file[0])}
            trimAfter={f(s.file[1])}
            volume={M.voGain}
          />
        </Sequence>
      ))}

      {/* Approved Balena series music master; started so its own resolving chord lands on the ending thumbnail */}
      <Audio
        name="Music · Balena series master"
        src={staticFile(T.media.music)}
        trimBefore={f(M.musicStartAt)}
        volume={(fr) => {
          const tt = fr / FPS;
          return (
            M.musicGain *
            interpolate(tt, [0, M.musicFadeIn], [0, 1], clamp) *
            interpolate(tt, M.musicFadeOut, [1, 0], clamp) *
            duck(tt, M.musicUnderVo / M.musicGain)
          );
        }}
      />
    </AbsoluteFill>
  );
};
