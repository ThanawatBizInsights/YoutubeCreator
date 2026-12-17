import React from "react";
import { Scene } from "../lib/config";
import { SequentialCaption } from "./AnimatedCaption";
import { GameplayViewport } from "./GameplayViewport";
import { useAdLayout } from "./ResponsiveAdLayout";

/**
 * "Flip. Remember. Match." Real card turns from the recording; the words appear at their cue times
 * (set in ad.config.json against the measured flip / turn-back / match moments). Nothing is staged.
 */
export const CardFlipSequence: React.FC<{ scene: Scene; enter?: boolean; fadeIn?: number; fadeOut?: number }> = ({ scene, enter, fadeIn, fadeOut }) => {
  const { layout, theme, layoutName } = useAdLayout();
  const p = theme.palette;
  const vertical = layoutName === "landscape";
  return (
    <>
      <GameplayViewport from={scene.from} to={scene.to} srcFrom={scene.srcFrom ?? 0} camera={scene.camera ?? [{ t: 0, scale: 1, x: 640, y: 432 }]} highlights={scene.highlights} enter={enter} fadeIn={fadeIn} fadeOut={fadeOut} rect={layout.viewport} accent={p.accent} match={p.match} />
      {scene.headlines ? (
        <SequentialCaption items={scene.headlines} until={scene.to} x={layout.headline.x} y={layout.headline.y + (vertical ? 0 : layout.headline.h * 0.28)} w={layout.headline.w} size={layout.headline.size} color={p.ink} accent={p.soft} vertical={vertical} />
      ) : null}
    </>
  );
};
