import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackground } from "../components/SceneBackground";

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242,240,233,0.95)";

type CircleCardProps = {
  src: string;
  size: number;
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  border?: string;
  glow?: string;
};

type PerimeterFlowProps = {
  x: number;
  y: number;
  size: number;
  opacity: number;
  rotationDeg: number;
  trailScale?: number;
};

const PerimeterFlow: React.FC<PerimeterFlowProps> = ({
  x,
  y,
  size,
  opacity,
  rotationDeg,
  trailScale = 1,
}) => {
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
          opacity: opacity,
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

const CircleCard: React.FC<CircleCardProps> = ({
  src,
  size,
  x,
  y,
  scale = 1,
  opacity = 1,
  border = "rgba(255,255,255,0.14)",
  glow = "0 0 0 rgba(0,0,0,0)",
}) => {
  return (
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
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export const CompleteLooksScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // First: title in one row, matching previous scene's reveal style.
  const celluxIn = interpolate(frame, [2, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const notWord1In = interpolate(frame, [15, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const notWord2In = interpolate(frame, [19, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const notWord3In = interpolate(frame, [23, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleReady = interpolate(frame, [32, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  // Then: tiny pause after title reveal, then circles animation starts.
  const sceneStart = 43;
  const titleExitProgress = interpolate(frame, [42, sceneStart + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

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

  // Longer pause after all three circles are visible, then merge starts.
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

  const finalReveal = interpolate(frame, [sceneStart + 114, sceneStart + 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const counter = interpolate(frame, [sceneStart + 126, sceneStart + 158], [75, 290], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const counterPop = interpolate(frame, [sceneStart + 156, sceneStart + 164], [1.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });

  const centerX = 640;
  const centerY = 390;
  const cBase = { x: 430, y: 420 };
  const cRec1 = { x: 860, y: 320 };
  const cRec2 = { x: 860, y: 515 };
  const cFinal = { x: 640, y: 345 };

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
  const aiBadgeY = interpolate(assembleProgress, [0, 1], [baseCircleY - 240, cFinal.y - 226]);
  const rec1CircleX = interpolate(rec1In, [0, 1], [cRec1.x, rec1X]);
  const rec1CircleY = interpolate(rec1In, [0, 1], [cRec1.y + 90, rec1Y]);
  const rec2CircleX = interpolate(rec2In, [0, 1], [cRec2.x, rec2X]);
  const rec2CircleY = interpolate(rec2In, [0, 1], [cRec2.y + 90, rec2Y]);

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />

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
          flexWrap: "nowrap",
        }}
      >
        <div
          style={{
            fontSize: 64,
            color: CREAM,
            lineHeight: 1,
            fontWeight: 300,
            transform: `translateY(${interpolate(celluxIn, [0, 1], [16, 0])}px)`,
            opacity: celluxIn,
            whiteSpace: "nowrap",
          }}
        >
          Sell{"\u00A0"}Looks
        </div>
        <div
          style={{
            fontSize: 64,
            color: GOLD,
            lineHeight: 1,
            fontWeight: 700,
            whiteSpace: "nowrap",
            display: "inline-flex",
            gap: 12,
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: `translateY(${interpolate(notWord1In, [0, 1], [16, 0])}px)`,
              opacity: notWord1In,
            }}
          >
            Not
          </span>
          <span
            style={{
              display: "inline-block",
              transform: `translateY(${interpolate(notWord2In, [0, 1], [16, 0])}px)`,
              opacity: notWord2In,
            }}
          >
            just
          </span>
          <span
            style={{
              display: "inline-block",
              transform: `translateY(${interpolate(notWord3In, [0, 1], [16, 0])}px)`,
              opacity: notWord3In,
            }}
          >
            items
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: interpolate(baseMoveLeft, [0, 1], [centerX + 95, cBase.x + 95]),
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
        VYON Recommendations
      </div>

      <CircleCard
        src="complete-looks/1.jpg"
        size={270}
        x={baseCircleX}
        y={baseCircleY}
        scale={interpolate(baseEnter, [0, 1], [0.72, 1]) * (1 - assembleProgress * 0.18)}
        opacity={baseCircleOpacity}
        glow="0 0 35px rgba(191,161,95,0.22)"
      />
      <PerimeterFlow
        x={baseCircleX}
        y={baseCircleY}
        size={270}
        opacity={baseCircleOpacity}
        rotationDeg={t * 48}
      />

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
        User choose Item
      </div>
      <CircleCard
        src="complete-looks/2.jpg"
        size={150}
        x={rec1CircleX}
        y={rec1CircleY}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
      />
      <PerimeterFlow
        x={rec1CircleX}
        y={rec1CircleY}
        size={150}
        opacity={rec1In * preFinalOpacity * titleReady}
        rotationDeg={-t * 58}
        trailScale={0.62}
      />
      <div
        style={{
          position: "absolute",
          left: rec1X,
          top: rec1Y + 76,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 23,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: rec1In * preFinalOpacity * titleReady,
          textAlign: "center",
          width: 118,
        }}
      >
        $95
      </div>
      <CircleCard
        src="complete-looks/3.jpg"
        size={150}
        x={rec2CircleX}
        y={rec2CircleY}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity * titleReady}
        glow="0 0 16px rgba(191,161,95,0.20)"
      />
      <PerimeterFlow
        x={rec2CircleX}
        y={rec2CircleY}
        size={150}
        opacity={rec2In * preFinalOpacity * titleReady}
        rotationDeg={t * 54}
        trailScale={0.62}
      />
      <div
        style={{
          position: "absolute",
          left: rec2X,
          top: rec2Y + 82,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 23,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: rec2In * preFinalOpacity * titleReady,
          textAlign: "center",
          width: 118,
        }}
      >
        $120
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
        glow={`0 0 ${18 + Math.sin(t * 1.8) * 3}px rgba(191,161,95,0.32), 0 0 ${
          36 + Math.sin(t * 1.8) * 5
        }px rgba(191,161,95,0.18)`}
      />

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
        <div
          style={{
            marginTop: 8,
            color: GOLD,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 78,
            lineHeight: 1,
            transform: `scale(${counterPop})`,
            textShadow: "0 0 24px rgba(191,161,95,0.55)",
          }}
        >
          ${Math.round(counter)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
