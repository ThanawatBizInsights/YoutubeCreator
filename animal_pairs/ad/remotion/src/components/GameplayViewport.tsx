import React from "react";
import { Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { asset, config, Keyframe, viewportHeight } from "../lib/config";
import { GameplayHighlight } from "./GameplayHighlight";

const ease = Easing.inOut(Easing.cubic);

function cameraAt(t: number, keys: Keyframe[]) {
  if (keys.length === 1 || t <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const u = ease((t - a.t) / (b.t - a.t));
      return { t, scale: a.scale + (b.scale - a.scale) * u, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
    }
  }
  return keys[keys.length - 1];
}

/**
 * The real recording in a clean floating viewport (rounded, soft shadow, thin paper bezel). The whole game
 * frame is visible at scale 1; the restrained camera never zooms past 1.16 and is clamped so no edge shows.
 * Child scenes run on the composition timeline; `srcFrom` maps scene time to recording time.
 */
export const GameplayViewport: React.FC<{
  from: number; to: number; srcFrom: number; camera: Keyframe[]; highlights?: boolean; enter?: boolean; fadeIn?: number; fadeOut?: number;
  rect: { x: number; y: number; w: number }; accent: string; match: string;
}> = ({ from, to, srcFrom, camera, highlights, enter, fadeIn = 0, fadeOut = 0, rect, accent, match }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < from - 1.6 || t > to + 0.01) return null; // mounted early (invisible) so the video is decoded in time
  const before = t < from;
  const local = Math.max(0, t - from);
  const srcT = srcFrom + local;
  const W = config.source.width, H = config.source.height;
  const h = viewportHeight(rect.w);
  const k = rect.w / W;
  const cam = cameraAt(local, camera);
  const s = Math.max(1, cam.scale);
  const cx = Math.min(W - W / 2 / s, Math.max(W / 2 / s, cam.x));
  const cy = Math.min(H - H / 2 / s, Math.max(H / 2 / s, cam.y));
  const enterS = enter ? spring({ frame: frame - Math.round(from * fps), fps, config: { damping: 200, stiffness: 90 } }) : 1;
  const opacity = Math.min(
    fadeIn > 0 ? interpolate(local, [0, fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1,
    fadeOut > 0 ? interpolate(t, [to - fadeOut, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1,
  ) * (enter ? enterS : 1) * (before ? 0 : 1);
  const bezel = Math.round(rect.w * 0.012);
  return (
    <div style={{ position: "absolute", left: rect.x - bezel, top: rect.y - bezel, width: rect.w + bezel * 2, height: h + bezel * 2, opacity, transform: `translateY(${(1 - enterS) * 40}px) scale(${0.96 + 0.04 * enterS})`, transformOrigin: "50% 60%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: rect.w * 0.04, background: "rgba(255,252,247,0.96)", boxShadow: "0 28px 70px rgba(74,44,39,.22), 0 6px 18px rgba(74,44,39,.12)" }} />
      <div style={{ position: "absolute", left: bezel, top: bezel, width: rect.w, height: h, borderRadius: rect.w * 0.03, overflow: "hidden", background: "#e9eef7" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `scale(${k}) translate(${W / 2}px, ${H / 2}px) scale(${s}) translate(${-cx}px, ${-cy}px)` }}>
          <Sequence from={Math.round(from * fps)} layout="none">
            <Video src={asset(config.source.video)} trimBefore={Math.round(srcFrom * fps)} muted style={{ position: "absolute", width: W, height: H }} />
          </Sequence>
          {highlights ? <GameplayHighlight srcT={srcT} accent={accent} match={match} /> : null}
        </div>
      </div>
    </div>
  );
};
