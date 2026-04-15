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
  const clickAtVideoFrame = 54;
  const widgetRevealGlobalP = interpolate(frame, [clickAtVideoFrame + 1, clickAtVideoFrame + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Entrance + idle 3D motion
  const entS = animateEntrance
    ? spring({ frame, fps, config: { damping: 22, mass: 1.0, stiffness: 75 } })
    : 1;
  const posZ = interpolate(entS, [0, 1], [-4.1, 0]);
  const entRotX = interpolate(entS, [0, 1], [0.34, 0]);
  const entRotY = interpolate(entS, [0, 1], [-0.38, 0]);
  const entScale = interpolate(entS, [0, 1], [0.62, 1]);

  const idleMixRaw = interpolate(frame, [50, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const idleMix = idleMixRaw * (1 - widgetRevealGlobalP);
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
  const productImageSrcPrimary = staticFile("5(1).png");
  const productImageSrcFallback = staticFile("Women's Denim Overall - VYON Test Store_files/5(1).png");
  const resultImageSrc = staticFile("7.png");
  const loadedProductImageRef = React.useRef<HTMLImageElement | null>(null);
  const loadedResultImageRef = React.useRef<HTMLImageElement | null>(null);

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
    (
      img: HTMLImageElement | null,
      resultImg: HTMLImageElement | null,
      tryOnPress: number,
      widgetReveal: number,
      widgetProcessing: number,
      widgetResult: number
    ) => {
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

      // Left media area — contain inside column (wide landscape photos no longer spill into PDP text).
      const leftW = Math.floor(w * 0.56);
      const rightPad = 22;
      if (img) {
        const targetX = 0;
        const targetY = 86;
        const targetW = leftW;
        const targetH = h - 86;
        const scale = Math.min(targetW / img.width, targetH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = targetX + (targetW - drawW) / 2;
        const dy = targetY + (targetH - drawH) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(targetX, targetY, targetW, targetH);
        ctx.clip();
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      }

      // Right product info: after local transition (~frame 166), scale down to fit more content.
      const compactPRaw = interpolate(frame, [166, 182], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      const widgetPForLayout = Math.max(0, Math.min(1, widgetReveal));
      const compactP = compactPRaw * (1 - widgetPForLayout);
      const rightScale = interpolate(compactP, [0, 1], [1, 0.86], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const panelX = leftW + 26;
      const rightAnchorX = panelX;
      const rightAnchorY = 116;
      ctx.save();
      ctx.translate(rightAnchorX, rightAnchorY);
      ctx.scale(rightScale, rightScale);
      ctx.translate(-rightAnchorX, -rightAnchorY);
      const maxRightCol = w - rightPad;
      const btnW = Math.min(560, Math.max(320, maxRightCol - panelX));

      ctx.fillStyle = "#0f0f12";
      let titlePx = 38;
      const titleText = "WOMEN'S DENIM OVERALL";
      const titleMaxW = maxRightCol - panelX;
      for (let guard = 0; guard < 18; guard += 1) {
        ctx.font = `900 ${titlePx}px Arial`;
        if (ctx.measureText(titleText).width <= titleMaxW || titlePx <= 22) {
          break;
        }
        titlePx -= 1;
      }
      ctx.fillText(titleText, panelX, 170);

      ctx.font = "700 40px Arial";
      ctx.fillText("$65.00 USD", panelX, 250);

      ctx.fillStyle = "#4a4a4a";
      ctx.font = "400 28px Arial";
      ctx.fillText("Classic denim overall with", panelX, 312);
      ctx.fillText("multiple pockets.", panelX, 350);

      // Buttons (all rows share width btnW ≤ canvas)
      const tryPress = Math.max(0, Math.min(1, tryOnPress));
      const widgetP = Math.max(0, Math.min(1, widgetReveal));
      const processingP = Math.max(0, Math.min(1, widgetProcessing));
      const resultP = Math.max(0, Math.min(1, widgetResult));
      const tryY = 392;
      const tryPressedYOffset = tryPress * 2;
      const tryDarken = Math.round(tryPress * 28);
      const tryBase = 6 - tryDarken;
      const tryColor = `rgb(${tryBase}, ${tryBase}, ${tryBase})`;
      const tryOpacity = 1 - widgetP;
      if (tryOpacity > 0.01) {
        ctx.save();
        ctx.globalAlpha = tryOpacity;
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
        const tryLabel = "TRY IT ON";
        const tryTw = ctx.measureText(tryLabel).width;
        ctx.fillText(tryLabel, panelX + (btnW - tryTw) / 2, tryY + 46 + tryPressedYOffset);
        ctx.restore();
      }

      const qtyY = 482;
      const qtyW = 140;
      const rowGap = 10;
      const panelYForLayout = tryY + 2 - (1 - widgetP) * 18;
      // Expand by processing stage (already finished before result), so result photo appears on stable geometry.
      const panelExpandP = processingP;
      const panelHForLayout = 560 + panelExpandP * 460;
      const stackedControlsY = panelYForLayout + panelHForLayout + 12;
      const controlsY = interpolate(widgetP, [0, 1], [qtyY, stackedControlsY], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (true) {
        ctx.save();
        ctx.globalAlpha = 1;

        ctx.fillStyle = "#f8f8f8";
        ctx.fillRect(panelX, controlsY, qtyW, 74);
        ctx.strokeStyle = "#d8d8d8";
        ctx.lineWidth = 2;
        ctx.strokeRect(panelX, controlsY, qtyW, 74);
        ctx.fillStyle = "#191919";
        ctx.font = "400 30px Arial";
        ctx.fillText("-", panelX + 24, controlsY + 46);
        ctx.fillText("1", panelX + 64, controlsY + 46);
        ctx.fillText("+", panelX + 102, controlsY + 46);

        const addRect = { x: panelX + qtyW + rowGap, w: btnW - qtyW - rowGap };
        ctx.fillStyle = "#b52828";
        ctx.fillRect(addRect.x, controlsY, addRect.w, 74);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 22px Arial";
        const addLabel = "ADD TO CART";
        const addTw = ctx.measureText(addLabel).width;
        ctx.fillText(addLabel, addRect.x + (addRect.w - addTw) / 2, controlsY + 46);

        ctx.fillStyle = "#b52828";
        ctx.fillRect(panelX, controlsY + 84, btnW, 74);
        ctx.fillStyle = "#ffffff";
        const buyLabel = "BUY IT NOW";
        const buyTw = ctx.measureText(buyLabel).width;
        ctx.fillText(buyLabel, panelX + (btnW - buyTw) / 2, controlsY + 131);
        ctx.restore();
      }

      // Widget reveal (matches vyon-widget upload state)
      if (widgetP > 0.01) {
        const panelY = panelYForLayout;
        const panelH = panelHForLayout;
        const panelR = 32;
        const centerText = (text: string, y: number) => {
          const m = ctx.measureText(text);
          ctx.fillText(text, panelX + btnW / 2 - m.width / 2, y);
        };
        ctx.save();
        ctx.globalAlpha = widgetP;

        // panel shell (spec: rounded 32 + layered soft shadow)
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.13)";
        ctx.shadowBlur = 48;
        ctx.shadowOffsetY = 12;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(panelX + panelR, panelY);
        ctx.arcTo(panelX + btnW, panelY, panelX + btnW, panelY + panelH, panelR);
        ctx.arcTo(panelX + btnW, panelY + panelH, panelX, panelY + panelH, panelR);
        ctx.arcTo(panelX, panelY + panelH, panelX, panelY, panelR);
        ctx.arcTo(panelX, panelY, panelX + btnW, panelY, panelR);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.06)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(panelX + panelR, panelY);
        ctx.arcTo(panelX + btnW, panelY, panelX + btnW, panelY + panelH, panelR);
        ctx.arcTo(panelX + btnW, panelY + panelH, panelX, panelY + panelH, panelR);
        ctx.arcTo(panelX, panelY + panelH, panelX, panelY, panelR);
        ctx.arcTo(panelX, panelY, panelX + btnW, panelY, panelR);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = "#e0e0e0";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // header
        ctx.fillStyle = "#000000";
        ctx.font = "700 27px Inter, Arial, sans-serif";
        ctx.fillText("TRY IT ON", panelX + 38, panelY + 62);
        ctx.fillStyle = "#707070";
        ctx.font = "700 13px Inter, Arial, sans-serif";
        ctx.fillText("WOMEN'S DENIM OVERALL", panelX + 38, panelY + 96);
        ctx.fillStyle = "#8d8d8d";
        ctx.font = "400 23px Inter, Arial, sans-serif";
        ctx.fillText("×", panelX + btnW - 52, panelY + 62);

        // upload zone / processing zone
        const zoneX = panelX + 38;
        const zoneY = panelY + 112;
        const zoneW = btnW - 76;
        const zoneH = 312;
        const uploadOpacity = 1 - processingP;
        if (uploadOpacity > 0.01) {
          ctx.save();
          ctx.globalAlpha = uploadOpacity;
          ctx.strokeStyle = "#e0e0e0";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([10, 8]);
          const zr = 28;
          ctx.beginPath();
          ctx.moveTo(zoneX + zr, zoneY);
          ctx.arcTo(zoneX + zoneW, zoneY, zoneX + zoneW, zoneY + zoneH, zr);
          ctx.arcTo(zoneX + zoneW, zoneY + zoneH, zoneX, zoneY + zoneH, zr);
          ctx.arcTo(zoneX, zoneY + zoneH, zoneX, zoneY, zr);
          ctx.arcTo(zoneX, zoneY, zoneX + zoneW, zoneY, zr);
          ctx.closePath();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = "#f8f8f8";
          ctx.beginPath();
          ctx.arc(zoneX + zoneW / 2, zoneY + 90, 36, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 2.2;
          ctx.stroke();
          const iconCx = zoneX + zoneW / 2;
          const iconCy = zoneY + 90;
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.arc(iconCx, iconCy - 10, 4.4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(iconCx, iconCy - 5);
          ctx.lineTo(iconCx, iconCy + 8);
          ctx.moveTo(iconCx - 6.5, iconCy + 0.5);
          ctx.lineTo(iconCx + 6.5, iconCy + 0.5);
          ctx.moveTo(iconCx, iconCy + 8);
          ctx.lineTo(iconCx - 5.5, iconCy + 16);
          ctx.moveTo(iconCx, iconCy + 8);
          ctx.lineTo(iconCx + 5.5, iconCy + 16);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(iconCx + 20, iconCy + 18, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#cfcfcf";
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = "#000000";
          ctx.fillRect(iconCx + 16, iconCy + 16, 8, 5);
          ctx.fillRect(iconCx + 17.5, iconCy + 14, 3, 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(iconCx + 18, iconCy + 17, 2.4, 2.4);

          ctx.fillStyle = "#000000";
          ctx.font = "700 17px Inter, Arial, sans-serif";
          centerText("UPLOAD FULL-LENGTH PHOTO", zoneY + 202);
          ctx.fillStyle = "#a0a0a0";
          ctx.font = "500 15px Inter, Arial, sans-serif";
          centerText("JPG, PNG - up to 10MB", zoneY + 238);

          const pillW = 170;
          const pillH = 44;
          const pillX = zoneX + (zoneW - pillW) / 2;
          const pillY = zoneY + 258;
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pillX + 22, pillY);
          ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + pillH, 22);
          ctx.arcTo(pillX + pillW, pillY + pillH, pillX, pillY + pillH, 22);
          ctx.arcTo(pillX, pillY + pillH, pillX, pillY, 22);
          ctx.arcTo(pillX, pillY, pillX + pillW, pillY, 22);
          ctx.closePath();
          ctx.stroke();
          ctx.fillStyle = "#000000";
          ctx.font = "700 13px Inter, Arial, sans-serif";
          centerText("SELECT FILE", pillY + 30);

          ctx.fillStyle = "#a0a0a0";
          ctx.font = "700 12px Inter, Arial, sans-serif";
          centerText("UPLOAD RECOMMENDATIONS", panelY + 468);
          centerText("CANCEL", panelY + 510);
          ctx.restore();
        }

        if (processingP > 0.01) {
          ctx.save();
          ctx.globalAlpha = processingP;
          // Processing/result area should stretch almost to footer with rounded bottom corners.
          const procY = zoneY;
          const procTargetBottom = panelY + panelH - 48;
          const procTargetH = Math.max(zoneH, procTargetBottom - procY);
          const procH = interpolate(processingP, [0, 1], [zoneH, procTargetH], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          ctx.fillStyle = "#f8f8f8";
          const procR = 28;
          ctx.beginPath();
          ctx.moveTo(zoneX + procR, procY);
          ctx.arcTo(zoneX + zoneW, procY, zoneX + zoneW, procY + procH, procR);
          ctx.arcTo(zoneX + zoneW, procY + procH, zoneX, procY + procH, procR);
          ctx.arcTo(zoneX, procY + procH, zoneX, procY, procR);
          ctx.arcTo(zoneX, procY, zoneX + zoneW, procY, procR);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#f0f0f0";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          const processingOpacity = 1 - resultP;
          if (processingOpacity > 0.01) {
            ctx.save();
            ctx.globalAlpha = processingOpacity;
            const procCx = zoneX + zoneW / 2;
            const procCy = procY + procH * 0.34;
            const spinnerR = 28;
            // Static status mark (no motion).
            ctx.strokeStyle = "#dfdfdf";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(procCx, procCy, spinnerR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = "#111111";
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.arc(procCx, procCy, spinnerR, Math.PI * 0.2, Math.PI * 1.12);
            ctx.stroke();

            ctx.strokeStyle = "rgba(0,0,0,0.26)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(procCx, procCy, spinnerR - 6, Math.PI * 1.35, Math.PI * 1.92);
            ctx.stroke();

            ctx.fillStyle = "#000000";
            ctx.font = "500 15px Inter, Arial, sans-serif";
            centerText("Processing your style...", procCy + 64);
            ctx.fillStyle = "#707070";
            ctx.font = "400 11px Inter, Arial, sans-serif";
            centerText("Our AI is tailoring the look for you", procCy + 88);

            // shimmer/progress line
            ctx.fillStyle = "#e0e0e0";
            ctx.fillRect(zoneX, procY + procH - 4, zoneW, 4);
            const shimmerW = zoneW * 0.26;
            const shimmerX = zoneX + ((frame * 14) % (zoneW + shimmerW)) - shimmerW;
            const grad = ctx.createLinearGradient(shimmerX, 0, shimmerX + shimmerW, 0);
            grad.addColorStop(0, "rgba(0,0,0,0)");
            grad.addColorStop(0.5, "rgba(0,0,0,0.28)");
            grad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(zoneX, procY + procH - 4, zoneW, 4);
            ctx.restore();
          }

          if (resultP > 0.01 && resultImg) {
            ctx.save();
            ctx.globalAlpha = resultP;
            // Result image fills internal block by width.
            const imageAreaX = zoneX + 6;
            const imageAreaY = procY + 8;
            const imageAreaW = zoneW - 12;
            const imageAreaH = procH - 16;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(imageAreaX, imageAreaY, imageAreaW, imageAreaH);

            // Spec behavior: object-fit: contain (no crop) inside rounded frame.
            const imgW = Math.max(1, resultImg.width);
            const imgH = Math.max(1, resultImg.height);
            const fitScale = Math.min(imageAreaW / imgW, imageAreaH / imgH);
            const drawW = imgW * fitScale;
            const drawH = imgH * fitScale;
            const drawX = imageAreaX + (imageAreaW - drawW) / 2;
            const drawY = imageAreaY + (imageAreaH - drawH) / 2;
            // Clip image to rounded rectangle.
            const imageRadius = 20;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(imageAreaX + imageRadius, imageAreaY);
            ctx.arcTo(imageAreaX + imageAreaW, imageAreaY, imageAreaX + imageAreaW, imageAreaY + imageAreaH, imageRadius);
            ctx.arcTo(imageAreaX + imageAreaW, imageAreaY + imageAreaH, imageAreaX, imageAreaY + imageAreaH, imageRadius);
            ctx.arcTo(imageAreaX, imageAreaY + imageAreaH, imageAreaX, imageAreaY, imageRadius);
            ctx.arcTo(imageAreaX, imageAreaY, imageAreaX + imageAreaW, imageAreaY, imageRadius);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(resultImg, drawX, drawY, drawW, drawH);
            ctx.restore();

            // Side bottom shadows under photo.
            const shadowY = imageAreaY + imageAreaH - 8;
            const leftGrad = ctx.createRadialGradient(drawX + 18, shadowY, 0, drawX + 18, shadowY, 22);
            leftGrad.addColorStop(0, "rgba(0,0,0,0.22)");
            leftGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = leftGrad;
            ctx.fillRect(drawX - 8, shadowY - 12, 52, 28);
            const rightGrad = ctx.createRadialGradient(drawX + drawW - 18, shadowY, 0, drawX + drawW - 18, shadowY, 22);
            rightGrad.addColorStop(0, "rgba(0,0,0,0.22)");
            rightGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = rightGrad;
            ctx.fillRect(drawX + drawW - 44, shadowY - 12, 52, 28);
            ctx.restore();
          }
          ctx.restore();
        }

        // footer line + text
        ctx.strokeStyle = "#f0f0f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(panelX, panelY + panelH - 40);
        ctx.lineTo(panelX + btnW, panelY + panelH - 40);
        ctx.stroke();
        ctx.fillStyle = "#f8f8f8";
        ctx.fillRect(panelX + 1, panelY + panelH - 40, btnW - 2, 39);
        ctx.fillStyle = "#a0a0a0";
        ctx.font = "700 6px Inter, Arial, sans-serif";
        centerText("POWERED BY KETLY AI - PRIVATE & SECURE", panelY + panelH - 15);
        ctx.restore();
      }

      ctx.restore();
      pageTexture.needsUpdate = true;
    },
    [canvas, pageTexture]
  );

  React.useEffect(() => {
    let mounted = true;
    const img = new Image();
    const tryLoad = (src: string, onFail?: () => void) => {
      img.onload = () => {
        if (!mounted) return;
        loadedProductImageRef.current = img;
        drawPage(img, loadedResultImageRef.current, 0, 0, 0, 0);
      };
      img.onerror = () => {
        if (!mounted) return;
        if (onFail) {
          onFail();
          return;
        }
        loadedProductImageRef.current = null;
        drawPage(null, loadedResultImageRef.current, 0, 0, 0, 0);
      };
      img.src = src;
    };
    tryLoad(productImageSrcPrimary, () => tryLoad(productImageSrcFallback));
    drawPage(null, loadedResultImageRef.current, 0, 0, 0, 0);
    return () => {
      mounted = false;
    };
  }, [drawPage, productImageSrcPrimary, productImageSrcFallback]);

  React.useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.onload = () => {
      if (!mounted) return;
      loadedResultImageRef.current = img;
    };
    img.onerror = () => {
      if (!mounted) return;
      loadedResultImageRef.current = null;
    };
    img.src = resultImageSrc;
    return () => {
      mounted = false;
    };
  }, [resultImageSrc]);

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
  const clickPulseDuration = 14;
  const clickPulseValue = clickPulse(frame, clickAtVideoFrame, clickPulseDuration);
  const clickCircleVisible = frame <= clickAtVideoFrame + clickPulseDuration;
  const widgetReveal = widgetRevealGlobalP;
  const widgetProcessing = interpolate(frame, [109, 123], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Global ~452 maps to local BrowserScene frame ~182 (scene starts at 270).
  const widgetResult = interpolate(frame, [182, 194], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  React.useEffect(() => {
    drawPage(
      loadedProductImageRef.current,
      loadedResultImageRef.current,
      clickPulseValue,
      widgetReveal,
      widgetProcessing,
      widgetResult
    );
  }, [drawPage, clickPulseValue, widgetReveal, widgetProcessing, widgetResult]);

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

