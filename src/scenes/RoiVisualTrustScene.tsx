import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneBackground } from "../components/SceneBackground";

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242,240,233,0.95)";

type StatCardProps = {
  label: string;
  delayFrames: number;
  countStartFrame: number;
  countDuration: number;
  /** 0 = +% , 1 = −% , 2 = multiplier */
  mode: 0 | 1 | 2;
  target: number;
  frame: number;
  t: number;
};

const StatCard: React.FC<StatCardProps> = ({
  label,
  delayFrames,
  countStartFrame,
  countDuration,
  mode,
  target,
  frame,
  t,
}) => {
  const enter = interpolate(frame, [delayFrames, delayFrames + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(enter, [0, 1], [36, 0]);
  const op = interpolate(enter, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sc = interpolate(enter, [0, 1], [0.95, 1]);

  const raw = interpolate(
    frame,
    [countStartFrame, countStartFrame + countDuration],
    [0, target],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
  );

  let display = "";
  if (mode === 0) display = `+${Math.round(raw)}%`;
  else if (mode === 1) display = `${Math.round(raw)}%`;
  else display = `${raw.toFixed(1)}x`;

  const landFrame = countStartFrame + countDuration;
  const done = frame >= landFrame;
  const popPhase = interpolate(frame, [landFrame, landFrame + 7, landFrame + 18], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const popScale = 1 + 0.05 * popPhase;

  const sweep = interpolate(frame, [landFrame, landFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.8 + delayFrames * 0.1);

  return (
    <div
      style={{
        width: 300,
        borderRadius: 20,
        padding: "22px 20px 26px",
        position: "relative",
        overflow: "hidden",
        transform: `translateY(${y}px) scale(${sc * popScale})`,
        opacity: op,
        background:
          "linear-gradient(165deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 45%, rgba(0,0,0,0.2) 100%)",
        border: "1px solid rgba(191,161,95,0.28)",
        boxShadow:
          "0 0 0 1px rgba(255,255,255,0.04) inset, 0 16px 48px rgba(0,0,0,0.42), 0 2px 14px rgba(191,161,95,0.06)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(to top, rgba(191,161,95,${0.07 * pulse}) 0%, transparent 42%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 20,
          pointerEvents: "none",
          opacity: sweep * 0.88,
          background: `linear-gradient(105deg, transparent 0%, transparent ${40 + sweep * 55}%, rgba(255,248,230,0.5) ${50 + sweep * 45}%, transparent ${60 + sweep * 40}%, transparent 100%)`,
        }}
      />
      <div
        style={{
          fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          fontSize: 52,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.03em",
          color: CREAM,
          lineHeight: 1.05,
          textAlign: "center",
          textShadow: done ? `0 0 ${20 + popPhase * 14}px rgba(191,161,95,${0.25 + popPhase * 0.22})` : undefined,
        }}
      >
        {display}
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(242,240,233,0.72)",
          textAlign: "center",
          lineHeight: 1.25,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/**
 * After Complete Looks: ROI stats — transition from prev scene handled in CompleteLooks (zoom); this scene continues from black.
 */
export const RoiVisualTrustScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const gridOp = interpolate(frame, [4, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleReveal = interpolate(frame, [10, 44], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleY = interpolate(frame, [10, 40], [22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleOp = interpolate(frame, [10, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const cardBase = 48;
  const stagger = 3;
  const countBase = 78;
  const countLen = 34;

  return (
    <AbsoluteFill style={{ background: "#030303" }}>
      <div style={{ opacity: gridOp }}>
        <SceneBackground animatedPan panAmplitude={20} />
      </div>

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: interpolate(frame, [0, 8], [1, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }),
          background: "radial-gradient(ellipse at 50% 45%, rgba(191,161,95,0.15) 0%, #030303 55%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 88,
          transform: `translateX(-50%) translateY(${titleY}px)`,
          textAlign: "center",
          opacity: titleOp,
          zIndex: 10,
          clipPath: `inset(${100 - titleReveal}% 0 0 0)`,
        }}
      >
        <div
          style={{
            fontFamily: "Manrope, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
            fontSize: 46,
            fontWeight: 300,
            color: CREAM,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
          }}
        >
          The ROI of{" "}
          <span
            style={{
              fontStyle: "italic",
              fontWeight: 600,
              color: GOLD,
              textShadow: "0 0 40px rgba(191,161,95,0.35)",
            }}
          >
            Visual Trust
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 210,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "row",
          gap: 22,
          zIndex: 8,
          justifyContent: "center",
          alignItems: "stretch",
        }}
      >
        <StatCard
          label="Conversion rate"
          delayFrames={cardBase + stagger * 0}
          countStartFrame={countBase + 0}
          countDuration={countLen}
          mode={0}
          target={25}
          frame={frame}
          t={t}
        />
        <StatCard
          label="Fewer returns"
          delayFrames={cardBase + stagger * 1}
          countStartFrame={countBase + 3}
          countDuration={countLen}
          mode={1}
          target={-15}
          frame={frame}
          t={t}
        />
        <StatCard
          label="Higher cart value"
          delayFrames={cardBase + stagger * 2}
          countStartFrame={countBase + 6}
          countDuration={countLen}
          mode={2}
          target={1.5}
          frame={frame}
          t={t}
        />
      </div>

      {/*
        Sound: add public/roi-counter-tick.wav and:
        import { Audio } from "remotion";
        <Sequence from={countBase} durationInFrames={countLen + 12}>
          <Audio src={staticFile("roi-counter-tick.wav")} volume={0.45} />
        </Sequence>
      */}
    </AbsoluteFill>
  );
};
