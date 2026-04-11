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

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242,240,233,0.95)";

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
}> = ({ x, y, size, opacity, rotationDeg, trailScale = 1, scatterDx = 0, scatterDy = 0, scatterAmt = 0 }) => {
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
}> = ({ left, top, price, opacity, size, scatterDx = 0, scatterDy = 0, scatterR = 0, scatterAmt = 0 }) => {
  const ox = scatterDx * scatterAmt;
  const fs = size === "lg" ? 30 : 21;
  const pad = size === "lg" ? "11px 20px" : "8px 14px";
  const rad = size === "lg" ? 16 : 12;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translateX(calc(-50% + ${ox}px))`,
        opacity,
        pointerEvents: "none",
        zIndex: 12,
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
  /** Exit: horizontal px × scatterAmt (one shared spring) */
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
  scatterR = 0,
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
  return (
    <div
      style={{
        position: "absolute",
        left: centerX,
        top,
        transform: `translateX(calc(-50% + ${ox}px))`,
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
  const { fps, width } = useVideoConfig();
  const t = frame / fps;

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
  const titleExitProgress = interpolate(frame, [42, sceneStart + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  /** Full exit: off-screen left + fade + blur (starts just before rec spring) */
  const TITLE_EXIT_LEFT_START = sceneStart + 39;
  const TITLE_EXIT_LEFT_END = sceneStart + 62;
  const titleExitLeft = interpolate(frame, [TITLE_EXIT_LEFT_START, TITLE_EXIT_LEFT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    /** Sharp at start (most travel early), soft landing — not slow-in */
    easing: Easing.bezier(0.12, 0.85, 0.22, 1),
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
  /** Moving highlight on the gold bar */
  const upsellLineSweep = 48 + 16 * Math.sin(t * 2.45 + uUpsLine * 1.4);
  const upsellLineGlow = 15 + 12 * Math.sin(t * 3.05 + 0.35);
  const upsellShimmerX = 50 * Math.sin(t * 2.15 + 0.8);
  /** Whole line “breathing” while visible */
  const upsellLineThick = 1 + 0.14 * uUpsLine * Math.sin(t * 2.75);

  // ── Circle choreography ───────────────────────────────────────────────────
  const baseEnter = interpolate(frame, [sceneStart + 2, sceneStart + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const baseMoveLeft = interpolate(frame, [sceneStart + 26, sceneStart + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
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

  // ── Positions (1280×720 design canvas inside Composition) ─────────────────
  const centerX = 640;
  const cBase = { x: 430, y: 348 };
  const cRec1 = { x: 860, y: 248 };
  const cRec2 = { x: 860, y: 476 };
  const cFinal = { x: 640, y: 330 };

  /** Gap between circle rim and price chip (px) — tight but no overlap */
  const PRICE_GAP = 11;
  /** Section pills: target offset from base circle center; row may move up to clear rec1 ring */
  const PILL_ABOVE_CENTER = 218;
  /** PerimeterFlow ring for size 150: ringSize 160 → outer top = recCenterY - 80 */
  const REC1_RING_OUTER_TOP = 80;
  /** Estimated pill height after SECTION_PILL_STYLE (larger type + padding) */
  const SECTION_PILL_H = 58;
  const PILL_ABOVE_RING = 14;

  const baseX = interpolate(assembleProgress, [0, 1], [cBase.x, cFinal.x]);
  const rec1X = interpolate(assembleProgress, [0, 1], [cRec1.x, cFinal.x]);
  const rec1Y = interpolate(assembleProgress, [0, 1], [cRec1.y, cFinal.y]);
  const rec2X = interpolate(assembleProgress, [0, 1], [cRec2.x, cFinal.x]);
  const rec2Y = interpolate(assembleProgress, [0, 1], [cRec2.y, cFinal.y]);

  const preFinalOpacity = interpolate(frame, [sceneStart + 106, sceneStart + 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const baseCircleX = interpolate(baseMoveLeft, [0, 1], [centerX, baseX]);
  const rec1CircleX = interpolate(rec1In, [0, 1], [cRec1.x, rec1X]);
  const rec1CircleY = interpolate(rec1In, [0, 1], [cRec1.y + 90, rec1Y]);
  const rec2CircleX = interpolate(rec2In, [0, 1], [cRec2.x, rec2X]);
  const rec2CircleY = interpolate(rec2In, [0, 1], [cRec2.y + 90, rec2Y]);

  /** Right column outer height: two REC diameters + distance between centers */
  const REC_DIAM = 150;
  const stackSpan = rec2CircleY - rec1CircleY + REC_DIAM;
  /** Slightly smaller than full stack; floor when recs merge (centers coincide) */
  const BASE_SIZE = Math.max(stackSpan * 0.94, 255);
  const R_BASE = BASE_SIZE / 2;
  const stackCenterY = (rec1CircleY + rec2CircleY) / 2;
  /** Aligned with stack; no Y slide (old centerY→stack eased “down” and clipped on 720p) */
  const baseCircleY = stackCenterY;
  const baseCircleOpacity = preFinalOpacity * titleReady * baseEnter;

  const R_REC = 150 / 2;
  const pillRowFromBase = baseCircleY - PILL_ABOVE_CENTER;
  const pillRowClearRec1 =
    rec1CircleY - REC1_RING_OUTER_TOP - PILL_ABOVE_RING - SECTION_PILL_H;
  const sectionPillTop = Math.min(pillRowFromBase, pillRowClearRec1);
  const basePriceTop = baseCircleY + R_BASE + PRICE_GAP;
  const rec1PriceTop = rec1CircleY + R_REC + PRICE_GAP;
  const rec2PriceTop = rec2CircleY + R_REC + PRICE_GAP;

  const assembleBlur = assembleProgress * 6;
  const particlesVisible = rec1In > 0.8 && preFinalOpacity > 0.1;
  const lineEndX = interpolate(baseMoveLeft, [0, 1], [centerX + 95, cBase.x + 95]);

  /** Handoff: soft spring + 1-frame stagger (motion-design: damping↑ stiffness↓ = slower, readable travel) */
  const EXIT_START = 262;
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
  /** Pixels at full travel — past frame edge */
  const OFF = width * 1.42;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />
      <div>
      {/* ── Title: browser nudge, then full slide off-screen left with rec circles ── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 142,
          zIndex: 20,
          pointerEvents: "none",
          opacity: 1 - titleExitLeft,
          filter: `blur(${10 * titleExitLeft}px)`,
          transform: `translateX(calc(-50% - ${1120 * titleExitLeft}px)) translateY(${-72 * titleExitProgress}px) scale(${(1 - 0.09 * titleExitProgress) * (1 - 0.08 * titleExitLeft)}) rotate(${-4 * titleExitLeft}deg)`,
          transformOrigin: "50% 50%",
          display: "flex",
          alignItems: "baseline",
          gap: 20,
          letterSpacing: "-0.2px",
          fontFamily: "Manrope, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontSize: 64,
            color: CREAM,
            lineHeight: 1,
            fontWeight: 300,
            transform: `translateY(${titleLift(lineA)}px) scale(${titleScale(lineA)})`,
            opacity: titleFade(lineA),
            filter: titleBlur(lineA) > 0.15 ? `blur(${titleBlur(lineA)}px)` : undefined,
          }}
        >
          Sell{"\u00A0"}Looks
        </div>
        <div style={{ fontSize: 64, color: GOLD, lineHeight: 1, fontWeight: 700, display: "inline-flex", gap: 12 }}>
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineB)}px) scale(${titleScale(lineB)})`, opacity: titleFade(lineB), filter: titleBlur(lineB) > 0.15 ? `blur(${titleBlur(lineB)}px)` : undefined }}>Not</span>
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineC)}px) scale(${titleScale(lineC)})`, opacity: titleFade(lineC), filter: titleBlur(lineC) > 0.15 ? `blur(${titleBlur(lineC)}px)` : undefined }}>just</span>
          <span style={{ display: "inline-block", transform: `translateY(${titleLift(lineD)}px) scale(${titleScale(lineD)})`, opacity: titleFade(lineD), filter: titleBlur(lineD) > 0.15 ? `blur(${titleBlur(lineD)}px)` : undefined }}>items</span>
        </div>
      </div>

      {/* ── Upsell on Autopilot — centered like title; exit: text left / gold bar right, staggered springs ── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 76,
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
            transform: `translateX(${-OFF * eU}px)`,
          }}
        >
          <div
            style={{
              fontSize: 52,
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
              fontSize: 52,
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
            marginTop: 18,
            width: 336,
            height: 3 * upsellLineThick,
            position: "relative",
            opacity: Math.min(1, uUpsLineRaw * 1.05),
            willChange: "transform",
            transform: `translateX(${OFF * eLine - 40 * (1 - uUpsLine)}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 2,
              overflow: "hidden",
              clipPath: `polygon(0 0, ${Math.min(100, Math.max(0, uUpsLineRaw * 100))}% 0, ${Math.min(100, Math.max(0, uUpsLineRaw * 100))}% 100%, 0 100%)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(90deg, rgba(191,161,95,0.2) 0%, rgba(191,161,95,0.45) 30%, rgba(191,161,95,0.55) 70%, rgba(191,161,95,0.2) 100%)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: "220%",
                left: `${-60 + upsellShimmerX}%`,
                background: `linear-gradient(90deg, transparent 0%, transparent 35%, rgba(255,252,240,0.95) 50%, transparent 65%, transparent 100%)`,
                opacity: 0.35 + 0.4 * uUpsLine,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(90deg, transparent 0%, rgba(191,161,95,0.35) ${Math.max(6, upsellLineSweep - 20)}%, rgba(255,248,230,0.98) ${upsellLineSweep}%, rgba(191,161,95,0.35) ${Math.min(94, upsellLineSweep + 20)}%, transparent 100%)`,
                opacity: 0.85,
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: "100%",
              height: 1,
              transform: "translate(-50%, -50%)",
              boxShadow: `0 0 ${upsellLineGlow}px rgba(191,161,95,${0.38 + 0.26 * Math.sin(t * 3.2)}), 0 0 ${8 + 6 * uUpsLine}px rgba(191,161,95,0.35)`,
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* ── Connecting line with energy particles ──────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: lineEndX,
          top: cBase.y - 1,
          width: interpolate(frame, [sceneStart + 38, sceneStart + 56], [0, 250], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.cubic),
          }),
          height: 2,
          background: "linear-gradient(90deg, rgba(191,161,95,0.2), rgba(191,161,95,0.95))",
          boxShadow: "0 0 16px rgba(191,161,95,0.65)",
          opacity: preFinalOpacity * titleReady,
          transform: `translateX(${-OFF * eConn}px)`,
        }}
      />

      {/* Energy particles along lines */}
      {particlesVisible &&
        [0, 0.2, 0.4, 0.6, 0.8].map((offset, i) => {
          const p = ((t * 1.8 + offset) % 1);
          return (
            <EnergyParticle
              key={`p1-${i}`}
              x1={baseCircleX + R_BASE}
              y1={baseCircleY}
              x2={rec1CircleX - 75}
              y2={rec1CircleY}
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
              x1={baseCircleX + R_BASE}
              y1={baseCircleY}
              x2={rec2CircleX - 75}
              y2={rec2CircleY}
              progress={p}
              opacity={preFinalOpacity * 0.7 * Math.sin(p * Math.PI)}
              size={4}
            />
          );
        })}

      {/* + node */}
      <div
        style={{
          position: "absolute",
          left: interpolate(baseMoveLeft, [0, 1], [centerX + 335, cBase.x + 335]),
          top: cBase.y - 10,
          width: 18,
          height: 18,
          borderRadius: "50%",
          border: "1px solid rgba(191,161,95,0.75)",
          opacity: preFinalOpacity * titleReady * interpolate(frame, [sceneStart + 40, sceneStart + 56], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateX(${-OFF * eConn}px)`,
        }}
      />

      {/* ── Base circle + labels row (VYON pill same top as Base; lifted if needed for rec1 ring) ── */}
      <CircleCard
        src="complete-looks/1.jpg"
        size={BASE_SIZE}
        x={baseCircleX}
        y={baseCircleY}
        scale={interpolate(baseEnter, [0, 1], [0.72, 1]) * (1 - assembleProgress * 0.18)}
        opacity={baseCircleOpacity}
        glow="0 0 35px rgba(191,161,95,0.22)"
        blur={(1 - eBase) * assembleBlur}
        scatterDx={-OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={eBase}
      />
      <PerimeterFlow
        x={baseCircleX}
        y={baseCircleY}
        size={BASE_SIZE}
        opacity={baseCircleOpacity}
        rotationDeg={t * 48}
        scatterDx={-OFF}
        scatterDy={0}
        scatterAmt={eBase}
      />

      <div
        style={{
          ...SECTION_PILL_STYLE,
          left: baseCircleX,
          top: sectionPillTop,
          opacity: baseCircleOpacity,
          willChange: "transform",
          transform: `translateX(calc(-50% - ${OFF * eBase}px))`,
        }}
      >
        Base item
      </div>
      <div
        style={{
          ...SECTION_PILL_STYLE,
          left: rec1CircleX,
          top: sectionPillTop,
          opacity: aiBadgeIn * preFinalOpacity * titleReady,
          willChange: "transform",
          transform: `translateX(calc(-50% - ${OFF * eRec1}px))`,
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
        scatterDx={OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={ePrice1}
      />

      {/* ── Recommendation circles ──────────────────────────────────────── */}
      <CircleCard
        src="complete-looks/2.jpg"
        size={150}
        x={rec1CircleX}
        y={rec1CircleY}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={(1 - eRec1) * assembleBlur * 0.8}
        scatterDx={-OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={eRec1}
      />
      <PerimeterFlow
        x={rec1CircleX}
        y={rec1CircleY}
        size={150}
        opacity={rec1In * preFinalOpacity * titleReady}
        rotationDeg={-t * 58}
        trailScale={0.62}
        scatterDx={-OFF}
        scatterDy={0}
        scatterAmt={eRec1}
      />
      <CirclePriceChip
        left={rec1CircleX}
        top={rec1PriceTop}
        price="$95"
        opacity={rec1In * preFinalOpacity * titleReady}
        size="sm"
        scatterDx={OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={ePrice2}
      />

      <CircleCard
        src="complete-looks/3.jpg"
        size={150}
        x={rec2CircleX}
        y={rec2CircleY}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={(1 - eRec2) * assembleBlur * 0.8}
        scatterDx={-OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={eRec2}
      />
      <PerimeterFlow
        x={rec2CircleX}
        y={rec2CircleY}
        size={150}
        opacity={rec2In * preFinalOpacity * titleReady}
        rotationDeg={t * 54}
        trailScale={0.62}
        scatterDx={-OFF}
        scatterDy={0}
        scatterAmt={eRec2}
      />
      <CirclePriceChip
        left={rec2CircleX}
        top={rec2PriceTop}
        price="$120"
        opacity={rec2In * preFinalOpacity * titleReady}
        size="sm"
        scatterDx={OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={ePrice3}
      />

      {/* ── Merge flash ────────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - 200,
          top: cFinal.y - 200,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(191,161,95,0.5) 0%, rgba(191,161,95,0.1) 40%, transparent 70%)",
          opacity: mergeFlash,
          filter: "blur(20px)",
          pointerEvents: "none",
          transform: `translateX(${-OFF * eFinal}px)`,
        }}
      />

      {/* ── Shockwave rings ────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - 170,
          top: cFinal.y - 170,
          width: 340,
          height: 340,
          borderRadius: "50%",
          border: "2px solid rgba(191,161,95,0.52)",
          opacity: shockFade * (1 - preFinalOpacity),
          transform: `translateX(${-OFF * eFinal}px) scale(${0.72 + shockwave * 1.35})`,
          boxShadow: "0 0 60px rgba(191,161,95,0.45)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cFinal.x - 130,
          top: cFinal.y - 130,
          width: 260,
          height: 260,
          borderRadius: "50%",
          border: "1.5px solid rgba(191,161,95,0.35)",
          opacity: shockFade2 * (1 - preFinalOpacity),
          transform: `translateX(${-OFF * eFinal}px) scale(${0.65 + shockwave2 * 1.6})`,
          boxShadow: "0 0 40px rgba(191,161,95,0.25)",
        }}
      />

      {/* ── Final circle with rotating gold ring (+ pulse) ───────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - 165,
          top: cFinal.y - 165,
          width: 330,
          height: 330,
          borderRadius: "50%",
          border: "2px solid rgba(191,161,95,0.4)",
          opacity: interpolate(frame, [sceneStart + 114, sceneStart + 134], [0, 0.7], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateX(${-OFF * eFinal}px) rotate(${t * 18}deg) scale(${finalRingPulse})`,
          transformOrigin: "50% 50%",
          background: `conic-gradient(from ${t * 60}deg, transparent 0%, rgba(191,161,95,0.25) 25%, transparent 50%, rgba(191,161,95,0.15) 75%, transparent 100%)`,
          boxShadow: `0 0 ${finalRingGlow}px rgba(191,161,95,0.38), 0 0 ${finalRingGlow * 1.4}px rgba(191,161,95,0.12)`,
          pointerEvents: "none",
        }}
      />

      <CircleCard
        src="complete-looks/4.jpg"
        size={300}
        x={cFinal.x}
        y={cFinal.y}
        scale={0.9 + finalReveal * 0.1 + Math.sin(t * 1.6) * 0.005}
        opacity={interpolate(frame, [sceneStart + 114, sceneStart + 130], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        border="rgba(191,161,95,0.8)"
        glow={`0 0 ${18 + Math.sin(t * 1.8) * 3}px rgba(191,161,95,0.32), 0 0 ${36 + Math.sin(t * 1.8) * 5}px rgba(191,161,95,0.18)`}
        scatterDx={-OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={eFinal}
      />

      <TotalValueGlass
        centerX={cFinal.x}
        top={cFinal.y + 168}
        value={counterRaw}
        opacity={interpolate(frame, [sceneStart + 130, sceneStart + 148], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        flash={counterFlash}
        plaqueScale={totalPlaqueScale}
        scatterDx={OFF}
        scatterDy={0}
        scatterR={0}
        scatterAmt={eTotal}
      />

      </div>
    </AbsoluteFill>
  );
};
