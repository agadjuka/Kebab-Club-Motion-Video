import React, { useMemo } from "react";
import { Image } from "@react-three/drei";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";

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
  // Build a soft Gaussian-blurred drop shadow texture via canvas (once).
  const shadowTexture = useMemo(() => {
    const aspect = 768 / 1024;
    const W = 200;
    const H = Math.round(W / aspect); // ~267
    const blurPx = 24;
    const pad = blurPx * 2;
    const canvas = document.createElement("canvas");
    canvas.width = W + pad * 2;
    canvas.height = H + pad * 2;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.filter = `blur(${blurPx}px)`;
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      // Rounded rect for blurred shadow
      const r = 18;
      ctx.beginPath();
      ctx.moveTo(pad + r, pad);
      ctx.lineTo(pad + W - r, pad);
      ctx.quadraticCurveTo(pad + W, pad, pad + W, pad + r);
      ctx.lineTo(pad + W, pad + H - r);
      ctx.quadraticCurveTo(pad + W, pad + H, pad + W - r, pad + H);
      ctx.lineTo(pad + r, pad + H);
      ctx.quadraticCurveTo(pad, pad + H, pad, pad + H - r);
      ctx.lineTo(pad, pad + r);
      ctx.quadraticCurveTo(pad, pad, pad + r, pad);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Timing (local to BrowserScene / BrowserFrame sequence)
  const dragStartFrame = 72;
  const dropFrame = 109;
  const fadeOutStart = dropFrame + 2;
  const fadeOutEnd = dropFrame + 9;

  // Coordinates in source-video pixels (1920x1080), then mapped to plane units.
  // Start outside the mockup (right-bottom), then drag into the upload area.
  const startPx = { x: 1985, y: 830 };
  const endPx = { x: 1420, y: 495 };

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

  // Keep original image aspect ratio (portrait photo ~3:4).
  const imageAspect = 768 / 1024;

  // Clean photo geometry (bigger, premium, rounded).
  const imageH = 1.52 * fileScale;
  const imageW = imageH * imageAspect;

  // Cursor in bottom-right quarter of the photo.
  const cursorOffsetX = imageW / 4;
  const cursorOffsetY = -imageH / 4;

  // Subtle pseudo-3D tilt while dragging.
  const cardRotZ = interpolate(t, [0, 1], [-0.18, -0.03]) + liftWobble * 0.35;

  return (
    <group position={[x, y + videoY - iconDropY, 0]} rotation={[0, 0, cardRotZ]}>
      {/* Soft blurred drop shadow via canvas texture.
          renderOrder=50 + depthTest=false puts this on its own isolated layer —
          it always composites over the video/bar without being affected by the
          depth buffer state of other transparent meshes in the scene. */}
      <mesh position={[0.07, -0.10, 0.052]} renderOrder={50}>
        <planeGeometry args={[imageW * 1.35, imageH * 1.35]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          opacity={0.85 * opacity}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

      {/* Main rounded photo — renders on top of shadow */}
      <Image
        url={staticFile("1.jpg")}
        transparent
        opacity={opacity}
        scale={[imageW, imageH]}
        radius={0.11}
        position={[0, 0, 0.060]}
        renderOrder={51}
      />

      {/* Cursor (transparent arrow PNG) — always on top */}
      <Image
        url={staticFile("cursor-arrow.png")}
        transparent
        opacity={opacity}
        scale={[0.30, 0.30]}
        position={[cursorOffsetX, cursorOffsetY, 0.090]}
        renderOrder={99}
      />

      {/* Drop pulse in target area */}
      {release > 0.02 ? (
        <mesh
          position={[
            pxToPlaneX(endPx.x) - x,
            pxToPlaneY(endPx.y) - y + iconDropY,
            0.050,
          ]}
          renderOrder={50}
        >
          <ringGeometry args={[0.10 + release * 0.22, 0.13 + release * 0.22, 32]} />
          <meshBasicMaterial color="#d97706" transparent opacity={(1 - release) * 0.75} depthWrite={false} depthTest={false} />
        </mesh>
      ) : null}
    </group>
  );
};

