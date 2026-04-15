import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackground } from "../components/SceneBackground";
import { DESIGN_CANVAS_H, DESIGN_CANVAS_W } from "../designCanvas";

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242,240,233,0.95)";
/** “Sell Looks …” under base circle + Base item pill */
const Z_TITLE = 8;
const Z_BASE_STACK = 22;

/** Local frame when Complete Looks scatter exit begins — Composition ties ROI start to this. */
/** Local frame when exit motion begins; global = 533 + this (= 773). */
export const COMPLETE_LOOKS_EXIT_START_LOCAL = 240;

// ── Particle that travels along a line ──────────────────────────────────────
const EnergyParticle: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  opacity: number;
  size?: number;
}> = ({ x1, y1, x2, y2, progress, opacity, size = 5 }) => {
  const px = x1 + (x2 - x1) * progress;
  const py = y1 + (y2 - y1) * progress;
  return (
    <div
      style={{
        position: "absolute",
        left: px - size / 2,
        top: py - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        background: GOLD,
        boxShadow: `0 0 ${size * 2}px rgba(191,161,95,0.8), 0 0 ${size * 4}px rgba(191,161,95,0.3)`,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

// ── Circle card ─────────────────────────────────────────────────────────────
type CircleCardProps = {
  src: string;
  size: number;
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  border?: string;
  glow?: string;
  blur?: number;
  /** Exit scatter (handoff): offsets in px × unit `scatterAmt` */
  scatterDx?: number;
  scatterDy?: number;
  scatterR?: number;
  scatterAmt?: number;
  zIndex?: number;
};

const CircleCard: React.FC<CircleCardProps> = ({
  src,
  size,
  x,
  y,
  scale = 1,
  opacity = 1,
  border = "rgba(255,255,255,0.14)",
  glow = "0 0 0 rgba(0,0,0,0)",
  blur = 0,
  scatterDx = 0,
  scatterDy = 0,
  scatterR = 0,
  scatterAmt = 0,
  zIndex,
}) => {
  const ox = scatterDx * scatterAmt;
  const oy = scatterDy * scatterAmt;
  const rot = scatterR * scatterAmt;
  return (
  <div
    style={{
      position: "absolute",
      left: x - size / 2 + ox,
      top: y - size / 2 + oy,
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      border: `1.5px solid ${border}`,
      transform: `rotate(${rot}deg) scale(${scale})`,
      opacity,
      boxShadow: glow,
      filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      zIndex,
    }}
  >
    <Img
      src={staticFile(src)}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  </div>
  );
};

// ── Perimeter flow ring ─────────────────────────────────────────────────────
const PerimeterFlow: React.FC<{
  x: number;
  y: number;
  size: number;
  opacity: number;
  rotationDeg: number;
  trailScale?: number;
  scatterDx?: number;
  scatterDy?: number;
  scatterAmt?: number;
  zIndex?: number;
}> = ({ x, y, size, opacity, rotationDeg, trailScale = 1, scatterDx = 0, scatterDy = 0, scatterAmt = 0, zIndex }) => {
  const ox = scatterDx * scatterAmt;
  const oy = scatterDy * scatterAmt;
  const ringSize = size + 10;
  const radius = ringSize / 2 - 3;
  const a = (rotationDeg * Math.PI) / 180;
  const ax = x + ox + Math.cos(a) * radius;
  const ay = y + oy + Math.sin(a) * radius;
  const tangentDeg = rotationDeg + 90;
  const trailW = 56 * trailScale;
  const trailH = 10 * trailScale;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - ringSize / 2 + ox,
          top: y - ringSize / 2 + oy,
          width: ringSize,
          height: ringSize,
          borderRadius: "50%",
          border: "2.8px solid rgba(191,161,95,0.52)",
          opacity,
          boxShadow: "0 0 10px rgba(191,161,95,0.38)",
          pointerEvents: "none",
          zIndex,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: ax - trailW / 2,
          top: ay - trailH / 2,
          width: trailW,
          height: trailH,
          borderRadius: 999,
          opacity: opacity * 0.65,
          transform: `rotate(${tangentDeg}deg)`,
          transformOrigin: "50% 50%",
          background:
            "linear-gradient(90deg, rgba(191,161,95,0.00) 0%, rgba(191,161,95,0.06) 16%, rgba(191,161,95,0.30) 44%, rgba(191,161,95,0.70) 76%, rgba(191,161,95,0.95) 100%)",
          filter: "blur(2.5px)",
          boxShadow: "0 0 12px rgba(191,161,95,0.42)",
          pointerEvents: "none",
          zIndex,
        }}
      />
    </>
  );
};

/** Modern price chip under circles — glass + tabular figures, same palette */
const CirclePriceChip: React.FC<{
  left: number;
  top: number;
  price: string;
  opacity: number;
  size: "lg" | "sm";
  scatterDx?: number;
  scatterDy?: number;
  scatterR?: number;
  scatterAmt?: number;
  zIndex?: number;
}> = ({ left, top, price, opacity, size, scatterDx = 0, scatterDy = 0, scatterAmt = 0, zIndex = 12 }) => {
  const ox = scatterDx * scatterAmt;
  const oy = scatterDy * scatterAmt;
  const fs = size === "lg" ? 30 : 21;
  const pad = size === "lg" ? "11px 20px" : "8px 14px";
  const rad = size === "lg" ? 16 : 12;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translate(calc(-50% + ${ox}px), ${oy}px)`,
        opacity,
        pointerEvents: "none",
        zIndex,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: pad,
          borderRadius: rad,
          background: "linear-gradient(165deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 50%, rgba(0,0,0,0.12) 100%)",
          border: "1px solid rgba(191,161,95,0.32)",
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.04) inset, 0 10px 40px rgba(0,0,0,0.45), 0 2px 12px rgba(191,161,95,0.08)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <span
          style={{
            fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            fontSize: fs,
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.04em",
            color: "rgba(242,240,233,0.96)",
            lineHeight: 1,
          }}
        >
          {price}
        </span>
      </div>
    </div>
  );
};

const SECTION_PILL_STYLE: React.CSSProperties = {
  position: "absolute",
  transform: "translateX(-50%)",
  padding: "13px 30px",
  borderRadius: 999,
  border: "1.5px solid rgba(191,161,95,0.42)",
  color: "rgba(242,240,233,0.94)",
  fontSize: 15,
  fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
  fontWeight: 600,
  letterSpacing: "0.11em",
  textTransform: "uppercase",
  background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.22) 100%)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  boxShadow: "0 0 0 1px rgba(255,255,255,0.06) inset, 0 10px 32px rgba(0,0,0,0.4)",
  textAlign: "center",
  whiteSpace: "nowrap",
  lineHeight: 1.15,
  zIndex: 16,
};

/** Total Value under final circle — same glass language as price chips */
const TotalValueGlass: React.FC<{
  centerX: number;
  top: number;
  value: number;
  opacity: number;
  flash: number;
  /** 1…1.1: layout + font growth (no transform scale — smoother with glass blur) */
  plaqueScale?: number;
  /** Exit: px × scatterAmt (one shared spring); portrait uses vertical scatterDy */
  scatterDx?: number;
  scatterDy?: number;
  scatterR?: number;
  scatterAmt?: number;
}> = ({
  centerX,
  top,
  value,
  opacity,
  flash,
  plaqueScale = 1,
  scatterDx = 0,
  scatterDy = 0,
  scatterAmt = 0,
}) => {
  const s = plaqueScale;
  /** Grow via layout + font size, not transform — avoids raster stepping with backdrop-filter */
  const padT = 12 * s;
  const padX = 28 * s;
  const padB = 14 * s;
  const r = 20 * s;
  const labelPx = 11 * s;
  const pricePx = 44 * s;
  const gap = 8 * s;
  const ox = scatterDx * scatterAmt;
  const oy = scatterDy * scatterAmt;
  return (
    <div
      style={{
        position: "absolute",
        left: centerX,
        top,
        transform: `translate(calc(-50% + ${ox}px), ${oy}px)`,
        transformOrigin: "50% 50%",
        opacity,
        pointerEvents: "none",
        maxWidth: 400 * s,
        textAlign: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: `${padT}px ${padX}px ${padB}px`,
          borderRadius: r,
          background: "linear-gradient(165deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 50%, rgba(0,0,0,0.12) 100%)",
          border: "1px solid rgba(191,161,95,0.32)",
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.04) inset, 0 10px 40px rgba(0,0,0,0.45), 0 2px 12px rgba(191,161,95,0.08)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          WebkitFontSmoothing: "antialiased",
          textRendering: "geometricPrecision",
        }}
      >
        <div
          style={{
            fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            fontSize: labelPx,
            fontWeight: 600,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(242,240,233,0.52)",
            lineHeight: 1.2,
          }}
        >
          Total value
        </div>
        <div
          style={{
            marginTop: gap,
            fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            fontSize: pricePx,
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.04em",
            lineHeight: 1,
            color: "rgba(242,240,233,0.96)",
            textShadow: `0 0 ${18 + flash * 16}px rgba(191,161,95,${0.25 + flash * 0.35})`,
          }}
        >
          ${Math.round(value)}
        </div>
      </div>
    </div>
  );
};

// ── Main scene ──────────────────────────────────────────────────────────────
export const CompleteLooksScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  /**
   * Layout must use the design box (720×1280). The composition is 1080×1920 with this scene inside a
   * scaled `DESIGN_CANVAS_*` wrapper — `useVideoConfig()` still reports the outer size, which breaks
   * centering and makes circles clip / look like “narrow” arcs.
   */
  const W = DESIGN_CANVAS_W;
  const H = DESIGN_CANVAS_H;
  const cx = W * 0.5;
  const cy = H * 0.5;
  /** Headline / upsell: tuned to fit 720px-wide safe area */
  const titleFontSize = Math.min(50, Math.max(36, Math.round(W * 0.068)));
  const upsellFontSize = Math.min(40, Math.max(30, Math.round(W * 0.054)));

  // ── Handoff title only (browser exit ↔ text): one shared spring, soft stagger — rest of scene unchanged
  const titleSpringCfg = { damping: 24, stiffness: 170, mass: 1 } as const;
  const lineA = spring({ frame: Math.min(frame, 48), fps, config: titleSpringCfg });
  const lineB = spring({ frame: Math.max(0, frame - 5), fps, config: titleSpringCfg });
  const lineC = spring({ frame: Math.max(0, frame - 10), fps, config: titleSpringCfg });
  const lineD = spring({ frame: Math.max(0, frame - 15), fps, config: titleSpringCfg });

  const titleLift = (sp: number) =>
    interpolate(sp, [0, 1], [18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleFade = (sp: number) =>
    interpolate(sp, [0, 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleBlur = (sp: number) =>
    interpolate(sp, [0, 0.5], [5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleScale = (sp: number) =>
    interpolate(sp, [0, 1], [0.98, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const titleReady = interpolate(frame, [32, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const sceneStart = 43;
  /** Soft scene-in: slight rise + opacity (no two-step jerk) */
  const titleSceneIn = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleSceneInY = interpolate(titleSceneIn, [0, 1], [20, 0]);
  const titleSceneInOp = interpolate(titleSceneIn, [0, 1], [0.82, 1]);
  /** With first circle: title moves up and holds (park band below top safe area) */
  const titlePark = interpolate(frame, [sceneStart + 2, sceneStart + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  /** With baseMoveUp: title exits left (not further up) */
  const titleExitLeft = interpolate(frame, [sceneStart + 25, sceneStart + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  /** Composition ~23s: 510 + 180 = 690 → local frame 180 = sceneStart + 137 */
  const UPSELL_START = sceneStart + 137;
  const upsellW1 = spring({
    frame: Math.max(0, frame - UPSELL_START),
    fps,
    config: { damping: 16, stiffness: 108, mass: 0.78 },
  });
  const upsellW2 = spring({
    frame: Math.max(0, frame - UPSELL_START - 12),
    fps,
    config: { damping: 15, stiffness: 132, mass: 0.62 },
  });
  const uUps1 = Math.min(Math.max(upsellW1, 0), 1);
  const uUps2 = Math.min(Math.max(upsellW2, 0), 1);
  /** Line: later start, back easing (snap + tiny overshoot), then shimmer uses raw t */
  const uUpsLineRaw = interpolate(frame, [UPSELL_START + 11, UPSELL_START + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.35)),
  });
  const uUpsLine = Math.min(uUpsLineRaw, 1);
  /** Upsell underline: same gold gradient as TextScene, no laser — spring in + smooth widen / narrow (breath) */
  const upsellDividerScale = spring({
    frame: Math.max(0, frame - (UPSELL_START + 11)),
    fps,
    config: { damping: 20, mass: 0.55, stiffness: 80 },
  });
  const upsellLineBreathScale = 1 + 0.16 * uUpsLine * Math.sin(t * 3.1);

  // ── Circle choreography ───────────────────────────────────────────────────
  const baseEnter = interpolate(frame, [sceneStart + 2, sceneStart + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  /** Base eases up to upper band — starts after title is gone (see TITLE_EXIT_UP_END). */
  const baseMoveUp = interpolate(frame, [sceneStart + 25, sceneStart + 43], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.35)),
  });
  const aiBadgeIn = interpolate(frame, [sceneStart + 34, sceneStart + 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rec1In = interpolate(frame, [sceneStart + 42, sceneStart + 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });
  const rec2In = interpolate(frame, [sceneStart + 48, sceneStart + 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });

  // ── Assembly + merge ──────────────────────────────────────────────────────
  const assembleProgress = interpolate(frame, [sceneStart + 90, sceneStart + 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const shockwave = interpolate(frame, [sceneStart + 108, sceneStart + 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const shockFade = interpolate(frame, [sceneStart + 116, sceneStart + 132], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shockwave2 = interpolate(frame, [sceneStart + 112, sceneStart + 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const shockFade2 = interpolate(frame, [sceneStart + 120, sceneStart + 136], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const mergeFlash = interpolate(frame, [sceneStart + 106, sceneStart + 112, sceneStart + 126], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const finalReveal = interpolate(frame, [sceneStart + 114, sceneStart + 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── Odometer counter ──────────────────────────────────────────────────────
  const counterRaw = interpolate(frame, [sceneStart + 126, sceneStart + 158], [75, 290], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const counterFlash = interpolate(frame, [sceneStart + 155, sceneStart + 160, sceneStart + 172], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /** Total value plaque: smooth ease over lifetime on screen (local frame 259 = end) */
  const totalPlaqueScale = interpolate(frame, [sceneStart + 130, 259], [1, 1.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  /** Gold ring around final look: gentle breathe */
  const finalRingPulse = 1 + 0.045 * Math.sin(t * 2.65);
  const finalRingGlow = 22 + 14 * (0.5 + 0.5 * Math.sin(t * 2.65));

  // ── Positions: base (shirt) smaller + upper band; rec1 & rec2 bottom row → merge to cFinal ──
  const cFinal = { x: cx, y: cy - H * 0.032 };
  const FINAL_DIAM = Math.round(W * 0.39);
  /** Upsell block: below top band, slightly above 4th (final) circle */
  const upsellBlockTop = Math.round(cFinal.y - FINAL_DIAM / 2 - 78);
  const BASE_DIAM = Math.round(W * 0.38);
  const R_BASE = BASE_DIAM / 2;
  const REC_DIAM = Math.round(W * 0.275);
  const R_REC = REC_DIAM / 2;
  const BOTTOM_ROW_Y = H * 0.735;
  const REC_PAIR_OFFSET = Math.min(Math.round(W * 0.21), Math.round(cx - R_REC - 20));
  const cRec1 = { x: cx - REC_PAIR_OFFSET, y: BOTTOM_ROW_Y };
  const cRec2 = { x: cx + REC_PAIR_OFFSET, y: BOTTOM_ROW_Y };
  const C_BASE_TARGET_Y = H * 0.265;

  const ENTER_FROM_BELOW = Math.round(H * 0.2);

  const PRICE_GAP = 11;
  /** “Base item” sits clearly above the circle rim */
  const PILL_ABOVE_BASE = Math.round(H * 0.128);
  const REC1_RING_OUTER_TOP = Math.round(R_REC + 12);
  const SECTION_PILL_H = 58;
  const PILL_ABOVE_RING = 14;

  const rec1X = interpolate(assembleProgress, [0, 1], [cRec1.x, cFinal.x]);
  const rec1Y = interpolate(assembleProgress, [0, 1], [cRec1.y, cFinal.y]);
  const rec2X = interpolate(assembleProgress, [0, 1], [cRec2.x, cFinal.x]);
  const rec2Y = interpolate(assembleProgress, [0, 1], [cRec2.y, cFinal.y]);

  const preFinalOpacity = interpolate(frame, [sceneStart + 106, sceneStart + 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rec1CircleX = interpolate(rec1In, [0, 1], [cx, rec1X]);
  const rec1CircleY = interpolate(rec1In, [0, 1], [cRec1.y + ENTER_FROM_BELOW, rec1Y]);
  const rec2CircleX = interpolate(rec2In, [0, 1], [cx, rec2X]);
  const rec2CircleY = interpolate(rec2In, [0, 1], [cRec2.y + ENTER_FROM_BELOW, rec2Y]);

  /** Upper rest position, then base travels down into merge like rec circles */
  const baseYAfterMove = interpolate(baseMoveUp, [0, 1], [cy, C_BASE_TARGET_Y]);
  const baseCircleX = interpolate(assembleProgress, [0, 1], [cx, cFinal.x]);
  const baseCircleY = interpolate(assembleProgress, [0, 1], [baseYAfterMove, cFinal.y]);
  const baseCircleOpacity = preFinalOpacity * titleReady * baseEnter;

  const baseSectionPillTop = baseCircleY - PILL_ABOVE_BASE;
  const vyonSectionPillTop =
    Math.min(rec1CircleY, rec2CircleY) - REC1_RING_OUTER_TOP - PILL_ABOVE_RING - SECTION_PILL_H;
  const basePriceTop = baseCircleY + R_BASE + PRICE_GAP;
  const rec1PriceTop = rec1CircleY + R_REC + PRICE_GAP;
  const rec2PriceTop = rec2CircleY + R_REC + PRICE_GAP;

  const assembleBlur = assembleProgress * 6;
  const particlesVisible = rec1In > 0.8 && preFinalOpacity > 0.1;

  const baseBottomY = baseCircleY + R_BASE;
  /** Single vertical spine: base bottom → just above VYON pill (no horizontal crossbar) */
  const lineEndY = vyonSectionPillTop - 6;
  const lineGrow = interpolate(
    frame,
    [sceneStart + 40, sceneStart + 58],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
  );
  const lineVLen = Math.max(0, lineEndY - baseBottomY);
  const lineConnHeight = lineGrow * lineVLen;
  const linePlusY = lineVLen > 0 ? (baseBottomY + lineEndY) / 2 : baseBottomY + 40;

  /** Handoff: soft spring + 1-frame stagger (motion-design: damping↑ stiffness↓ = slower, readable travel) */
  const EXIT_START = COMPLETE_LOOKS_EXIT_START_LOCAL;
  const exitFrm = Math.max(0, frame - EXIT_START);
  const EXIT_SPRING_CFG = { damping: 20, stiffness: 42, mass: 1.14 } as const;
  const exitAmt = (delayFrames: number) =>
    spring({
      frame: Math.max(0, exitFrm - delayFrames),
      fps,
      config: EXIT_SPRING_CFG,
    });
  /** Staggered progress 0…~1 (slight overshoot ok — keeps spring “alive”) */
  const eU = exitAmt(0);
  const eLine = exitAmt(1);
  const eConn = exitAmt(2);
  const eBase = exitAmt(3);
  const eRec1 = exitAmt(4);
  const eRec2 = exitAmt(5);
  const eFinal = exitAmt(6);
  const ePrice1 = exitAmt(7);
  const ePrice2 = exitAmt(8);
  const ePrice3 = exitAmt(9);
  const eTotal = exitAmt(10);
  /** Exit travel — portrait: mostly upward (design px) */
  const OFF = Math.max(W, H) * 0.72;
  const totalValueOffsetY = Math.round(H * 0.131);
  const mergeFlashD = Math.round(FINAL_DIAM * 1.42);
  const shockRingD1 = Math.round(FINAL_DIAM * 1.14);
  const shockRingD2 = Math.round(FINAL_DIAM * 0.87);
  const goldRingD = FINAL_DIAM + 28;

  const titleShiftY = titleSceneInY - H * 0.21 * titlePark;
  const titleExitX = -W * 0.56 * titleExitLeft;
  const titleOpacity = titleSceneInOp * (1 - titleExitLeft);

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />
      <div>
      {/* ── Title: soft in → park up with base circle → exit left when base rides up ── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          zIndex: Z_TITLE,
          pointerEvents: "none",
          opacity: titleOpacity,
          filter: titleExitLeft > 0.02 ? `blur(${5 * titleExitLeft}px)` : undefined,
          transform: `translate(calc(-50% + ${titleExitX}px), -50%) translateY(${titleShiftY}px) scale(${0.985 + 0.015 * titleSceneIn - 0.07 * titleExitLeft})`,
          transformOrigin: "50% 50%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          letterSpacing: "-0.2px",
          fontFamily: "Manrope, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          maxWidth: W - 32,
          boxSizing: "border-box",
          padding: "0 20px",
        }}
      >
        <div
          style={{
            fontSize: titleFontSize,
            color: CREAM,
            lineHeight: 1,
            fontWeight: 300,
            whiteSpace: "nowrap",
            transform: `translateY(${titleLift(lineA)}px) scale(${titleScale(lineA)})`,
            opacity: titleFade(lineA),
            filter: titleBlur(lineA) > 0.15 ? `blur(${titleBlur(lineA)}px)` : undefined,
          }}
        >
          Sell{"\u00A0"}Looks
        </div>
        <div
          style={{
            fontSize: titleFontSize,
            color: GOLD,
            lineHeight: 1,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: 10,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineB)}px) scale(${titleScale(lineB)})`, opacity: titleFade(lineB), filter: titleBlur(lineB) > 0.15 ? `blur(${titleBlur(lineB)}px)` : undefined }}>Not</span>
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineC)}px) scale(${titleScale(lineC)})`, opacity: titleFade(lineC), filter: titleBlur(lineC) > 0.15 ? `blur(${titleBlur(lineC)}px)` : undefined }}>just</span>
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineD)}px) scale(${titleScale(lineD)})`, opacity: titleFade(lineD), filter: titleBlur(lineD) > 0.15 ? `blur(${titleBlur(lineD)}px)` : undefined }}>items</span>
        </div>
      </div>

      {/* ── Upsell on Autopilot — centered; exit upward with staggered springs (9:16) ── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: upsellBlockTop,
          zIndex: 24,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: "translateX(-50%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            letterSpacing: "-0.2px",
            fontFamily: "Manrope, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            whiteSpace: "nowrap",
            willChange: "transform",
            transform: `translateY(${-OFF * eU}px)`,
          }}
        >
          <div
            style={{
              fontSize: upsellFontSize,
              color: CREAM,
              lineHeight: 1,
              fontWeight: 300,
              letterSpacing: `${-0.2 + 7.5 * (1 - uUps1)}px`,
              textShadow: "0 2px 28px rgba(0,0,0,0.45)",
              opacity: uUps1,
              transform: `translateX(${-56 * (1 - uUps1)}px)`,
            }}
          >
            Upsell{"\u00A0"}on
          </div>
          <div
            style={{
              fontSize: upsellFontSize,
              color: GOLD,
              lineHeight: 1,
              fontWeight: 700,
              textShadow: "0 0 36px rgba(191,161,95,0.35), 0 2px 24px rgba(0,0,0,0.35)",
              opacity: uUps2,
              transform: `translateX(${96 * (1 - uUps2)}px)`,
            }}
          >
            Autopilot
          </div>
        </div>
        <div
          style={{
            marginTop: 16,
            width: Math.min(280, Math.round(W * 0.42)),
            height: 2,
            position: "relative",
            borderRadius: 1,
            opacity: Math.min(1, uUpsLineRaw * 1.05),
            overflow: "hidden",
            willChange: "transform",
            transformOrigin: "50% 50%",
            transform: `translateY(${-OFF * eLine}px) scaleX(${upsellDividerScale * upsellLineBreathScale})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(90deg, transparent 0%, rgba(191,161,95,0.5) 18%, rgba(191,161,95,0.7) 50%, rgba(191,161,95,0.5) 82%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* ── Vertical spine: base bottom → top edge of VYON pill (no horizontal segment) ── */}
      <div
        style={{
          position: "absolute",
          left: baseCircleX - 1,
          top: baseBottomY,
          width: 2,
          height: lineConnHeight,
          background: "linear-gradient(180deg, rgba(191,161,95,0.95), rgba(191,161,95,0.2))",
          boxShadow: "0 0 16px rgba(191,161,95,0.65)",
          opacity: preFinalOpacity * titleReady,
          transform: `translateY(${-OFF * eConn}px)`,
        }}
      />

      {/* Energy particles along lines */}
      {particlesVisible &&
        [0, 0.2, 0.4, 0.6, 0.8].map((offset, i) => {
          const p = ((t * 1.8 + offset) % 1);
          return (
            <EnergyParticle
              key={`p1-${i}`}
              x1={baseCircleX}
              y1={baseCircleY + R_BASE}
              x2={rec1CircleX}
              y2={rec1CircleY - R_REC}
              progress={p}
              opacity={preFinalOpacity * 0.7 * Math.sin(p * Math.PI)}
              size={4}
            />
          );
        })}
      {particlesVisible &&
        [0.1, 0.3, 0.5, 0.7, 0.9].map((offset, i) => {
          const p = ((t * 1.5 + offset) % 1);
          return (
            <EnergyParticle
              key={`p2-${i}`}
              x1={baseCircleX}
              y1={baseCircleY + R_BASE}
              x2={rec2CircleX}
              y2={rec2CircleY - R_REC}
              progress={p}
              opacity={preFinalOpacity * 0.7 * Math.sin(p * Math.PI)}
              size={4}
            />
          );
        })}

      {/* + node on vertical stem */}
      <div
        style={{
          position: "absolute",
          left: baseCircleX - 9,
          top: linePlusY - 9,
          width: 18,
          height: 18,
          borderRadius: "50%",
          border: "1px solid rgba(191,161,95,0.75)",
          opacity: preFinalOpacity * titleReady * interpolate(frame, [sceneStart + 40, sceneStart + 56], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${-OFF * eConn}px)`,
        }}
      />

      {/* ── Base circle + labels row (VYON pill same top as Base; lifted if needed for rec1 ring) ── */}
      <CircleCard
        src="complete-looks/1.jpg"
        size={BASE_DIAM}
        x={baseCircleX}
        y={baseCircleY}
        scale={interpolate(baseEnter, [0, 1], [0.72, 1]) * (1 - assembleProgress * 0.18)}
        opacity={baseCircleOpacity}
        glow="0 0 35px rgba(191,161,95,0.22)"
        blur={(1 - eBase) * assembleBlur}
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={eBase}
        zIndex={Z_BASE_STACK}
      />
      <PerimeterFlow
        x={baseCircleX}
        y={baseCircleY}
        size={BASE_DIAM}
        opacity={baseCircleOpacity}
        rotationDeg={t * 48}
        scatterDx={0}
        scatterDy={-OFF}
        scatterAmt={eBase}
        zIndex={Z_BASE_STACK}
      />

      <div
        style={{
          ...SECTION_PILL_STYLE,
          left: baseCircleX,
          top: baseSectionPillTop,
          opacity: baseCircleOpacity,
          willChange: "transform",
          transform: `translate(calc(-50%), ${-OFF * eBase}px)`,
          zIndex: Z_BASE_STACK,
        }}
      >
        Base item
      </div>
      <div
        style={{
          ...SECTION_PILL_STYLE,
          left: cx,
          top: vyonSectionPillTop,
          opacity: aiBadgeIn * preFinalOpacity * titleReady,
          willChange: "transform",
          transform: `translate(calc(-50%), ${-OFF * eRec1}px)`,
        }}
      >
        VYON recommendations
      </div>

      <CirclePriceChip
        left={baseCircleX}
        top={basePriceTop}
        price="$75"
        opacity={baseCircleOpacity}
        size="lg"
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={ePrice1}
        zIndex={Z_BASE_STACK}
      />

      {/* ── Recommendation circles ──────────────────────────────────────── */}
      <CircleCard
        src="complete-looks/2.jpg"
        size={REC_DIAM}
        x={rec1CircleX}
        y={rec1CircleY}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={(1 - eRec1) * assembleBlur * 0.8}
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={eRec1}
      />
      <PerimeterFlow
        x={rec1CircleX}
        y={rec1CircleY}
        size={REC_DIAM}
        opacity={rec1In * preFinalOpacity * titleReady}
        rotationDeg={-t * 58}
        trailScale={0.62}
        scatterDx={0}
        scatterDy={-OFF}
        scatterAmt={eRec1}
      />
      <CirclePriceChip
        left={rec1CircleX}
        top={rec1PriceTop}
        price="$95"
        opacity={rec1In * preFinalOpacity * titleReady}
        size="sm"
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={ePrice2}
      />

      <CircleCard
        src="complete-looks/3.jpg"
        size={REC_DIAM}
        x={rec2CircleX}
        y={rec2CircleY}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={(1 - eRec2) * assembleBlur * 0.8}
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={eRec2}
      />
      <PerimeterFlow
        x={rec2CircleX}
        y={rec2CircleY}
        size={REC_DIAM}
        opacity={rec2In * preFinalOpacity * titleReady}
        rotationDeg={t * 54}
        trailScale={0.62}
        scatterDx={0}
        scatterDy={-OFF}
        scatterAmt={eRec2}
      />
      <CirclePriceChip
        left={rec2CircleX}
        top={rec2PriceTop}
        price="$120"
        opacity={rec2In * preFinalOpacity * titleReady}
        size="sm"
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={ePrice3}
      />

      {/* ── Merge flash ────────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - mergeFlashD / 2,
          top: cFinal.y - mergeFlashD / 2,
          width: mergeFlashD,
          height: mergeFlashD,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(191,161,95,0.5) 0%, rgba(191,161,95,0.1) 40%, transparent 70%)",
          opacity: mergeFlash,
          filter: "blur(20px)",
          pointerEvents: "none",
          transform: `translateY(${-OFF * eFinal}px)`,
        }}
      />

      {/* ── Shockwave rings ────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - shockRingD1 / 2,
          top: cFinal.y - shockRingD1 / 2,
          width: shockRingD1,
          height: shockRingD1,
          borderRadius: "50%",
          border: "2px solid rgba(191,161,95,0.52)",
          opacity: shockFade * (1 - preFinalOpacity),
          transform: `translateY(${-OFF * eFinal}px) scale(${0.72 + shockwave * 1.35})`,
          boxShadow: "0 0 60px rgba(191,161,95,0.45)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cFinal.x - shockRingD2 / 2,
          top: cFinal.y - shockRingD2 / 2,
          width: shockRingD2,
          height: shockRingD2,
          borderRadius: "50%",
          border: "1.5px solid rgba(191,161,95,0.35)",
          opacity: shockFade2 * (1 - preFinalOpacity),
          transform: `translateY(${-OFF * eFinal}px) scale(${0.65 + shockwave2 * 1.6})`,
          boxShadow: "0 0 40px rgba(191,161,95,0.25)",
        }}
      />

      {/* ── Final circle with rotating gold ring (+ pulse) ───────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - goldRingD / 2,
          top: cFinal.y - goldRingD / 2,
          width: goldRingD,
          height: goldRingD,
          borderRadius: "50%",
          border: "2px solid rgba(191,161,95,0.4)",
          opacity: interpolate(frame, [sceneStart + 114, sceneStart + 134], [0, 0.7], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${-OFF * eFinal}px) rotate(${t * 18}deg) scale(${finalRingPulse})`,
          transformOrigin: "50% 50%",
          background: `conic-gradient(from ${t * 60}deg, transparent 0%, rgba(191,161,95,0.25) 25%, transparent 50%, rgba(191,161,95,0.15) 75%, transparent 100%)`,
          boxShadow: `0 0 ${finalRingGlow}px rgba(191,161,95,0.38), 0 0 ${finalRingGlow * 1.4}px rgba(191,161,95,0.12)`,
          pointerEvents: "none",
        }}
      />

      <CircleCard
        src="complete-looks/4.jpg"
        size={FINAL_DIAM}
        x={cFinal.x}
        y={cFinal.y}
        scale={0.9 + finalReveal * 0.1 + Math.sin(t * 1.6) * 0.005}
        opacity={interpolate(frame, [sceneStart + 114, sceneStart + 130], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        border="rgba(191,161,95,0.8)"
        glow={`0 0 ${18 + Math.sin(t * 1.8) * 3}px rgba(191,161,95,0.32), 0 0 ${36 + Math.sin(t * 1.8) * 5}px rgba(191,161,95,0.18)`}
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={eFinal}
      />

      <TotalValueGlass
        centerX={cFinal.x}
        top={cFinal.y + totalValueOffsetY}
        value={counterRaw}
        opacity={interpolate(frame, [sceneStart + 130, sceneStart + 148], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        flash={counterFlash}
        plaqueScale={totalPlaqueScale}
        scatterDx={0}
        scatterDy={-OFF}
        scatterR={0}
        scatterAmt={eTotal}
      />

      </div>
    </AbsoluteFill>
  );
};
