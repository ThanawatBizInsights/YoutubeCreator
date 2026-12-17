import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { asset, Layout, Theme } from "../lib/config";
import { ChristmasParticles } from "./ChristmasParticles";

type Ctx = { layout: Layout; theme: Theme; layoutName: string; tall: boolean };
const LayoutContext = createContext<Ctx | null>(null);
export const useAdLayout = () => {
  const c = useContext(LayoutContext);
  if (!c) throw new Error("useAdLayout outside ResponsiveAdLayout");
  return c;
};

/** Theme background for the current aspect ratio (approved in-game Christmas art, or the evergreen gradient). */
export const ThemeBackground: React.FC<{ veil?: number }> = ({ veil = 0 }) => {
  const { theme, tall } = useAdLayout();
  const bg = tall ? theme.backgroundTall ?? theme.backgroundWide : theme.backgroundWide ?? theme.backgroundTall;
  return (
    <AbsoluteFill>
      {bg ? (
        <Img src={asset(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <AbsoluteFill style={{ background: `linear-gradient(165deg, ${(theme.gradient ?? []).join(", ")})` }} />
      )}
      {veil > 0 ? <AbsoluteFill style={{ background: `rgba(255,250,243,${veil})` }} /> : null}
    </AbsoluteFill>
  );
};

/** Wraps every composition: provides the per-format layout, background and particles. */
export const ResponsiveAdLayout: React.FC<{ layout: Layout; layoutName: string; theme: Theme; children: React.ReactNode }> = ({ layout, layoutName, theme, children }) => {
  const { width, height } = useVideoConfig();
  const tall = height > width;
  return (
    <LayoutContext.Provider value={{ layout, theme, layoutName, tall }}>
      <AbsoluteFill style={{ backgroundColor: theme.palette.paper }}>
        <ThemeBackground veil={0.08} />
        <ChristmasParticles kind={theme.particles} density={0.9} opacity={0.85} />
        {children}
      </AbsoluteFill>
    </LayoutContext.Provider>
  );
};
