import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { art, asset, config, DISPLAY, Scene } from "../lib/config";
import { ThemeBackground, useAdLayout } from "./ResponsiveAdLayout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * End card: app icon (approved, theme variant), "Animal Pairs: Match & Play", approved character art,
 * the slogan, Apple's official "Download on the App Store" badge (unaltered, black), and the
 * Little Snowy Owl Studio lockup as it appears on littlesnowyowl.com (Snowy mark + LITTLE / SNOWY OWL).
 */
export const BrandEndCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const t = frame / fps;
  const { layout, theme } = useAdLayout();
  if (t < scene.from) return null;
  const E = layout.end;
  const p = theme.palette;
  const enter = interpolate(t, [scene.from, scene.from + 0.6], [0, 1], clamp);
  const sp = (at: number, stiff = 100) => spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 200, stiffness: stiff } });
  const icon = sp(scene.from + 0.2);
  const title = sp(scene.from + 0.45);
  const slogan = sp(scene.sloganAt ?? scene.from + 1.2);
  const cta = sp(scene.ctaAt ?? scene.from + 2);
  const chars = config.brand.endCardCharacters;
  const n = chars.length;
  const spacing = Math.min((W - 2 * layout.safe.side) / n, E.charSize * 0.95);
  const x0 = W / 2 - (spacing * (n - 1)) / 2;
  const badgeH = E.badgeW * (40 / 119.66407);
  const markSize = Math.round(E.titleSize * 1.9);
  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <ThemeBackground veil={0.12} />
      <Img src={asset(theme.appIcon)} style={{ position: "absolute", width: E.iconSize, height: E.iconSize, left: W / 2 - E.iconSize / 2, top: E.iconY, borderRadius: E.iconSize * 0.225, boxShadow: "0 18px 40px rgba(74,44,39,.22)", opacity: icon, transform: `translateY(${(1 - icon) * 24}px) scale(${0.92 + 0.08 * icon})` }} />
      <div style={{ position: "absolute", top: E.titleY, width: W, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: E.titleSize, color: p.ink, opacity: title, transform: `translateY(${(1 - title) * 18}px)`, textShadow: "0 2px 0 rgba(255,255,255,.7)" }}>
        {config.app.name}
      </div>
      {chars.map((a, i) => {
        const s = sp(scene.from + 0.6 + i * 0.09, 140);
        return <Img key={a} src={art(theme.cardArt, a)} style={{ position: "absolute", width: E.charSize, height: E.charSize, objectFit: "contain", left: x0 + i * spacing - E.charSize / 2, top: E.charY + Math.sin(t * 1.5 + i) * 4 + (1 - s) * 30, opacity: s, filter: "drop-shadow(0 10px 14px rgba(74,44,39,.16))" }} />;
      })}
      <div style={{ position: "absolute", top: E.sloganY, width: W, textAlign: "center", fontFamily: DISPLAY, fontWeight: 600, fontSize: E.sloganSize, color: p.ink, opacity: slogan, transform: `translateY(${(1 - slogan) * 16}px)`, textShadow: "0 2px 0 rgba(255,255,255,.7), 0 0 20px rgba(255,255,255,.8)" }}>
        {config.app.slogan}
      </div>
      <Img src={asset(config.brand.appStoreBadge)} alt="Download on the App Store" style={{ position: "absolute", width: E.badgeW, height: badgeH, left: W / 2 - E.badgeW / 2, top: E.badgeY, opacity: cta, transform: `scale(${0.94 + 0.06 * cta})` }} />
      <div style={{ position: "absolute", top: E.studioY, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: markSize * 0.22, opacity: interpolate(t, [scene.from + 0.9, scene.from + 1.5], [0, 1], clamp) }}>
        <Img src={asset(config.brand.studioMark)} style={{ width: markSize, height: markSize }} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, color: p.ink, textTransform: "uppercase", lineHeight: 1 }}>
          <div style={{ fontSize: markSize * 0.24, letterSpacing: markSize * 0.05 }}>{config.brand.studioLockup[0]}</div>
          <div style={{ fontSize: markSize * 0.44, letterSpacing: -0.5 }}>{config.brand.studioLockup[1]}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
