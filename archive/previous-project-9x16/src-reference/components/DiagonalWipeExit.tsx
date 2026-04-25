import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export type DiagonalWipeExitProps = {
  /** Absolute frame when the wipe starts */
  startFrame: number;
  /** Absolute frame when the wipe ends */
  endFrame: number;
  /** Optional slope in percentage points (bottom is left by this amount) */
  slopePct?: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Diagonal wipe overlay + clipPath helper.
 * Intended to be used during a fast UI exit so the layout leaves with a premium "shutter" cut,
 * plus an amber/gold streak that sells motion and direction.
 */
export const DiagonalWipeExit: React.FC<DiagonalWipeExitProps> = ({
  startFrame,
  endFrame,
  slopePct = 22,
}) => {
  const frame = useCurrentFrame();

  const raw = clamp01((frame - startFrame) / Math.max(1, endFrame - startFrame));
  const t = Easing.in(Easing.cubic)(raw);

  // We animate a diagonal line sweeping from right to left.
  // Start > 100% keeps everything visible; end < 0% clips everything out.
  const xTop = interpolate(t, [0, 1], [130, -30]);
  const xBottom = xTop - slopePct;

  const clipPath = `polygon(0% 0%, ${xTop}% 0%, ${xBottom}% 100%, 0% 100%)`;

  // Streak tracks the wipe edge. A wide gradient band sells the cut.
  const streakX = xTop;
  const streakOpacity = interpolate(t, [0, 0.25, 1], [0, 0.95, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const streakBlur = interpolate(t, [0, 1], [0, 10]);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Streak overlay */}
      <div
        style={{
          position: "absolute",
          inset: "-25%",
          transform: `translateX(${streakX}%) rotate(18deg)`,
          background:
            "linear-gradient(90deg, rgba(217,119,6,0) 0%, rgba(217,119,6,0.00) 34%, rgba(191,161,95,0.65) 48%, rgba(242,240,233,0.25) 52%, rgba(217,119,6,0.00) 66%, rgba(217,119,6,0) 100%)",
          mixBlendMode: "screen",
          opacity: streakOpacity,
          filter: `blur(${streakBlur}px)`,
          willChange: "transform, opacity, filter",
        }}
      />

      {/* Expose clipPath via CSS variable on a sibling container (Composition applies it) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ["--diag-wipe-clip" as any]: clipPath,
        }}
      />
    </div>
  );
};

