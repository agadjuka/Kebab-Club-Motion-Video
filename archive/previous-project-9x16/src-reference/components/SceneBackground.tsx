import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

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
  const { width, height } = useVideoConfig();
  const designW = 1280;
  const designH = 720;
  const sceneScale = Math.min(width / designW, height / designH);
  const safeScale = Math.max(0.01, sceneScale);
  /**
   * 1px lines collapse when the whole scene is downscaled (<1).
   * Keep effective output width >= 1.35px to avoid dropped columns/rows on encode.
   */
  const gridLineWidth = Math.max(1.35 / safeScale, 1);
  /** Pixel-snap drift so animated movement does not land between pixels and flicker. */
  const snapToScaledPixel = (v: number) => Math.round(v * safeScale) / safeScale;
  const panX = animatedPan ? Math.sin((frame / 30) * 0.9) * panAmplitude : 0;
  const snappedPanX = snapToScaledPixel(panX);
  const snappedGridX = snapToScaledPixel(gridDriftX);
  const snappedGridY = snapToScaledPixel(gridDriftY);

  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 55% at 50% 52%, rgba(191,161,95,0.26) 0%, rgba(0,0,0,0) 68%)",
          // Prefer background-position pan over transform to avoid compositor seams in encoded renders.
          backgroundPosition: `${snappedPanX}px 0px`,
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            `repeating-linear-gradient(to right, rgba(255, 255, 255, 0.12) 0 ${gridLineWidth}px, transparent ${gridLineWidth}px 84px), repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.12) 0 ${gridLineWidth}px, transparent ${gridLineWidth}px 84px)`,
          opacity: 0.72,
          pointerEvents: "none",
          backgroundPosition: `${snappedGridX}px ${snappedGridY}px`,
          backgroundRepeat: "repeat",
        }}
      />
    </>
  );
};
