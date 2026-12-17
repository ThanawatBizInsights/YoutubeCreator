import React from "react";
import { Composition } from "remotion";
import { AdComposition, durationFor } from "./AdComposition";
import { config } from "./lib/config";

/**
 * One composition per deliverable in ad.config.json "outputs" (Christmas theme by default), plus an
 * "-Evergreen" twin of each so the same edit can run after the holidays without a rebuild.
 */
export const RemotionRoot: React.FC = () => (
  <>
    {config.outputs.map((o) => (
      <React.Fragment key={o.id}>
        <Composition
          id={o.id}
          component={AdComposition}
          durationInFrames={Math.round(durationFor(o.id) * 30)}
          fps={30}
          width={o.width}
          height={o.height}
          defaultProps={{ outputId: o.id }}
        />
        <Composition
          id={`${o.id}-Evergreen`}
          component={AdComposition}
          durationInFrames={Math.round(durationFor(o.id) * 30)}
          fps={30}
          width={o.width}
          height={o.height}
          defaultProps={{ outputId: o.id, theme: "evergreen" }}
        />
      </React.Fragment>
    ))}
  </>
);
