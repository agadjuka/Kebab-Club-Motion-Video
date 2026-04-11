import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord } from "../components/AnimatedWord";
import { SceneBackground } from "../components/SceneBackground";

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const GOLD_SHADOW = "0 0 32px rgba(191,161,95,0.55), 0 0 10px rgba(191,161,95,0.28)";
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
 * After Complete Looks: spring scatter in prev scene → black → ROI title (same word animation as TextScene) + stats.
 */
export const RoiVisualTrustScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  /** Same soft fade-in window as TextScene (title only — background is always on) */
  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const cardBase = 44;
  const stagger = 3;
  const countBase = 74;
  const countLen = 34;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      {/* Same grid + pan as Complete Looks — continuous across the cut */}
      <SceneBackground animatedPan panAmplitude={24} />

      <div
        style={{
          position: "absolute",
          top: "36%",
          left: 0,
          right: 0,
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          padding: "0 80px",
          zIndex: 10,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.26em",
            fontFamily: manropeFontFamily,
            fontSize: 46,
            fontWeight: 300,
            letterSpacing: "-0.5px",
            color: CREAM,
            lineHeight: 1,
          }}
        >
          <AnimatedWord enterFrame={4}>The</AnimatedWord>
          <AnimatedWord enterFrame={8}>ROI</AnimatedWord>
          <AnimatedWord enterFrame={12}>of</AnimatedWord>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.22em",
            fontFamily: manropeFontFamily,
            fontSize: 46,
            lineHeight: 1,
          }}
        >
          <AnimatedWord enterFrame={18} color={GOLD} textShadow={GOLD_SHADOW} fontWeight={600} fontStyle="italic">
            Visual
          </AnimatedWord>
          <AnimatedWord enterFrame={22} color={GOLD} textShadow={GOLD_SHADOW} fontWeight={600} fontStyle="italic">
            Trust
          </AnimatedWord>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: "translate(-50%, -50%)",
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
