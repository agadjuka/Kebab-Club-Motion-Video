/**
 * BrowserScene — 3D browser mockup scene.
 *
 * Layout: ThreeCanvas fills the AbsoluteFill (same background as the rest of
 * the composition already showing behind it).  The browser occupies ~60% of
 * screen width, centred, with natural margins on all sides.
 *
 * Lighting rig:
 *  - Soft ambient (fills shadows)
 *  - Key light (top-right, cool-white)
 *  - Fill light (left, amber/warm)
 *  - Rim/back light (bottom, subtle amber — matches brand)
 *
 * Camera: perspective at z=12, slowly zooms to z=10 (eased pull-focus).
 * Forbidden: no useFrame() hooks anywhere in this tree.
 */
import React from "react";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BrowserFrame } from "../components/BrowserFrame";

// ── Camera rig (driven purely by frame, no useFrame) ─────────────────────────
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  // Slowly pulls closer over the whole scene duration
  const zoomProgress = interpolate(frame, [60, 205], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const z = interpolate(zoomProgress, [0, 1], [12.0, 10.1]);

  // Slight downward drift on entrance then settles
  const yProgress = interpolate(frame, [0, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(yProgress, [0, 1], [0.6, 0]);

  camera.position.set(0, y, z);
  camera.lookAt(0, 0, 0);

  return null;
};

// ── Scene ─────────────────────────────────────────────────────────────────────
export const BrowserScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Scene fades in quickly as the text is still exiting
  const sceneOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0.6, 12], fov: 45 }}
      >
        {/* Camera controller */}
        <CameraRig />

        {/* ── Lighting rig ──────────────────────────────────────────── */}
        {/* Soft ambient */}
        <ambientLight intensity={0.28} />

        {/* Key light — cool white from top-right */}
        <directionalLight position={[6, 9, 7]} intensity={1.0} color="#f0f0ff" />

        {/* Fill light — warm amber from the left */}
        <directionalLight position={[-5, 2, 5]} intensity={0.40} color="#d97706" />

        {/* Rim/back light — subtle amber from below */}
        <directionalLight position={[0, -7, 2]} intensity={0.18} color="#bfa15f" />

        {/* Specular point inside the "room" */}
        <pointLight position={[0, 0, 9]} intensity={0.35} color="#c8c8e8" />

        {/* ── Browser mockup ────────────────────────────────────────── */}
        <BrowserFrame />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
