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

  const titleIn = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 17, stiffness: 125, mass: 0.9 },
  });

  const baseEnter = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.75 },
  });

  const aiBadgeIn = interpolate(frame, [22, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const rec1In = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.72 },
  });
  const rec2In = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.72 },
  });

  const assembleProgress = interpolate(frame, [62, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const shockwave = interpolate(frame, [82, 94], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const shockFade = interpolate(frame, [90, 106], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const finalReveal = spring({
    frame: Math.max(0, frame - 88),
    fps,
    config: { damping: 15, stiffness: 130, mass: 0.8 },
  });
  const ringSpin = (frame - 90) * 2.8;

  const counter = interpolate(frame, [106, 132], [75, 290], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const counterPop = interpolate(frame, [131, 136], [1.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });

  const cBase = { x: 300, y: 410 };
  const cRec1 = { x: 520, y: 360 };
  const cRec2 = { x: 540, y: 545 };
  const cFinal = { x: 945, y: 430 };

  const baseX = interpolate(assembleProgress, [0, 1], [cBase.x, cFinal.x]);
  const baseY = interpolate(assembleProgress, [0, 1], [cBase.y, cFinal.y]);
  const rec1X = interpolate(assembleProgress, [0, 1], [cRec1.x, cFinal.x]);
  const rec1Y = interpolate(assembleProgress, [0, 1], [cRec1.y, cFinal.y]);
  const rec2X = interpolate(assembleProgress, [0, 1], [cRec2.x, cFinal.x]);
  const rec2Y = interpolate(assembleProgress, [0, 1], [cRec2.y, cFinal.y]);

  const preFinalOpacity = interpolate(frame, [78, 84], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
          top: 130,
          transform: `translateX(-50%) translateY(${interpolate(titleIn, [0, 1], [20, 0])}px)`,
          opacity: interpolate(titleIn, [0, 1], [0, 1]),
          textAlign: "center",
          letterSpacing: "-0.02em",
          fontFamily: 'Manrope, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        }}
      >
        <div style={{ fontSize: 66, color: CREAM, lineHeight: 1.02, fontWeight: 600 }}>Sell Looks</div>
        <div style={{ fontSize: 66, color: GOLD, lineHeight: 1.02, fontWeight: 700 }}>Not Just Items</div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 408,
          top: 408,
          width: interpolate(frame, [18, 34], [0, 110], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.cubic),
          }),
          height: 2,
          background: "linear-gradient(90deg, rgba(217,119,6,0.2), rgba(217,119,6,0.95))",
          boxShadow: "0 0 16px rgba(217,119,6,0.65)",
          opacity: preFinalOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 508,
          top: 399,
          width: 18,
          height: 18,
          borderRadius: "50%",
          border: "1px solid rgba(217,119,6,0.75)",
          opacity: preFinalOpacity * interpolate(frame, [20, 32], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 480,
          top: 265,
          padding: "8px 18px",
          borderRadius: 999,
          border: "1px solid rgba(217,119,6,0.45)",
          color: GOLD,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 18,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          opacity: aiBadgeIn * preFinalOpacity,
          transform: `translateY(${interpolate(aiBadgeIn, [0, 1], [10, 0])}px)`,
          background: "rgba(20, 12, 3, 0.55)",
          backdropFilter: "blur(6px)",
        }}
      >
        AI Recommendations
      </div>

      <CircleCard
        src="complete-looks/1.jpg"
        size={190}
        x={interpolate(baseEnter, [0, 1], [220, baseX])}
        y={interpolate(baseEnter, [0, 1], [390, baseY])}
        scale={1 - assembleProgress * 0.56}
        opacity={preFinalOpacity}
        glow="0 0 35px rgba(217,119,6,0.22)"
      />
      <CircleCard
        src="complete-looks/2.jpg"
        size={140}
        x={interpolate(rec1In, [0, 1], [600, rec1X])}
        y={interpolate(rec1In, [0, 1], [300, rec1Y])}
        scale={(0.82 + rec1In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec1In * preFinalOpacity}
      />
      <CircleCard
        src="complete-looks/3.jpg"
        size={140}
        x={interpolate(rec2In, [0, 1], [618, rec2X])}
        y={interpolate(rec2In, [0, 1], [575, rec2Y])}
        scale={(0.82 + rec2In * 0.18) * (1 - assembleProgress * 0.62)}
        opacity={rec2In * preFinalOpacity}
      />

      <div
        style={{
          position: "absolute",
          left: 256,
          top: 518,
          color: "rgba(242,240,233,0.6)",
          fontSize: 24,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          letterSpacing: "0.12em",
          opacity: preFinalOpacity,
        }}
      >
        BASE ITEM
      </div>
      <div
        style={{
          position: "absolute",
          left: 288,
          top: 548,
          color: CREAM,
          fontSize: 38,
          fontWeight: 600,
          fontFamily: 'Georgia, "Times New Roman", serif',
          opacity: preFinalOpacity,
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
        opacity={interpolate(frame, [88, 100], [0, 1], {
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
          opacity: interpolate(frame, [94, 110], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `rotate(${ringSpin}deg)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 760,
          top: 632,
          width: 370,
          textAlign: "center",
          opacity: interpolate(frame, [104, 118], [0, 1], {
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
            transform: `translateY(${interpolate(frame, [122, 136], [14, 0], {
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
