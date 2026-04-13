import { interpolate, spring } from "remotion";

type MockupExitMotionInput = {
  frame: number;
  sceneDurationInFrames: number;
  fps: number;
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

/**
 * Exit: spring into handoff with Complete Looks.
 * Start at global frame 522 → local 522 - browserSceneStart(270) = 252 → exitLen = 304 - 252 = 52.
 */
export const getMockupExitMotion = ({
  frame,
  sceneDurationInFrames,
  fps,
}: MockupExitMotionInput): MockupExitMotion => {
  const exitLen = 52;
  const exitStart = Math.max(0, sceneDurationInFrames - exitLen);
  const ef = Math.max(0, frame - exitStart);

  const s = spring({
    frame: ef,
    fps,
    config: { damping: 22, stiffness: 210, mass: 0.95 },
  });

  const moveZ = interpolate(s, [0, 1], [0, 0.32], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(s, [0, 1], [1, 1.09], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotateY = interpolate(s, [0, 1], [0, -0.28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotateX = interpolate(s, [0, 1], [0, 0.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotateZ = interpolate(s, [0, 1], [0, -0.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const moveY = interpolate(s, [0, 1], [0, -0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const opacity = interpolate(s, [0, 0.5, 0.88, 1], [1, 1, 0.22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const blurPx = interpolate(s, [0, 0.55, 1], [0, 1, 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    progress: s,
    scale,
    rotateX,
    rotateY,
    rotateZ,
    moveY,
    moveZ,
    opacity,
    blurPx,
  };
};
