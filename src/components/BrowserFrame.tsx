import React from "react";
import { useTexture } from "@react-three/drei";
import { Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DragDropGuide } from "./DragDropGuide";

const C_AMBER = "#d97706";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const clickPulse = (frame: number, start: number, dur = 14) =>
  Math.sin(clamp((frame - start) / dur) * Math.PI);

type BrowserFrameProps = {
  videoTexture: THREE.Texture | null;
  showInteractions?: boolean;
  animateEntrance?: boolean;
  frameOpacity?: number;
};

export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  videoTexture,
  showInteractions = true,
  animateEntrance = true,
  frameOpacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance + idle 3D motion
  const entS = animateEntrance
    ? spring({ frame, fps, config: { damping: 22, mass: 1.0, stiffness: 75 } })
    : 1;
  const posZ = interpolate(entS, [0, 1], [-3.2, 0]);
  const entRotX = interpolate(entS, [0, 1], [0.24, 0]);
  const entRotY = interpolate(entS, [0, 1], [-0.28, 0]);
  const entScale = interpolate(entS, [0, 1], [0.68, 1]);

  const idleMix = interpolate(frame, [50, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const t = frame / fps;
  const idleX = Math.sin(t * 0.55 + 0.4) * 0.022 * idleMix;
  const idleY = Math.cos(t * 0.42 + 0.1) * 0.033 * idleMix + 0.048 * idleMix;

  const rotX = entRotX + idleX;
  const rotY = entRotY + idleY;

  // Assets: video + top browser bar image
  const barTexture = useTexture(staticFile("мокап браузера.png"));
  // VideoTexture manages its own updates internally (Three.js WebGLRenderer
  // calls update() during the draw call). No manual needsUpdate needed.

  barTexture.colorSpace = THREE.SRGBColorSpace;

  // Logical screen size (3D units). Keep large but with margins in scene.
  const videoW = 9.6;
  const videoH = 5.4; // 16:9
  const videoPxW = 1920;
  const videoPxH = 1080;

  // Bar height based on source image ratio so width matches video exactly.
  const imgW = (barTexture.image as { width?: number } | undefined)?.width ?? 2048;
  const imgH = (barTexture.image as { height?: number } | undefined)?.height ?? 146;
  const barH = videoW * (imgH / imgW);
  // No artificial growth: keep PNG frame exactly synced to video width.
  const frameGrow = 0;
  // Small overlap removes visible seam/gap under perspective distortion.
  const seamOverlap = 0.035;
  // Panel must sit just above the video and slightly overlap it.
  const videoY = -barH / 2;
  const barY = videoH / 2 - seamOverlap / 2;

  // Single click, tied to VIDEO local time (BrowserScene local frame),
  // so edits to earlier scenes won't break click timing.
  // Shifted a bit earlier again for better sync.
  const clickAtVideoFrame = 54;
  const clickPulseDuration = 14;
  const clickPulseValue = clickPulse(frame, clickAtVideoFrame, clickPulseDuration);
  const clickCircleVisible = frame <= clickAtVideoFrame + clickPulseDuration;

  // Pixel-anchored click position on video (easy to tweak later).
  // Reference: the ORIGINAL first click from previous cursor path (~x=1360, y=340).
  // Requested adjustment: move it 50px up.
  const clickXpx = 1360;
  const clickYpx = 340 - 50;
  const clickCx = (clickXpx / videoPxW - 0.5) * videoW;
  const clickCy = (0.5 - clickYpx / videoPxH) * videoH;

  // Cursor arrives diagonally from right-bottom into click point.
  const startXpx = clickXpx + 220;
  const startYpx = clickYpx + 190;
  const startCx = (startXpx / videoPxW - 0.5) * videoW;
  const startCy = (0.5 - startYpx / videoPxH) * videoH;
  // Continuous motion from scene start to click frame (no idle/standing segment).
  const moveProgress = interpolate(frame, [0, clickAtVideoFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cx = startCx + (clickCx - startCx) * moveProgress;
  const cy = startCy + (clickCy - startCy) * moveProgress;

  return (
    <group position={[0, 0, posZ]} scale={entScale} rotation={[rotX, rotY, 0]}>
      {/* Video plane */}
      <mesh position={[0, videoY, 0]}>
        <planeGeometry args={[videoW, videoH]} />
        <meshBasicMaterial map={videoTexture ?? null} toneMapped={false} transparent opacity={frameOpacity} />
      </mesh>

      {/* Browser top bar — meshStandardMaterial picks up Environment reflections */}
      <mesh position={[0, barY, 0.006]}>
        <planeGeometry args={[videoW + frameGrow, barH + seamOverlap + frameGrow]} />
        <meshStandardMaterial
          map={barTexture}
          transparent
          opacity={frameOpacity}
          alphaTest={0.12}
          roughness={0.6}
          metalness={0.2}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Cursor circle (hide immediately after click pulse ends) */}
      {showInteractions && clickCircleVisible ? (
        <>
          <mesh position={[cx, cy + videoY, 0.03]}>
            <circleGeometry args={[0.088, 20]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[cx, cy + videoY, 0.029]}>
            <circleGeometry args={[0.22, 20]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.10} />
          </mesh>
        </>
      ) : null}

      {/* Click ripple */}
      {showInteractions && clickPulseValue > 0.02 ? (
        <mesh position={[cx, cy + videoY, 0.028]}>
          <ringGeometry args={[0.11 + clickPulseValue * 0.42, 0.14 + clickPulseValue * 0.42, 32]} />
          <meshBasicMaterial color={C_AMBER} transparent opacity={clickPulseValue * 0.72} />
        </mesh>
      ) : null}

      {/* Drag-and-drop interaction guide */}
      {showInteractions ? <DragDropGuide videoW={videoW} videoH={videoH} videoY={videoY} /> : null}
    </group>
  );
};

