import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, DISPLAY, Theme, VoiceLine, resolveFile } from "../lib/config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Headline text that rises in with a restrained spring and fades out at `until`. */
export const AnimatedCaption: React.FC<{
  text: string; at: number; until: number; x: number; y: number; w: number; size: number; align?: "center" | "left";
  color: string; dim?: boolean; style?: React.CSSProperties;
}> = ({ text, at, until, x, y, w, size, align = "center", color, dim, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < at - 0.05 || t > until + 0.05) return null;
  const s = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 200, stiffness: 120, mass: 0.9 } });
  const out = interpolate(t, [until - 0.35, until], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: DISPLAY, fontWeight: 700, fontSize: size,
        lineHeight: 1.08, color, letterSpacing: -0.3, whiteSpace: "pre-line", opacity: s * out * (dim ? 0.45 : 1), transform: `translateY(${(1 - s) * 22}px)`,
        textShadow: "0 2px 0 rgba(255,255,255,.65), 0 0 24px rgba(255,255,255,.75)", ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Sequential words ("Flip." "Remember." "Match.") revealed one after another; earlier ones stay, softly dimmed. */
export const SequentialCaption: React.FC<{
  items: { text: string; at: number }[]; until: number; x: number; y: number; w: number; size: number; color: string; accent: string; vertical?: boolean;
}> = ({ items, until, x, y, w, size, color, accent, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < items[0].at - 0.05 || t > until + 0.05) return null;
  const out = interpolate(t, [until - 0.35, until], [1, 0], clamp);
  const current = [...items].reverse().find((i) => t >= i.at);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: vertical ? "column" : "row", justifyContent: vertical ? "flex-start" : "center", gap: vertical ? size * 0.12 : size * 0.42, opacity: out }}>
      {items.map((i) => {
        const s = spring({ frame: frame - Math.round(i.at * fps), fps, config: { damping: 200, stiffness: 140 } });
        const isCurrent = current === i;
        return (
          <span key={i.text} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.08, color: isCurrent ? color : accent, opacity: t < i.at ? 0 : s * (isCurrent ? 1 : 0.55), transform: `translateY(${(1 - s) * 20}px)`, textShadow: "0 2px 0 rgba(255,255,255,.65), 0 0 24px rgba(255,255,255,.75)" }}>
            {i.text}
          </span>
        );
      })}
    </div>
  );
};

/** Accessibility captions of the narration: high-contrast pill, synced to each voice line (+0.35 s hold). */
export const NarrationCaptions: React.FC<{
  lines: VoiceLine[]; theme: Theme; x: number; y: number; w: number; size: number; align?: "center" | "left"; yFor?: (t: number) => number;
}> = ({ lines, theme, x, y, w, size, align = "center", yFor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = lines.filter((l) => resolveFile(l.file, theme));
  // each caption holds 0.35 s after its line, but never past the start of the next line (same rule as the SRT)
  const endOf = (i: number) => Math.min(active[i].at + active[i].duration + 0.35, i + 1 < active.length ? active[i + 1].at - 0.04 : Infinity);
  const idx = active.findIndex((l, i) => t >= l.at - 0.1 && t <= endOf(i));
  if (idx < 0) return null;
  const line = active[idx];
  const end = endOf(idx);
  const a = interpolate(t, [line.at - 0.1, line.at + 0.1, end - 0.2, end], [0, 1, 1, 0], clamp);
  const text = line.displayText ?? line.text;
  return (
    <div style={{ position: "absolute", left: x, top: yFor ? yFor(t) : y, width: w, display: "flex", justifyContent: align === "left" ? "flex-start" : "center", opacity: a }}>
      <div style={{ background: "rgba(255,250,243,0.94)", color: theme.palette.ink, fontFamily: BODY, fontWeight: 800, fontSize: size, lineHeight: 1.25, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size * 0.6, textAlign: align, boxShadow: "0 6px 24px rgba(74,44,39,.14)", maxWidth: w }}>
        {text}
      </div>
    </div>
  );
};
