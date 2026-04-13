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
  const productImageSrc = staticFile("5(1).png");
  const loadedProductImageRef = React.useRef<HTMLImageElement | null>(null);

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
    (img: HTMLImageElement | null, tryOnPress: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      // Header
      ctx.fillStyle = "#ffffff";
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

      // Left media area (full-height product image)
      const leftW = Math.floor(w * 0.62);
      if (img) {
        const targetX = 0;
        const targetY = 86;
        const targetW = leftW;
        const targetH = h - 86;
        const ratio = img.width / img.height;
        const drawH = targetH;
        const drawW = drawH * ratio;
        const dx = targetX + (targetW - drawW) / 2;

        // Fit by height (no width-cover crop).
        ctx.drawImage(img, dx, targetY, drawW, drawH);
      }

      // Right product info (shifted higher, more compact typography)
      const panelX = leftW + 26;
      ctx.fillStyle = "#0f0f12";
      ctx.font = "900 38px Arial";
      ctx.fillText("WOMEN'S DENIM OVERALL", panelX, 170);

      ctx.font = "700 40px Arial";
      ctx.fillText("$65.00 USD", panelX, 250);

      ctx.fillStyle = "#4a4a4a";
      ctx.font = "400 28px Arial";
      ctx.fillText("Classic denim overall with", panelX, 312);
      ctx.fillText("multiple pockets.", panelX, 350);

      // Buttons (all rows keep same total width)
      const btnW = 560;
      const tryPress = Math.max(0, Math.min(1, tryOnPress));
      const tryY = 392;
      const tryPressedYOffset = tryPress * 2;
      const tryDarken = Math.round(tryPress * 28);
      const tryBase = 6 - tryDarken;
      const tryColor = `rgb(${tryBase}, ${tryBase}, ${tryBase})`;
      ctx.fillStyle = tryColor;
      const r = 16;
      ctx.beginPath();
      ctx.moveTo(panelX + r, tryY + tryPressedYOffset);
      ctx.arcTo(panelX + btnW, tryY + tryPressedYOffset, panelX + btnW, tryY + 74 + tryPressedYOffset, r);
      ctx.arcTo(panelX + btnW, tryY + 74 + tryPressedYOffset, panelX, tryY + 74 + tryPressedYOffset, r);
      ctx.arcTo(panelX, tryY + 74 + tryPressedYOffset, panelX, tryY + tryPressedYOffset, r);
      ctx.arcTo(panelX, tryY + tryPressedYOffset, panelX + btnW, tryY + tryPressedYOffset, r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 23px Arial";
      ctx.fillText("TRY IT ON", panelX + 204, tryY + 46 + tryPressedYOffset);

      const qtyY = 482;
      const qtyW = 140;
      const rowGap = 10;
      ctx.fillStyle = "#f8f8f8";
      ctx.fillRect(panelX, qtyY, qtyW, 74);
      ctx.strokeStyle = "#d8d8d8";
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX, qtyY, qtyW, 74);
      ctx.fillStyle = "#191919";
      ctx.font = "400 30px Arial";
      ctx.fillText("-", panelX + 24, qtyY + 46);
      ctx.fillText("1", panelX + 64, qtyY + 46);
      ctx.fillText("+", panelX + 102, qtyY + 46);

      ctx.fillStyle = "#b52828";
      ctx.fillRect(panelX + qtyW + rowGap, qtyY, btnW - qtyW - rowGap, 74);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 22px Arial";
      ctx.fillText("ADD TO CART", panelX + 320, qtyY + 46);

      ctx.fillStyle = "#b52828";
      ctx.fillRect(panelX, 566, btnW, 74);
      ctx.fillStyle = "#ffffff";
      ctx.fillText("BUY IT NOW", panelX + 220, 613);

      pageTexture.needsUpdate = true;
    },
    [canvas, pageTexture]
  );

  React.useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.onload = () => {
      if (!mounted) return;
      loadedProductImageRef.current = img;
      drawPage(img, 0);
    };
    img.onerror = () => {
      if (!mounted) return;
      loadedProductImageRef.current = null;
      drawPage(null, 0);
    };
    img.src = productImageSrc;
    drawPage(null, 0);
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

  React.useEffect(() => {
    drawPage(loadedProductImageRef.current, clickPulseValue);
  }, [drawPage, clickPulseValue]);

  // Pixel-anchored click position on video (easy to tweak later).
  // Reference: the ORIGINAL first click from previous cursor path (~x=1360, y=340).
  // Requested adjustment: move it 50px up.
  const clickXpx = 1496;
  const clickYpx = 429;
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

