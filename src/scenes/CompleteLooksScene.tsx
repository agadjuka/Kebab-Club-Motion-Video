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

const GOLD = "rgba(217,119,6,1)";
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
  const ringSpin = Math.max(0, frame - (sceneStart + 116)) * 2.8;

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
  const centerY = 430;
  const cBase = { x: 430, y: 430 };
  const cRec1 = { x: 860, y: 360 };
  const cRec2 = { x: 860, y: 550 };
  const cFinal = { x: 640, y: 380 };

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
  const aiBadgeY = interpolate(assembleProgress, [0, 1], [baseCircleY - 194, cFinal.y - 210]);

  const bgPan = Math.sin(t * 0.9) * 24;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(1000px 580px at 50% 44%, rgba(217,119,6,0.12) 0%, rgba(0,0,0,0) 68%)",
          transform: `translateX(${bgPan}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)",
          backgroundSize: "84px 84px",
          opacity: 0.45,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 142,
          transform: "translateX(-50%)",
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
            textShadow: "0 0 28px rgba(217,119,6,0.40), 0 0 8px rgba(217,119,6,0.20)",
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
          background: "linear-gradient(90deg, rgba(217,119,6,0.2), rgba(217,119,6,0.95))",
          boxShadow: "0 0 16px rgba(217,119,6,0.65)",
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
          border: "1px solid rgba(217,119,6,0.75)",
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
          padding: "8px 18px",
          borderRadius: 999,
          border: "1px solid rgba(217,119,6,0.45)",
          color: "rgba(242,240,233,0.9)",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 18,
          letterSpacing: "0.08em",
          opacity: aiBadgeIn * preFinalOpacity * titleReady,
          transform: `translateX(-50%) translateY(${interpolate(aiBadgeIn, [0, 1], [10, 0])}px)`,
          background: "rgba(20, 12, 3, 0.55)",
          backdropFilter: "blur(6px)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        AI Recommendations
      </div>

      <CircleCard
        src="complete-looks/1.jpg"
        size={230}
        x={baseCircleX}
        y={baseCircleY}
        scale={interpolate(baseEnter, [0, 1], [0.72, 1]) * (1 - assembleProgress * 0.18)}
        opacity={baseCircleOpacity}
        glow="0 0 35px rgba(217,119,6,0.22)"
      />

      <div
        style={{
          position: "absolute",
          left: baseCircleX,
          top: baseCircleY - 194,
          transform: "translateX(-50%)",
          padding: "8px 16px",
          borderRadius: 999,
          border: "1px solid rgba(217,119,6,0.40)",
          color: "rgba(242,240,233,0.9)",
          fontSize: 18,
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
        size={140}
        x={interpolate(rec1In, [0, 1], [cRec1.x, rec1X])}
        y={interpolate(rec1In, [0, 1], [cRec1.y + 90, rec1Y])}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity * titleReady}
      />
      <div
        style={{
          position: "absolute",
          left: rec1X,
          top: rec1Y + 70,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 22,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: rec1In * preFinalOpacity * titleReady,
          textAlign: "center",
          width: 110,
        }}
      >
        $95
      </div>
      <CircleCard
        src="complete-looks/3.jpg"
        size={140}
        x={interpolate(rec2In, [0, 1], [cRec2.x, rec2X])}
        y={interpolate(rec2In, [0, 1], [cRec2.y + 90, rec2Y])}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity * titleReady}
      />
      <div
        style={{
          position: "absolute",
          left: rec2X,
          top: rec2Y + 70,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 22,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: rec2In * preFinalOpacity * titleReady,
          textAlign: "center",
          width: 110,
        }}
      >
        $120
      </div>

      <div
        style={{
          position: "absolute",
          left: baseCircleX,
          top: baseCircleY + 132,
          transform: "translateX(-50%)",
          color: CREAM,
          fontSize: 38,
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
          border: "2px solid rgba(217,119,6,0.52)",
          opacity: shockFade * (1 - preFinalOpacity),
          transform: `scale(${0.72 + shockwave * 1.35})`,
          boxShadow: "0 0 60px rgba(217,119,6,0.45)",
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
        border="rgba(217,119,6,0.8)"
        glow="0 0 42px rgba(217,119,6,0.30)"
      />

      <div
        style={{
          position: "absolute",
          left: cFinal.x - 180,
          top: cFinal.y - 180,
          width: 360,
          height: 360,
          borderRadius: "50%",
          border: "1.5px solid rgba(217,119,6,0.55)",
          opacity: interpolate(frame, [sceneStart + 120, sceneStart + 136], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `rotate(${ringSpin}deg)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: cFinal.x - 185,
          top: 568,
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
            textShadow: "0 0 24px rgba(217,119,6,0.55)",
          }}
        >
          ${Math.round(counter)}
        </div>
        <div
          style={{
            marginTop: 20,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 999,
            background: "linear-gradient(180deg, rgba(234,167,67,1) 0%, rgba(217,119,6,1) 100%)",
            color: "#181103",
            padding: "13px 26px",
            fontWeight: 800,
            fontSize: 20,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            boxShadow: "0 8px 24px rgba(217,119,6,0.36)",
            transform: `translateY(${interpolate(frame, [sceneStart + 154, sceneStart + 170], [14, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.3)),
            })}px)`,
          }}
        >
          The Full Look
        </div>
      </div>
    </AbsoluteFill>
  );
};
