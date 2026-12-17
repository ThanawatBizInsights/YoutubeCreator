import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { asset, BODY, config, DISPLAY, loadBrandFonts, Scene, ThemeName } from "./lib/config";
import { AudioMix } from "./components/AudioMix";
import { BrandEndCard } from "./components/BrandEndCard";
import { CardFlipSequence } from "./components/CardFlipSequence";
import { ChristmasIntro } from "./components/ChristmasIntro";
import { MatchCelebration } from "./components/MatchCelebration";
import { NarrationCaptions } from "./components/AnimatedCaption";
import { progressAt } from "./components/GameplayHighlight";
import { ResponsiveAdLayout, useAdLayout } from "./components/ResponsiveAdLayout";

loadBrandFonts();
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type AdProps = { outputId: string; theme?: ThemeName; captions?: boolean };

/** Side panel for the gameplay demonstration: wordmark, chapter notes and the real round progress. */
const DemoPanel: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { layout, theme } = useAdLayout();
  const version = config.versions.demo;
  if (!layout.panel || t > scene.to) return null;
  const P = layout.panel;
  const src = (scene.srcFrom ?? 0) + (t - scene.from);
  const chapters = version.chapters ?? [];
  const idx = chapters.reduce((acc, c, i) => (src >= c.src ? i : acc), 0);
  const ch = chapters[idx];
  const chStart = scene.from + (ch.src - (scene.srcFrom ?? 0));
  const a = interpolate(t, [chStart, chStart + 0.45], [0, 1], clamp);
  const out = interpolate(t, [scene.to - 0.5, scene.to], [1, 0], clamp);
  const { pairs, tries } = progressAt(src);
  const p = theme.palette;
  const inRound = src >= 8.0 && src < 59.9;
  return (
    <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, opacity: out }}>
      <Img src={asset(theme.wordmark)} style={{ width: P.w, filter: "drop-shadow(0 6px 14px rgba(74,44,39,.15))" }} />
      <div style={{ marginTop: 170, opacity: a, transform: `translateY(${(1 - a) * 14}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: layout.headline.size, color: p.ink, lineHeight: 1.1 }}>{ch.title}</div>
        <div style={{ marginTop: 16, fontFamily: BODY, fontWeight: 700, fontSize: layout.captions.size, color: p.ink, lineHeight: 1.35 }}>{ch.text}</div>
      </div>
      {inRound ? (
        <div style={{ position: "absolute", top: 820, display: "flex", gap: 14 }}>
          {[["Pairs", `${pairs} of 10`], ["Tries", String(tries)]].map(([k, v]) => (
            <div key={k} style={{ background: "rgba(255,250,243,.94)", borderRadius: 22, padding: "12px 22px", boxShadow: "0 6px 18px rgba(74,44,39,.12)" }}>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: p.soft }}>{k}</div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 38, color: p.ink }}>{v}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const Scenes: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const { layout } = useAdLayout();
  return (
    <>
      {scenes.map((s, i) => {
        const prev = scenes[i - 1];
        const next = scenes[i + 1];
        const fadeIn = prev && prev.type === "gameplay" && prev.to > s.from ? prev.to - s.from : 0;
        const fadeOut = next && next.from < s.to ? s.to - next.from : 0;
        const enter = s.type === "gameplay" && (!prev || prev.type === "intro");
        if (s.type === "intro") return <ChristmasIntro key={s.id} scene={s} fadeOut={Math.max(0.35, fadeOut)} />;
        if (s.type === "endcard") return <BrandEndCard key={s.id} scene={s} />;
        const keepUntil = scenes.filter((o) => o.headlineKeep === s.id).reduce((m, o) => Math.max(m, o.to), s.to);
        return (
          <React.Fragment key={s.id}>
            {s.headlines ? <CardFlipSequence scene={s} enter={enter} fadeIn={fadeIn} fadeOut={fadeOut} /> : <MatchCelebration scene={s} headlineUntil={keepUntil} enter={enter} fadeIn={fadeIn} fadeOut={fadeOut} />}
            {s.counters && layout.panel ? <DemoPanel scene={s} /> : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

export const AdComposition: React.FC<AdProps> = ({ outputId, theme: themeOverride, captions = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const out = config.outputs.find((o) => o.id === outputId)!;
  const version = config.versions[out.version];
  const layout = config.layouts[out.layout];
  const theme = config.themes[themeOverride ?? config.theme];
  const scenes = version.scenes;
  const sceneAt = (tt: number) => [...scenes].reverse().find((s) => tt >= s.from) ?? scenes[0];
  const capY = (tt: number) => {
    const s = sceneAt(tt);
    return s.type === "intro" ? layout.intro.captionY : s.type === "endcard" ? layout.end.captionY : layout.captions.y;
  };
  const capWide = out.layout === "landscape" || out.layout === "demo";
  const onEnd = sceneAt(t).type !== "gameplay"; // intro and end card: captions centred under the artwork
  return (
    <ResponsiveAdLayout layout={layout} layoutName={out.layout} theme={theme}>
      <Scenes scenes={scenes} />
      {captions ? <NarrationCaptions
        lines={version.voiceover}
        theme={theme}
        x={capWide && !onEnd ? layout.captions.x : layout.safe.side}
        y={layout.captions.y}
        yFor={capY}
        w={capWide && !onEnd ? layout.captions.w : out.width - 2 * layout.safe.side}
        size={layout.captions.size}
        align={capWide && !onEnd ? layout.captions.align ?? "center" : "center"}
      /> : null}
      <AudioMix version={version} theme={theme} />
    </ResponsiveAdLayout>
  );
};

export const durationFor = (outputId: string) => {
  const out = config.outputs.find((o) => o.id === outputId)!;
  return config.versions[out.version].durationSec;
};

export { AbsoluteFill };
