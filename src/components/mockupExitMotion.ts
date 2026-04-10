import { Easing, interpolate } from "remotion";

type MockupExitMotionInput = {
  frame: number;
  sceneDurationInFrames: number;
};

export type MockupExitMotion = {
  progress: number;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  moveY: number;
  moveZ: number;
  opacity: number;
  blurPx: number;
};

export const getMockupExitMotion = ({
  frame,
  sceneDurationInFrames,
}: MockupExitMotionInput): MockupExitMotion => {
  const exitStart = Math.max(0, sceneDurationInFrames - 18);

  const progress = interpolate(frame, [exitStart, sceneDurationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return {
    progress,
    // Fast but premium shrink.
    scale: interpolate(progress, [0, 1], [1, 0.56], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    // Add a crisp 3D snap while exiting.
    rotateX: interpolate(progress, [0, 1], [0, -0.14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    rotateY: interpolate(progress, [0, 1], [0, 0.16], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    rotateZ: interpolate(progress, [0, 1], [0, -0.025], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    moveY: interpolate(progress, [0, 1], [0, 0.42], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    moveZ: interpolate(progress, [0, 1], [0, -0.95], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    opacity: interpolate(progress, [0, 1], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    blurPx: interpolate(progress, [0, 1], [0, 6], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  };
};

