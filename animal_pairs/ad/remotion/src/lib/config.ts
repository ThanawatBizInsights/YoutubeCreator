import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import rawConfig from "../config/ad.config.json";
import rawEvents from "../config/gameplay-events.json";

// ---------------------------------------------------------------- types (mirror ad.config.json)
export type Keyframe = { t: number; scale: number; x: number; y: number };
export type Headline = { text: string; at: number };
export type Scene = {
  id: string;
  type: "intro" | "gameplay" | "endcard";
  from: number;
  to: number;
  srcFrom?: number;
  headline?: string;
  headlineAt?: number;
  headlines?: Headline[];
  headlineKeep?: string;
  highlights?: boolean;
  counters?: boolean;
  camera?: Keyframe[];
  sloganAt?: number;
  ctaAt?: number;
  compact?: boolean;
};
export type VoiceLine = { file: string; at: number; text: string; displayText?: string; duration: number };
export type Chapter = { src: number; title: string; text: string };
export type Version = {
  durationSec: number;
  music: string;
  musicEdit: string;
  musicVolume?: number;
  scenes: Scene[];
  voiceover: VoiceLine[];
  chapters?: Chapter[];
};
export type Theme = {
  label: string;
  backgroundTall: string | null;
  backgroundWide: string | null;
  gradient?: string[];
  wordmark: string;
  appIcon: string;
  characterArt: string;
  cardArt: string;
  decor: string[];
  particles: "snow" | "sparkle" | "none";
  introLine: string;
  voIntro: string | null;
  palette: { ink: string; soft: string; accent: string; match: string; glow: string; paper: string };
};
export type Layout = {
  safe: { top: number; bottom: number; side: number };
  viewport: { x: number; y: number; w: number };
  panel?: { x: number; y: number; w: number };
  headline: { x: number; y: number; w: number; h: number; size: number; align: "center" | "left" };
  captions: { x: number; y: number; w: number; size: number; align?: "center" | "left" };
  intro: { wordmarkW: number; wordmarkY: number; charY: number; charSize: number; headlineY: number; headlineSize: number; captionY: number };
  end: {
    iconSize: number; iconY: number; titleY: number; titleSize: number; charY: number; charSize: number;
    sloganY: number; sloganSize: number; badgeY: number; badgeW: number; studioY: number; captionY: number;
  };
};
export type Output = { id: string; version: string; layout: string; width: number; height: number; file: string };
export type ThemeName = "christmas" | "evergreen";

export const config = rawConfig as unknown as {
  campaign: string;
  app: { name: string; developer: string; slogan: string; appStoreUrl: string };
  theme: ThemeName;
  themes: Record<ThemeName, Theme>;
  brand: {
    studioMark: string;
    studioLockup: string[];
    appStoreBadge: string;
    fonts: Record<"display" | "body", { family: string; files: Record<string, string> }>;
    introCharacters: string[];
    endCardCharacters: string[];
    allCharacters: string[];
  };
  source: { video: string; audio: string; width: number; height: number };
  audio: {
    voVolume: number; musicVolume: number; musicUnderVo: number; duckFade: number; gameVolume: number; gameUnderVo: number;
  };
  transitions: { crossfade: number; viewportEnter: number };
  versions: Record<string, Version>;
  outputs: Output[];
  layouts: Record<string, Layout>;
};

export type GameEvents = {
  board: { cardCentersX: number[]; cardCentersY: number[]; cardSize: [number, number] };
  flips: { t: number; row: number; col: number }[];
  misses: { t: number; cards: { row: number; col: number }[] }[];
  matches: { t: number; cards: { row: number; col: number }[]; animal: string }[];
  results: { shown: number; tries: number; hints: number };
};
export const events = rawEvents as unknown as GameEvents;

// ---------------------------------------------------------------- helpers
export const asset = (path: string) => staticFile(path);
export const art = (pattern: string, animal: string) => staticFile(pattern.replace("{animal}", animal));
export const DISPLAY = "Fredoka";
export const BODY = "Nunito";

let fontsLoaded = false;
export function loadBrandFonts() {
  if (fontsLoaded) return;
  fontsLoaded = true;
  for (const key of ["display", "body"] as const) {
    const f = config.brand.fonts[key];
    for (const [weight, file] of Object.entries(f.files)) loadFont({ family: f.family, url: staticFile(file), weight });
  }
}

/** Resolve "theme:voIntro"-style references in the config. */
export function resolveFile(file: string, theme: Theme): string | null {
  if (file.startsWith("theme:")) return (theme as unknown as Record<string, string | null>)[file.slice(6)] ?? null;
  return file;
}

/** Narration windows (composition seconds) for ducking. */
export function voWindows(v: Version, theme: Theme): [number, number][] {
  return v.voiceover.filter((l) => resolveFile(l.file, theme)).map((l) => [l.at, l.at + l.duration]);
}

/** 0..1 envelope: 1 inside any window, easing over `fade` seconds at the edges. */
export function windowEnvelope(t: number, wins: [number, number][], fade: number) {
  let v = 0;
  for (const [a, b] of wins) {
    const up = Math.min(1, Math.max(0, (t - (a - fade)) / fade));
    const down = Math.min(1, Math.max(0, (b + fade - t) / fade));
    v = Math.max(v, Math.min(up, down));
  }
  return v;
}

export const viewportHeight = (w: number) => (w * config.source.height) / config.source.width;
