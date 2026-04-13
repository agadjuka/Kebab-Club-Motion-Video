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
  videoTexture?: THREE.Texture | null;
  showInteractions?: boolean;
  animateEntrance?: boolean;
  frameOpacity?: number;
};

export const BrowserFrame: React.FC<BrowserFrameProps> = ({
  videoTexture: _videoTexture,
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
  const posZ = interpolate(entS, [0, 1], [-4.1, 0]);
  const entRotX = interpolate(entS, [0, 1], [0.34, 0]);
  const entRotY = interpolate(entS, [0, 1], [-0.38, 0]);
  const entScale = interpolate(entS, [0, 1], [0.62, 1]);

  const idleMix = interpolate(frame, [50, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const t = frame / fps;
  // Idle sway — larger amplitude so the mockup reads in motion
  const idleX = Math.sin(t * 0.55 + 0.4) * 0.048 * idleMix;
  const idleY = Math.cos(t * 0.42 + 0.1) * 0.062 * idleMix + 0.072 * idleMix;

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
  const productImageSrc = staticFile("Women's Denim Overall - VYON Test Store_files/5(1).png");

  const { texture: pageTexture, canvas } = React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1920;
    c.height = 1080;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return { texture: t, canvas: c };
  }, []);

  const drawPage = React.useCallback(
    (img: HTMLImageElement | null) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ececec";
      ctx.fillRect(0, 0, w, h);

      // Header
      ctx.fillStyle = "#f4f4f4";
      ctx.fillRect(0, 0, w, 86);
      ctx.strokeStyle = "#d8d8d8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 86);
      ctx.lineTo(w, 86);
      ctx.stroke();

      ctx.fillStyle = "#1a1a1a";
      ctx.font = "700 20px Arial";
      ctx.fillText("VYON Test Store", 26, 50);
      ctx.font = "700 19px Arial";
      ctx.fillText("HOME", 246, 50);
      ctx.fillText("CATALOG", 336, 50);
      ctx.fillText("CONTACT", 466, 50);
      ctx.font = "700 18px Arial";
      ctx.fillText("USD", w - 230, 50);

      // Left media area
      const leftW = Math.floor(w * 0.61);
      if (img) {
        const fitH = h - 92;
        const ratio = img.width / img.height;
        const drawH = fitH * 1.12;
        const drawW = drawH * ratio;
        const x = (leftW - drawW) / 2;
        const y = 72 - 22;
        ctx.drawImage(img, x, y, drawW, drawH);
      }

      // Right product info
      const panelX = leftW + 34;
      ctx.fillStyle = "#0f0f12";
      ctx.font = "900 82px Arial";
      ctx.fillText("WOMEN'S", panelX, 200);
      ctx.fillText("DENIM", panelX, 290);
      ctx.fillText("OVERALL", panelX, 380);

      ctx.font = "700 68px Arial";
      ctx.fillText("$65.00 USD", panelX, 520);

      ctx.fillStyle = "#4a4a4a";
      ctx.font = "400 44px Arial";
      ctx.fillText("Classic denim overall with", panelX, 610);
      ctx.fillText("multiple pockets.", panelX, 668);

      // Buttons
      const btnW = 690;
      ctx.fillStyle = "#060606";
      const tryY = 710;
      const r = 16;
      ctx.beginPath();
      ctx.moveTo(panelX + r, tryY);
      ctx.arcTo(panelX + btnW, tryY, panelX + btnW, tryY + 74, r);
      ctx.arcTo(panelX + btnW, tryY + 74, panelX, tryY + 74, r);
      ctx.arcTo(panelX, tryY + 74, panelX, tryY, r);
      ctx.arcTo(panelX, tryY, panelX + btnW, tryY, r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 28px Arial";
      ctx.fillText("TRY IT ON", panelX + 255, tryY + 47);

      const qtyY = 804;
      ctx.fillStyle = "#f8f8f8";
      ctx.fillRect(panelX, qtyY, 180, 74);
      ctx.strokeStyle = "#d8d8d8";
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX, qtyY, 180, 74);
      ctx.fillStyle = "#191919";
      ctx.font = "400 36px Arial";
      ctx.fillText("-", panelX + 28, qtyY + 46);
      ctx.fillText("1", panelX + 84, qtyY + 46);
      ctx.fillText("+", panelX + 138, qtyY + 46);

      ctx.fillStyle = "#b52828";
      ctx.fillRect(panelX + 198, qtyY, btnW - 198, 74);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 26px Arial";
      ctx.fillText("ADD TO CART", panelX + 385, qtyY + 46);

      ctx.fillStyle = "#b52828";
      ctx.fillRect(panelX, 892, btnW, 74);
      ctx.fillStyle = "#ffffff";
      ctx.fillText("BUY IT NOW", panelX + 275, 938);

      pageTexture.needsUpdate = true;
    },
    [canvas, pageTexture]
  );

  React.useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.onload = () => {
      if (!mounted) return;
      drawPage(img);
    };
    img.onerror = () => {
      if (!mounted) return;
      drawPage(null);
    };
    img.src = productImageSrc;
    drawPage(null);
    return () => {
      mounted = false;
    };
  }, [drawPage, productImageSrc]);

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
      {/* Page texture plane (replaces old mp4) */}
      <mesh position={[0, videoY, 0]}>
        <planeGeometry args={[videoW, videoH]} />
        <meshBasicMaterial map={pageTexture} toneMapped={false} transparent opacity={frameOpacity} />
      </mesh>

      {/* Top bar: unlit texture — PBR (Standard) darkens the PNG and reads as muddy gray */}
      <mesh position={[0, barY, 0.006]}>
        <planeGeometry args={[videoW + frameGrow, barH + seamOverlap + frameGrow]} />
        <meshBasicMaterial map={barTexture} transparent opacity={frameOpacity} alphaTest={0.12} toneMapped={false} />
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

