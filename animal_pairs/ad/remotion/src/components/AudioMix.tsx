import React from "react";
import { interpolate, Sequence, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { asset, config, resolveFile, Theme, Version, voWindows, windowEnvelope } from "../lib/config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Narration (ElevenLabs, scene-level files), the Christmas instrumental ducked under the voice, and the
 * game's own sounds (card flips, misses, animal voice clips, completion jingle) taken from the recording
 * for every gameplay scene, in sync. The recording has no game music, so no melodies clash.
 */
export const AudioMix: React.FC<{ version: Version; theme: Theme }> = ({ version, theme }) => {
  const { fps } = useVideoConfig();
  const A = config.audio;
  const wins = voWindows(version, theme);
  const musicBase = version.musicVolume ?? A.musicVolume;
  const gameScenes = version.scenes.filter((s) => s.type === "gameplay");
  const total = version.durationSec;
  return (
    <>
      <Audio
        src={asset(version.music)}
        name="Music"
        durationInFrames={Math.round(total * fps)}
        volume={(f) => {
          const t = f / fps;
          const duck = windowEnvelope(t, wins, A.duckFade);
          const tail = interpolate(t, [total - 0.25, total], [1, 0], clamp);
          return musicBase * (1 - duck * (1 - A.musicUnderVo / A.musicVolume)) * tail;
        }}
      />
      {version.voiceover.map((l, i) => {
        const file = resolveFile(l.file, theme);
        if (!file) return null;
        return (
          <Sequence key={i} from={Math.round(l.at * fps)} durationInFrames={Math.round((l.duration + 0.1) * fps)} layout="none" name={`VO ${i + 1}: ${l.text}`}>
            <Audio src={asset(file)} volume={A.voVolume} />
          </Sequence>
        );
      })}
      {gameScenes.map((s) => {
        const dur = s.to - s.from;
        return (
          <Sequence key={s.id} from={Math.round(s.from * fps)} durationInFrames={Math.round(dur * fps)} layout="none" name={`Game sound: ${s.id} (src ${s.srcFrom}-${((s.srcFrom ?? 0) + dur).toFixed(1)} s)`}>
            <Audio
              src={asset(config.source.audio)}
              trimBefore={Math.round((s.srcFrom ?? 0) * fps)}
              volume={(f) => {
                const local = f / fps;
                const t = s.from + local;
                const edge = Math.min(interpolate(local, [0, 0.12], [0, 1], clamp), interpolate(local, [dur - 0.2, dur], [1, 0], clamp));
                const duck = windowEnvelope(t, wins, A.duckFade);
                return A.gameVolume * (1 - duck * (1 - A.gameUnderVo)) * edge;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
