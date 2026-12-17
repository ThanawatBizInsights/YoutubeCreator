import React from "react";
import { Scene } from "../lib/config";
import { AnimatedCaption } from "./AnimatedCaption";
import { GameplayViewport } from "./GameplayViewport";
import { useAdLayout } from "./ResponsiveAdLayout";

/**
 * Genuine successful matches with the game's own green ticks; GameplayHighlight adds a soft mint glow
 * around the matched cards (outside the card, never over the animal) at the measured match times.
 * Also used for any single-headline gameplay scene (e.g. "Choose your challenge.").
 */
export const MatchCelebration: React.FC<{ scene: Scene; headlineUntil?: number; enter?: boolean; fadeIn?: number; fadeOut?: number }> = ({ scene, headlineUntil, enter, fadeIn, fadeOut }) => {
  const { layout, theme } = useAdLayout();
  const p = theme.palette;
  const h = layout.headline;
  return (
    <>
      <GameplayViewport from={scene.from} to={scene.to} srcFrom={scene.srcFrom ?? 0} camera={scene.camera ?? [{ t: 0, scale: 1, x: 640, y: 432 }]} highlights={scene.highlights} enter={enter} fadeIn={fadeIn} fadeOut={fadeOut} rect={layout.viewport} accent={p.accent} match={p.match} />
      {scene.headline ? (
        <AnimatedCaption text={scene.headline} at={scene.headlineAt ?? scene.from} until={headlineUntil ?? scene.to} x={h.x} y={h.y + (h.align === "center" ? h.h * 0.28 : 0)} w={h.w} size={h.size} align={h.align} color={p.ink} />
      ) : null}
    </>
  );
};
