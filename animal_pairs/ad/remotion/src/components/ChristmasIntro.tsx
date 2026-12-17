import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { art, asset, config, Scene } from "../lib/config";
import { AnimatedCaption } from "./AnimatedCaption";
import { ThemeBackground, useAdLayout } from "./ResponsiveAdLayout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Opening: the approved theme background (in-game Christmas menu art), the official wordmark easing in, and
 * the approved character artwork (unaltered, only positioned and gently bobbing), then the headline.
 */
export const ChristmasIntro: React.FC<{ scene: Scene; fadeOut?: number }> = ({ scene, fadeOut = 0.5 }) => {
  const frame = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const t = frame / fps;
  const { layout, theme } = useAdLayout();
  if (t < scene.from || t > scene.to) return null;
  const L = layout.intro;
  const out = interpolate(t, [scene.to - fadeOut, scene.to], [1, 0], clamp);
  const wm = spring({ frame: frame - Math.round((scene.from + 0.15) * fps), fps, config: { damping: 200, stiffness: 80 } });
  const chars = config.brand.introCharacters;
  const n = chars.length;
  const size = L.charSize;
  const spacing = Math.min((W - 2 * layout.safe.side) / n, size * 0.82);
  const x0 = W / 2 - (spacing * (n - 1)) / 2;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <ThemeBackground veil={0.04} />
      <Img src={asset(theme.wordmark)} style={{ position: "absolute", width: L.wordmarkW, left: W / 2 - L.wordmarkW / 2, top: L.wordmarkY, opacity: wm, transform: `translateY(${(1 - wm) * 30}px) scale(${0.9 + 0.1 * wm})`, filter: "drop-shadow(0 10px 24px rgba(74,44,39,.16))" }} />
      {chars.map((a, i) => {
        const centre = i - (n - 1) / 2;
        const s = spring({ frame: frame - Math.round((scene.from + 0.55 + Math.abs(centre) * 0.16) * fps), fps, config: { damping: 15, stiffness: 110, mass: 0.8 } });
        const bob = Math.sin(t * 1.6 + i) * 6;
        const lift = Math.abs(centre) * size * 0.08; // gentle arc, centre friend slightly forward
        const sc = (centre === 0 ? 1.12 : 1 - Math.abs(centre) * 0.06) * s;
        return (
          <Img key={a} src={art(theme.characterArt, a)} style={{ position: "absolute", width: size, height: size, objectFit: "contain", left: x0 + i * spacing - size / 2, top: L.charY - size / 2 - lift + bob + (1 - s) * 40, transform: `scale(${sc})`, zIndex: 10 - Math.abs(centre), filter: "drop-shadow(0 12px 18px rgba(74,44,39,.18))" }} />
        );
      })}
      {scene.headline ? (
        <AnimatedCaption text={scene.headline} at={scene.headlineAt ?? scene.from + 1} until={scene.to} x={layout.safe.side} y={L.headlineY} w={W - 2 * layout.safe.side} size={L.headlineSize} color={theme.palette.ink} />
      ) : null}
    </AbsoluteFill>
  );
};
