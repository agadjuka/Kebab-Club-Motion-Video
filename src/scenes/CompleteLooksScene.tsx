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

const DIGIT_H = 78;
const OdometerDigit: React.FC<{ value: number; blurAmount: number }> = ({
  value,
  blurAmount,
}) => {
  const offset = -value * DIGIT_H;
  return (
    <div
      style={{
        display: "inline-block",
        height: DIGIT_H,
        overflow: "hidden",
        verticalAlign: "top",
      }}
    >
      <div
        style={{
          transform: `translateY(${offset}px)`,
          filter: blurAmount > 0.5 ? `blur(${blurAmount}px)` : undefined,
          transition: "none",
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <div
            key={d}
            style={{
              height: DIGIT_H,
              lineHeight: `${DIGIT_H}px`,
              textAlign: "center",
              width: 48,
            }}
          >
            {d}
          </div>
        ))}
      </div>
    </div>
  );
};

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
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      border: `1.5px solid ${border}`,
      transform: `scale(${scale})`,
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

// ── Perimeter flow ring ─────────────────────────────────────────────────────
const PerimeterFlow: React.FC<{
  x: number;
  y: number;
  size: number;
  opacity: number;
  rotationDeg: number;
  trailScale?: number;
}> = ({ x, y, size, opacity, rotationDeg, trailScale = 1 }) => {
  const ringSize = size + 10;
  const radius = ringSize / 2 - 3;
  const a = (rotationDeg * Math.PI) / 180;
  const ax = x + Math.cos(a) * radius;
  const ay = y + Math.sin(a) * radius;
  const tangentDeg = rotationDeg + 90;
  const trailW = 56 * trailScale;
  const trailH = 10 * trailScale;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - ringSize / 2,
          top: y - ringSize / 2,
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

// ── Main scene ──────────────────────────────────────────────────────────────
export const CompleteLooksScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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

  // ── Circle choreography ───────────────────────────────────────────────────
  const baseEnter = interpolate(frame, [sceneStart + 2, sceneStart + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.5)),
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
  const counterVal = Math.round(counterRaw);
  const counterSpeed = Math.abs(
    counterRaw -
      interpolate(Math.max(0, frame - 1), [sceneStart + 126, sceneStart + 158], [75, 290], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      }),
  );
  const odometerBlur = Math.min(8, counterSpeed * 1.2);
  const counterPop = interpolate(frame, [sceneStart + 156, sceneStart + 164], [1.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });
  const counterFlash = interpolate(frame, [sceneStart + 155, sceneStart + 160, sceneStart + 172], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Button ────────────────────────────────────────────────────────────────
  const buttonIn = interpolate(frame, [sceneStart + 168, sceneStart + 184], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.5)),
  });

  // ── Positions ─────────────────────────────────────────────────────────────
  const centerX = 640;
  const centerY = 390;
  const cBase = { x: 430, y: 420 };
  const cRec1 = { x: 860, y: 320 };
  const cRec2 = { x: 860, y: 515 };
  const cFinal = { x: 640, y: 330 };

  const baseX = interpolate(assembleProgress, [0, 1], [cBase.x, cFinal.x]);
  const baseY = interpolate(assembleProgress, [0, 1], [cBase.y, cFinal.y]);
  const rec1X = interpolate(assembleProgress, [0, 1], [cRec1.x, cFinal.x]);
  const rec1Y = interpolate(assembleProgress, [0, 1], [cRec1.y, cFinal.y]);
  const rec2X = interpolate(assembleProgress, [0, 1], [cRec2.x, cFinal.x]);
  const rec2Y = interpolate(assembleProgress, [0, 1], [cRec2.y, cFinal.y]);

  const preFinalOpacity = interpolate(frame, [sceneStart + 106, sceneStart + 120], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const baseCircleX = interpolate(baseMoveLeft, [0, 1], [centerX, baseX]);
  const baseCircleY = interpolate(baseEnter, [0, 1], [centerY + 50, baseY]);
  const baseCircleOpacity = preFinalOpacity * titleReady * baseEnter;
  const aiBadgeX = interpolate(assembleProgress, [0, 1], [cRec1.x, cFinal.x]);
  const aiBadgeY = interpolate(assembleProgress, [0, 1], [cRec1.y - 120, cFinal.y - 226]);
  const rec1CircleX = interpolate(rec1In, [0, 1], [cRec1.x, rec1X]);
  const rec1CircleY = interpolate(rec1In, [0, 1], [cRec1.y + 90, rec1Y]);
  const rec2CircleX = interpolate(rec2In, [0, 1], [cRec2.x, rec2X]);
  const rec2CircleY = interpolate(rec2In, [0, 1], [cRec2.y + 90, rec2Y]);

  const assembleBlur = assembleProgress * 6;
  const particlesVisible = rec1In > 0.8 && preFinalOpacity > 0.1;
  const lineEndX = interpolate(baseMoveLeft, [0, 1], [centerX + 95, cBase.x + 95]);

  // ── Odometer digits ───────────────────────────────────────────────────────
  const d1 = Math.floor(counterVal / 100) % 10;
  const d2 = Math.floor(counterVal / 10) % 10;
  const d3 = counterVal % 10;
  const smoothD1 = counterRaw / 100;
  const smoothD2 = (counterRaw % 100) / 10;
  const smoothD3 = counterRaw % 10;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />

      {/* ── Title: coordinated handoff with browser exit (overlap 510–519) ── */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 142,
          transform: `translateX(-50%) translateY(${-72 * titleExitProgress}px) scale(${1 - 0.09 * titleExitProgress})`,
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
        }}
      />

      {/* Energy particles along lines */}
      {particlesVisible &&
        [0, 0.2, 0.4, 0.6, 0.8].map((offset, i) => {
          const p = ((t * 1.8 + offset) % 1);
          return (
            <EnergyParticle
              key={`p1-${i}`}
              x1={baseCircleX + 135}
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
              x1={baseCircleX + 135}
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
        }}
      />

      {/* ── AI Badge ───────────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: aiBadgeX,
          top: aiBadgeY,
          padding: "9px 20px",
          borderRadius: 999,
          border: "1px solid rgba(191,161,95,0.45)",
          color: "rgba(242,240,233,0.9)",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 20,
          letterSpacing: "0.08em",
          opacity: aiBadgeIn * preFinalOpacity * titleReady,
          transform: `translateX(-50%) translateY(${interpolate(aiBadgeIn, [0, 1], [10, 0])}px)`,
          background: "rgba(20, 12, 3, 0.55)",
          backdropFilter: "blur(6px)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        AI RECOMMENDATIONS
      </div>

      {/* ── Base circle + label ─────────────────────────────────────────── */}
      <CircleCard
        src="complete-looks/1.jpg"
        size={270}
        x={baseCircleX}
        y={baseCircleY}
        scale={interpolate(baseEnter, [0, 1], [0.72, 1]) * (1 - assembleProgress * 0.18)}
        opacity={baseCircleOpacity}
        glow="0 0 35px rgba(191,161,95,0.22)"
        blur={assembleBlur}
      />
      <PerimeterFlow x={baseCircleX} y={baseCircleY} size={270} opacity={baseCircleOpacity} rotationDeg={t * 48} />

      <div
        style={{
          position: "absolute",
          left: baseCircleX,
          top: baseCircleY - 240,
          transform: "translateX(-50%)",
          padding: "9px 18px",
          borderRadius: 999,
          border: "1px solid rgba(191,161,95,0.40)",
          color: "rgba(242,240,233,0.9)",
          fontSize: 20,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          letterSpacing: "0.08em",
          background: "rgba(13, 10, 8, 0.56)",
          backdropFilter: "blur(5px)",
          textAlign: "center",
          whiteSpace: "nowrap",
          opacity: baseCircleOpacity,
        }}
      >
        Base Item
      </div>
      <div
        style={{
          position: "absolute",
          left: baseCircleX,
          top: baseCircleY + 136,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 44,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: baseCircleOpacity,
          textAlign: "center",
          width: 180,
        }}
      >
        $75
      </div>

      {/* ── Recommendation circles ──────────────────────────────────────── */}
      <CircleCard
        src="complete-looks/2.jpg"
        size={150}
        x={rec1CircleX}
        y={rec1CircleY}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={assembleBlur * 0.8}
      />
      <PerimeterFlow x={rec1CircleX} y={rec1CircleY} size={150} opacity={rec1In * preFinalOpacity * titleReady} rotationDeg={-t * 58} trailScale={0.62} />
      <div style={{ position: "absolute", left: rec1X, top: rec1Y + 76, transform: "translateX(-50%)", color: CREAM, fontSize: 23, fontWeight: 600, fontFamily: 'Georgia, "Times New Roman", serif', opacity: rec1In * preFinalOpacity * titleReady, textAlign: "center", width: 118 }}>$95</div>

      <CircleCard
        src="complete-looks/3.jpg"
        size={150}
        x={rec2CircleX}
        y={rec2CircleY}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
        blur={assembleBlur * 0.8}
      />
      <PerimeterFlow x={rec2CircleX} y={rec2CircleY} size={150} opacity={rec2In * preFinalOpacity * titleReady} rotationDeg={t * 54} trailScale={0.62} />
      <div style={{ position: "absolute", left: rec2X, top: rec2Y + 82, transform: "translateX(-50%)", color: CREAM, fontSize: 23, fontWeight: 600, fontFamily: 'Georgia, "Times New Roman", serif', opacity: rec2In * preFinalOpacity * titleReady, textAlign: "center", width: 118 }}>$120</div>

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
          transform: `scale(${0.72 + shockwave * 1.35})`,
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
          transform: `scale(${0.65 + shockwave2 * 1.6})`,
          boxShadow: "0 0 40px rgba(191,161,95,0.25)",
        }}
      />

      {/* ── Final circle with rotating gold ring ───────────────────────── */}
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
          transform: `rotate(${t * 18}deg)`,
          background: `conic-gradient(from ${t * 60}deg, transparent 0%, rgba(191,161,95,0.25) 25%, transparent 50%, rgba(191,161,95,0.15) 75%, transparent 100%)`,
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
      />

      {/* ── Total Value + Odometer counter ─────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x - 185,
          top: 500,
          width: 370,
          textAlign: "center",
          opacity: interpolate(frame, [sceneStart + 130, sceneStart + 148], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            color: "rgba(242,240,233,0.76)",
            fontSize: 24,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          Total Value
        </div>

        {/* Counter flash background */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 30,
            width: 280,
            height: 100,
            transform: "translateX(-50%)",
            background: "radial-gradient(ellipse, rgba(191,161,95,0.35) 0%, transparent 70%)",
            opacity: counterFlash,
            filter: "blur(15px)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            marginTop: 8,
            color: GOLD,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: DIGIT_H,
            lineHeight: 1,
            transform: `scale(${counterPop})`,
            textShadow: `0 0 ${24 + counterFlash * 20}px rgba(191,161,95,${0.55 + counterFlash * 0.4})`,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 0,
          }}
        >
          <span style={{ lineHeight: `${DIGIT_H}px` }}>$</span>
          <OdometerDigit value={smoothD1} blurAmount={odometerBlur} />
          <OdometerDigit value={smoothD2} blurAmount={odometerBlur} />
          <OdometerDigit value={smoothD3} blurAmount={odometerBlur} />
        </div>
      </div>

      {/* ── THE FULL LOOK button ───────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          left: cFinal.x,
          top: 640,
          transform: `translateX(-50%) translateY(${interpolate(buttonIn, [0, 1], [16, 0])}px) scale(${interpolate(buttonIn, [0, 1], [0.9, 1])})`,
          opacity: buttonIn,
          padding: "14px 36px",
          borderRadius: 999,
          background: "linear-gradient(135deg, rgba(191,161,95,0.95) 0%, rgba(166,140,82,0.9) 100%)",
          color: "#0a0a08",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.1em",
          boxShadow: "0 8px 32px rgba(191,161,95,0.35), 0 2px 8px rgba(0,0,0,0.3)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        THE FULL LOOK
      </div>
    </AbsoluteFill>
  );
};
