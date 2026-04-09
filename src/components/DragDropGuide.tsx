import React from "react";
import { Image, useTexture } from "@react-three/drei";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";

type DragDropGuideProps = {
  videoW: number;
  videoH: number;
  videoY: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * DragDropGuide
 * - Spawns a cursor + small photo icon from right-bottom (outside mockup)
 * - Drags to a target drop-zone inside the video
 * - Drops around local frame ~109 (timeline ~15.13s with current scene offsets)
 * - Fades out immediately after release
 */
export const DragDropGuide: React.FC<DragDropGuideProps> = ({ videoW, videoH, videoY }) => {
  const frame = useCurrentFrame();
  const cursorTexture = useTexture(staticFile("cursor-arrow.png"));
  const photoTexture = useTexture(staticFile("1.jpg"));

  // Timing (local to BrowserScene / BrowserFrame sequence)
  const dragStartFrame = 72;
  const dropFrame = 109;
  const fadeOutStart = dropFrame + 2;
  const fadeOutEnd = dropFrame + 9;

  // Coordinates in source-video pixels (1920x1080), then mapped to plane units.
  // Start outside the mockup (right-bottom), then drag into the upload area.
  const startPx = { x: 1985, y: 830 };
  const endPx = { x: 1260, y: 515 };

  const pxToPlaneX = (x: number) => (x / 1920 - 0.5) * videoW;
  const pxToPlaneY = (y: number) => (0.5 - y / 1080) * videoH;

  const t = interpolate(frame, [dragStartFrame, dropFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const x = pxToPlaneX(startPx.x + (endPx.x - startPx.x) * t);
  const y = pxToPlaneY(startPx.y + (endPx.y - startPx.y) * t);

  const release = clamp01((frame - dropFrame) / 8);
  const visibleIn = clamp01((frame - dragStartFrame) / 8);
  const visibleOut = 1 - interpolate(frame, [fadeOutStart, fadeOutEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const opacity = visibleIn * visibleOut;

  // Photo settles slightly on release, then disappears.
  const fileScale = 1 - release * 0.08;
  const iconDropY = release * 0.08;
  const liftWobble = Math.sin(t * Math.PI) * 0.015;

  // Cursor offset from photo as if grabbing top-left edge.
  const cursorOffsetX = -0.16;
  const cursorOffsetY = 0.12;

  // Keep original image aspect ratio (no square stretching).
  const imgW = (photoTexture.image as { width?: number } | undefined)?.width ?? 768;
  const imgH = (photoTexture.image as { height?: number } | undefined)?.height ?? 1024;
  const imageAspect = imgW / imgH;

  // Clean photo geometry.
  const imageH = 1.58 * fileScale;
  const imageW = imageH * imageAspect;

  // Subtle pseudo-3D tilt while dragging.
  const cardRotZ = interpolate(t, [0, 1], [-0.18, -0.03]) + liftWobble * 0.35;

  cursorTexture.needsUpdate = true;
  photoTexture.needsUpdate = true;

  return (
    <group position={[x, y + videoY - iconDropY, 0]} rotation={[0, 0, cardRotZ]}>
      {/* Soft shadow for subtle depth */}
      <mesh position={[0.03, -0.04, 0.055]}>
        <planeGeometry args={[imageW * 1.04, imageH * 1.04]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.20 * opacity} />
      </mesh>

      {/* Thin back offset plate to fake volume */}
      <mesh position={[0.015, -0.02, 0.058]}>
        <planeGeometry args={[imageW * 1.01, imageH * 1.01]} />
        <meshBasicMaterial color="#101010" transparent opacity={0.55 * opacity} />
      </mesh>

      {/* Rounded photo */}
      <group position={[0, 0, 0.064]}>
        <Image
          url={staticFile("1.jpg")}
          transparent
          opacity={opacity}
          scale={[imageW, imageH, 1]}
          radius={0.08}
        />
      </group>

      {/* Subtle specular strip for premium volume */}
      <mesh position={[0, imageH / 2 - 0.05, 0.066]}>
        <planeGeometry args={[imageW * 0.88, 0.04]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.10 * opacity} />
      </mesh>

      {/* Cursor (transparent arrow PNG) */}
      <mesh position={[cursorOffsetX, cursorOffsetY, 0.070]}>
        <planeGeometry args={[0.30, 0.30]} />
        <meshBasicMaterial map={cursorTexture} transparent opacity={opacity} />
      </mesh>

      {/* Drop pulse in target area */}
      {release > 0.02 ? (
        <mesh
          position={[
            pxToPlaneX(endPx.x) - x,
            pxToPlaneY(endPx.y) - y + iconDropY,
            0.050,
          ]}
        >
          <ringGeometry args={[0.10 + release * 0.22, 0.13 + release * 0.22, 32]} />
          <meshBasicMaterial color="#d97706" transparent opacity={(1 - release) * 0.75} />
        </mesh>
      ) : null}
    </group>
  );
};

