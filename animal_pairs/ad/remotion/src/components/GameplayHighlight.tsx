import React from "react";
import { interpolate } from "remotion";
import { events } from "../lib/config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const key = (r: number, c: number) => `${r}-${c}`;

/** For each flip, the moment it resolved (miss: turned back; match: green tick). */
const flipSpans = events.flips.map((f) => {
  const res = [...events.misses.map((m) => ({ ...m, kind: "miss" as const })), ...events.matches.map((m) => ({ ...m, kind: "match" as const }))]
    .filter((e) => e.t >= f.t - 0.05 && e.cards.some((c) => c.row === f.row && c.col === f.col))
    .sort((a, b) => a.t - b.t)[0];
  return { ...f, until: res ? res.t : f.t + 2, kind: res?.kind ?? "open" };
});

/**
 * Subtle attention guides drawn in the recording's own pixel space (inside the camera transform):
 * a soft lilac ring while a card is face up, a mint glow when a real match lands. Rings sit around the
 * card frame, never over the animal, and appear only at the measured event times.
 */
export const GameplayHighlight: React.FC<{ srcT: number; accent: string; match: string }> = ({ srcT, accent, match }) => {
  const { cardCentersX: XS, cardCentersY: YS, cardSize: [cw, ch] } = events.board;
  const rings: React.ReactNode[] = [];
  for (const f of flipSpans) {
    if (srcT < f.t - 0.25 || srcT > f.until + 0.3) continue;
    const a = interpolate(srcT, [f.t - 0.25, f.t, f.until, f.until + 0.3], [0, 1, 1, 0], clamp);
    const x = XS[f.col], y = YS[f.row];
    rings.push(<rect key={`f${f.t}-${key(f.row, f.col)}`} x={x - cw / 2 - 9} y={y - ch / 2 - 9} width={cw + 18} height={ch + 18} rx={20} fill="none" stroke={accent} strokeWidth={5} opacity={0.85 * a} filter="url(#hl-soft)" />);
  }
  for (const m of events.matches) {
    if (srcT < m.t - 0.1 || srcT > m.t + 1.8) continue;
    const p = (srcT - m.t) / 1.8;
    const a = interpolate(srcT, [m.t - 0.1, m.t + 0.15, m.t + 1.3, m.t + 1.8], [0, 1, 1, 0], clamp);
    for (const c of m.cards) {
      const x = XS[c.col], y = YS[c.row];
      const grow = 10 + 8 * Math.sin(Math.min(1, p) * Math.PI);
      rings.push(<rect key={`m${m.t}-${key(c.row, c.col)}`} x={x - cw / 2 - grow} y={y - ch / 2 - grow} width={cw + grow * 2} height={ch + grow * 2} rx={22} fill="none" stroke={match} strokeWidth={7} opacity={0.7 * a} filter="url(#hl-glow)" />);
      // tiny sparkles at two outer corners (outside the card, never over the animal)
      for (const [dx, dy, s] of [[cw / 2 + 14, -ch / 2 - 10, 11], [-cw / 2 - 14, ch / 2 + 8, 8]] as const) {
        const tw = Math.max(0, Math.sin(Math.min(1, p) * Math.PI));
        rings.push(<path key={`s${m.t}-${key(c.row, c.col)}-${dx}`} transform={`translate(${x + dx} ${y + dy}) scale(${(s / 10) * tw})`} d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="#fff6d8" opacity={a} />);
      }
    }
  }
  return (
    <svg width={1280} height={864} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="hl-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2" /></filter>
        <filter id="hl-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {rings}
    </svg>
  );
};

/** Real game progress at a source time, for the demo's counters. */
export const progressAt = (srcT: number) => ({
  pairs: events.matches.filter((m) => m.t <= srcT).length,
  tries: events.matches.filter((m) => m.t <= srcT).length + events.misses.filter((m) => m.t <= srcT).length,
});
