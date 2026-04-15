import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

type SceneBackgroundProps = {
  animatedPan?: boolean;
  panAmplitude?: number;
  /** Extra offset on the chess grid only (e.g. slow diagonal drift on static end cards). */
  gridDriftX?: number;
  gridDriftY?: number;
};

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  animatedPan = false,
  panAmplitude = 24,
  gridDriftX = 0,
  gridDriftY = 0,
}) => {
  const frame = useCurrentFrame();
  const panX = animatedPan ? Math.sin((frame / 30) * 0.9) * panAmplitude : 0;

  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 55% at 50% 52%, rgba(191,161,95,0.14) 0%, rgba(0,0,0,0) 68%)",
          transform: `translateX(${panX}px)`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
          backgroundSize: "84px 84px",
          opacity: 0.5,
          pointerEvents: "none",
          transform: `translate(${gridDriftX}px, ${gridDriftY}px)`,
        }}
      />
    </>
  );
};
