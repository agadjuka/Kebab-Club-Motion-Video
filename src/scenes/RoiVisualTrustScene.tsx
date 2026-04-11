import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord } from "../components/AnimatedWord";
import { SceneBackground } from "../components/SceneBackground";

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "500", "600", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const GOLD_SHADOW = "0 0 32px rgba(191,161,95,0.55), 0 0 10px rgba(191,161,95,0.28)";
const CREAM = "rgba(242,240,233,0.95)";

type StatMode = 0 | 1 | 2;

const LIST_ROWS: readonly { label: string; mode: StatMode; target: number }[] = [
  { label: "Conversion rate", mode: 0, target: 25 },
  { label: "Fewer returns", mode: 1, target: -15 },
  { label: "Higher cart value", mode: 2, target: 1.5 },
];

/** First list line starts soon after the title begins (last word enters at 22). */
const FIRST_LIST_LINE_START = 26;
const LINE_REVEAL_FRAMES = 20;
const LINE_PAUSE_FRAMES = 10;
const COUNT_DURATION_FRAMES = 34;
/** Small gap after line is fully drawn before the number ticks up */
const COUNT_DELAY_AFTER_REVEAL = 2;

type RevealLineProps = {
  label: string;
  mode: StatMode;
  target: number;
  lineIndex: number;
  frame: number;
};

const LABEL_FONT_SIZE = 27;
const STAT_FONT_SIZE = 32;
const TITLE_FONT_SIZE = 48;
/** Fixed column for stats so every row’s numbers share one vertical edge. */
const STAT_COLUMN_MIN_PX = 124;
/** Centered list width — not full-bleed; symmetric margin from screen center. */
const LIST_MAX_WIDTH_PX = 640;
/** Gap between label and number (moderate, not stretched wide). */
const LABEL_STAT_GAP_PX = 34;
const BULLET_PX = 10;
const ROW_GAP_PX = 18;

/**
 * List row: marker + label + short accent + stat (count-up). No idle floating after reveal.
 */
const RevealLine: React.FC<RevealLineProps> = ({ label, mode, target, lineIndex, frame }) => {
  const start =
    FIRST_LIST_LINE_START + lineIndex * (LINE_REVEAL_FRAMES + LINE_PAUSE_FRAMES);
  const local = frame - start;

  const p = interpolate(local, [0, LINE_REVEAL_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const opacity = interpolate(p, [0, 0.12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const y = interpolate(p, [0, 1], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const blur = interpolate(p, [0, 1], [9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const clipReveal = interpolate(p, [0, 1], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const markerScale = interpolate(p, [0, 0.45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.2)),
  });

  const glow = interpolate(p, [0.55, 1], [0, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const countStartFrame = start + LINE_REVEAL_FRAMES + COUNT_DELAY_AFTER_REVEAL;
  const landFrame = countStartFrame + COUNT_DURATION_FRAMES;

  const raw = interpolate(
    frame,
    [countStartFrame, countStartFrame + COUNT_DURATION_FRAMES],
    [0, target],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  let statDisplay = "";
  if (mode === 0) statDisplay = `+${Math.round(raw)}%`;
  else if (mode === 1) statDisplay = `${Math.round(raw)}%`;
  else statDisplay = `${raw.toFixed(1)}x`;

  const statOpacity = interpolate(frame, [countStartFrame - 2, countStartFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const popPhase = interpolate(frame, [landFrame, landFrame + 7, landFrame + 18], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const statPop = 1 + 0.05 * popPhase;

  /** Full-width underline grows left→row end; completes exactly when the stat lands and the pop starts. */
  const barProgress = interpolate(frame, [start, landFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const barPeakGlow = interpolate(frame, [landFrame - 1, landFrame, landFrame + 10], [0.2, 0.5, 0.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        width: "100%",
        minHeight: 54,
        opacity,
        transform: `translateY(${y}px)`,
        filter: blur > 0.35 ? `blur(${blur}px)` : undefined,
        willChange: "transform, opacity, filter",
        gap: ROW_GAP_PX,
      }}
    >
      <div
        style={{
          width: BULLET_PX,
          height: BULLET_PX,
          borderRadius: "50%",
          flexShrink: 0,
          alignSelf: "center",
          background: `radial-gradient(circle at 30% 30%, rgba(255,248,230,0.95), ${GOLD} 55%, rgba(120,90,40,0.9))`,
          boxShadow: `0 0 ${14 + glow * 20}px rgba(191,161,95,${0.45 + glow * 0.35})`,
          transform: `scale(${markerScale})`,
          opacity: interpolate(p, [0, 0.2], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <div
        style={{
          flex: "1 1 auto",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          columnGap: LABEL_STAT_GAP_PX,
          minWidth: 0,
        }}
      >
        <div
          style={{
            position: "relative",
            display: "block",
            paddingBottom: 7,
            flex: "1 1 auto",
            minWidth: 0,
            textAlign: "left",
          }}
        >
          <span
            style={{
              display: "block",
              fontFamily: manropeFontFamily,
              fontSize: LABEL_FONT_SIZE,
              fontWeight: 500,
              letterSpacing: interpolate(p, [0, 1], [0.04, 0.01], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              color: CREAM,
              lineHeight: 1.35,
              clipPath: `inset(0 ${clipReveal}% 0 0)`,
              textAlign: "left",
            }}
          >
            {label}
          </span>
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              height: 2,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${GOLD}, rgba(191,161,95,0.42))`,
              transformOrigin: "0 50%",
              transform: `scaleX(${barProgress})`,
              opacity,
              boxShadow: `0 0 ${8 + barPeakGlow * 14}px rgba(191,161,95,${0.18 + barPeakGlow * 0.32})`,
            }}
          />
        </div>
        <div
          style={{
            flex: "0 0 auto",
            width: STAT_COLUMN_MIN_PX,
            fontFamily: manropeFontFamily,
            fontSize: STAT_FONT_SIZE,
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "0.01em",
            lineHeight: 1.2,
            color: CREAM,
            opacity: statOpacity * opacity,
            transform: `scale(${statPop})`,
            textAlign: "right",
            transformOrigin: "100% 50%",
            textShadow:
              frame >= landFrame
                ? `0 0 ${12 + popPhase * 8}px rgba(191,161,95,${0.18 + popPhase * 0.15})`
                : undefined,
          }}
        >
          {statDisplay}
        </div>
      </div>
    </div>
  );
};

/**
 * After Complete Looks: spring scatter in prev scene → black → ROI title + stats list.
 */
export const RoiVisualTrustScene: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />

      <div
        style={{
          position: "absolute",
          top: "40%",
          left: 0,
          right: 0,
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          padding: "0 56px",
          zIndex: 10,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "nowrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.22em",
            width: "100%",
            maxWidth: `min(${LIST_MAX_WIDTH_PX}px, calc(100vw - 112px))`,
            fontFamily: manropeFontFamily,
            fontSize: TITLE_FONT_SIZE,
            fontWeight: 300,
            letterSpacing: "-0.5px",
            color: CREAM,
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          <AnimatedWord enterFrame={4}>The</AnimatedWord>
          <AnimatedWord enterFrame={8}>ROI</AnimatedWord>
          <AnimatedWord enterFrame={12}>of</AnimatedWord>
          <AnimatedWord enterFrame={16} color={GOLD} textShadow={GOLD_SHADOW} fontWeight={600} fontStyle="italic">
            Visual
          </AnimatedWord>
          <AnimatedWord enterFrame={20} color={GOLD} textShadow={GOLD_SHADOW} fontWeight={600} fontStyle="italic">
            Trust
          </AnimatedWord>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: 10,
            width: "100%",
            maxWidth: `min(${LIST_MAX_WIDTH_PX}px, calc(100vw - 112px))`,
            marginTop: 4,
            marginLeft: "auto",
            marginRight: "auto",
            alignSelf: "center",
          }}
        >
          {LIST_ROWS.map((row, i) => (
            <RevealLine
              key={row.label}
              label={row.label}
              mode={row.mode}
              target={row.target}
              lineIndex={i}
              frame={frame}
            />
          ))}
        </div>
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
