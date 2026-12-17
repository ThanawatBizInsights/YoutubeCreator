import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/** Seeded, slow, deterministic particles. "snow" for Christmas, "sparkle" for the evergreen theme. */
const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

export const ChristmasParticles: React.FC<{ kind: "snow" | "sparkle" | "none"; density?: number; opacity?: number }> = ({ kind, density = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const flakes = useMemo(() => {
    const r = rand(7);
    const n = Math.round(((W * H) / 26000) * density);
    return Array.from({ length: n }, () => ({
      x: r() * W, y: r() * H, size: 2.5 + r() * 6.5, speed: 18 + r() * 34, sway: 6 + r() * 18, phase: r() * Math.PI * 2, alpha: 0.35 + r() * 0.5,
    }));
  }, [W, H, density]);
  if (kind === "none") return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {flakes.map((f, i) => {
          if (kind === "snow") {
            const y = (f.y + f.speed * t) % (H + 20) - 10;
            const x = f.x + Math.sin(t * 0.6 + f.phase) * f.sway;
            return <circle key={i} cx={x} cy={y} r={f.size / 2} fill="#ffffff" opacity={f.alpha} />;
          }
          // sparkle: gentle twinkle in place, slowly drifting up
          const tw = 0.5 + 0.5 * Math.sin(t * 1.4 + f.phase);
          const y = (f.y - f.speed * 0.3 * t + H * 10) % H;
          const s = f.size * 0.9;
          return (
            <path key={i} transform={`translate(${f.x} ${y}) scale(${0.6 + 0.4 * tw})`} d={`M0 ${-s}Q0 0 ${s} 0Q0 0 0 ${s}Q0 0 ${-s} 0Q0 0 0 ${-s}Z`} fill="#fff3d6" opacity={f.alpha * tw} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
