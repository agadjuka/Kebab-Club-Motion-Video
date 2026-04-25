import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord } from "../components/AnimatedWord";
import { SceneBackground } from "../components/SceneBackground";
import { DESIGN_CANVAS_H, DESIGN_CANVAS_W } from "../designCanvas";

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

/** Last title word (`Trust`) — must match `<AnimatedWord enterFrame={…}>`. */
const TITLE_LAST_WORD_ENTER_FRAME = 20;
/**
 * Frames after that enter until the title motion reads as finished (spring/blur/opacity).
 * Tune if the pause before the list feels early/late.
 */
const TITLE_SETTLE_AFTER_LAST_WORD_FRAMES = 22;
/** Pause after title is done, before the first list row begins. */
const PAUSE_AFTER_TITLE_FRAMES = 0;

const LINE_REVEAL_FRAMES = 20;
const COUNT_DURATION_FRAMES = 34;
/** Small gap after line is fully drawn before the number ticks up */
const COUNT_DELAY_AFTER_REVEAL = 2;

/** Frames from row local 0 until `landFrame` (bar full + final value + pop start). */
const FRAMES_ROW_START_TO_LAND =
  LINE_REVEAL_FRAMES + COUNT_DELAY_AFTER_REVEAL + COUNT_DURATION_FRAMES;

/**
 * Next row starts this many frames after the previous row’s `landFrame`
 * (so the next line begins strictly after the previous bar/number sequence is complete).
 */
const PAUSE_AFTER_PREV_ROW_LAND_FRAMES = 1;

const FIRST_LIST_LINE_START =
  TITLE_LAST_WORD_ENTER_FRAME +
  TITLE_SETTLE_AFTER_LAST_WORD_FRAMES +
  PAUSE_AFTER_TITLE_FRAMES;

function getListRowStartFrame(lineIndex: number): number {
  return (
    FIRST_LIST_LINE_START +
    lineIndex * (FRAMES_ROW_START_TO_LAND + PAUSE_AFTER_PREV_ROW_LAND_FRAMES)
  );
}

/**
 * Included in `ROI_HANDOFF_START_LOCAL` so handoff waits for row-3 pop (see `RevealLine` landFrame + 18).
 * Tuned so global handoff is frame 1010 (`roiVisualTrustStart` 782 + `ROI_HANDOFF_START_LOCAL` 228).
 */
const POP_PHASE_TAIL_FRAMES = 7;
const SCENE_TAIL_BUFFER_FRAMES = 0;
/** Footnote starts this many frames after the third stats row begins. */
const FOOTNOTE_DELAY_AFTER_THIRD_ROW_FRAMES = 9;

/** Local frame when the 7-day offer handoff begins (metrics + title + footnote still on screen). */
export const ROI_HANDOFF_START_LOCAL =
  getListRowStartFrame(LIST_ROWS.length - 1) +
  FRAMES_ROW_START_TO_LAND +
  POP_PHASE_TAIL_FRAMES +
  SCENE_TAIL_BUFFER_FRAMES +
  FOOTNOTE_DELAY_AFTER_THIRD_ROW_FRAMES;

/** @deprecated Use `ROI_HANDOFF_START_LOCAL` — same value as pre-handoff scene end. */
export const ROI_SCENE_CONTENT_END_LOCAL = ROI_HANDOFF_START_LOCAL;

/** 0.0–0.5s @ 30fps: metrics + title + footnote exit; gold lines scale to center. Next scene: `SevenDayTrialScene`. */
export const ROI_METRICS_EXIT_FRAMES = 15;

/**
 * Minimum `<Sequence durationInFrames>` for ROI Visual Trust: stats + exit only.
 * Trial CTA follows in `SevenDayTrialScene`.
 */
export const ROI_SCENE_REQUIRED_LOCAL_FRAMES = ROI_HANDOFF_START_LOCAL + ROI_METRICS_EXIT_FRAMES;

type RevealLineProps = {
  label: string;
  mode: StatMode;
  target: number;
  lineIndex: number;
  frame: number;
  /** `frame - ROI_HANDOFF_START_LOCAL`; negative before handoff. */
  handoffLocal: number;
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

const FOOTNOTE_FONT_SIZE = 14;
const FOOTNOTE_COLOR = "rgba(152, 150, 144, 0.92)";
const FOOTNOTE_REVEAL_FRAMES = 16;
/** Shown when the third stats row begins (local frame). */
const DISCLAIMER_TEXT =
  "* PROJECTED PERFORMANCE METRICS BASED ON INDUSTRY BENCHMARKS FOR AI VIRTUAL TRY-ON ENGAGEMENT.";

/**
 * In-flow reserve only (invisible): same vertical space as the old title block so stats rows stay put.
 * The visible title is absolutely positioned — changing `TITLE_ABSOLUTE_TOP` does not move the list.
 */
const TITLE_BLOCK_PADDING_TOP_PX = Math.round(DESIGN_CANVAS_H * 0.1);
const TITLE_TO_STATS_GAP_PX = 24;
const TITLE_LINE_BOX_PX = Math.round(TITLE_FONT_SIZE * 1.15);
/** Lower than the old in-flow title band without stealing space from the stats block */
const TITLE_ABSOLUTE_TOP_PX = Math.round(DESIGN_CANVAS_H * 0.31);
const LIST_MAX_RENDER_WIDTH_PX = Math.min(LIST_MAX_WIDTH_PX, DESIGN_CANVAS_W - 112);
/**
 * Shifts the stats list + disclaimer upward (px). Tune until the layout looks right.
 * Does not move the title.
 */
const STATS_AND_FOOTNOTE_SHIFT_UP_PX = 64;

/**
 * List row: marker + label + short accent + stat (count-up). No idle floating after reveal.
 */
const RevealLine: React.FC<RevealLineProps> = ({ label, mode, target, lineIndex, frame, handoffLocal }) => {
  const start = getListRowStartFrame(lineIndex);
  const local = frame - start;

  const exitP = interpolate(handoffLocal, [0, ROI_METRICS_EXIT_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const barOrigin = handoffLocal >= 0 ? "50% 50%" : "0 50%";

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

  const barScaleX = barProgress * (1 - exitP);

  const rowOpacity = opacity * (1 - exitP);
  const rowY = y - 10 * exitP;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        width: "100%",
        minHeight: 54,
        opacity: rowOpacity,
        transform: `translateY(${rowY}px)`,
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
          opacity:
            interpolate(p, [0, 0.2], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }) * (1 - exitP),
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
              transformOrigin: barOrigin,
              transform: `scaleX(${barScaleX})`,
              opacity: opacity * (1 - exitP * 0.35),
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
            opacity: statOpacity * opacity * (1 - exitP),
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

  const handoffLocal = frame - ROI_HANDOFF_START_LOCAL;
  const exitP = interpolate(handoffLocal, [0, ROI_METRICS_EXIT_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const thirdRowStart = getListRowStartFrame(2);
  const footnoteStartFrame = thirdRowStart + FOOTNOTE_DELAY_AFTER_THIRD_ROW_FRAMES;
  const footnoteLocal = frame - footnoteStartFrame;
  const footnoteOpacity = interpolate(footnoteLocal, [0, FOOTNOTE_REVEAL_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const footnoteY = interpolate(footnoteLocal, [0, FOOTNOTE_REVEAL_FRAMES], [5, 0], {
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
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "0 56px",
          zIndex: 10,
          opacity: sceneOpacity,
        }}
      >
        <div
          aria-hidden
          style={{
            flexShrink: 0,
            width: "100%",
            paddingTop: TITLE_BLOCK_PADDING_TOP_PX,
            paddingBottom: TITLE_TO_STATS_GAP_PX,
            pointerEvents: "none",
          }}
        >
          <div style={{ height: TITLE_LINE_BOX_PX }} />
        </div>

        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: TITLE_ABSOLUTE_TOP_PX,
            display: "flex",
            justifyContent: "center",
            opacity: 1 - exitP,
            transform: `translateY(${-10 * exitP}px)`,
            zIndex: 11,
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
              maxWidth: LIST_MAX_RENDER_WIDTH_PX,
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
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "center",
            gap: 10,
            width: "100%",
            maxWidth: LIST_MAX_RENDER_WIDTH_PX,
            marginLeft: "auto",
            marginRight: "auto",
            minHeight: 0,
            transform: `translateY(-${STATS_AND_FOOTNOTE_SHIFT_UP_PX}px)`,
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
              handoffLocal={handoffLocal}
            />
          ))}

          <div
            style={{
              marginTop: 20,
              paddingLeft: 4,
              paddingRight: 4,
              opacity: footnoteOpacity * sceneOpacity * (1 - exitP),
              transform: `translateY(${footnoteY - 10 * exitP}px)`,
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: manropeFontFamily,
                fontSize: FOOTNOTE_FONT_SIZE,
                fontWeight: 500,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                lineHeight: 1.45,
                color: FOOTNOTE_COLOR,
                textAlign: "center",
                maxWidth: "min(520px, 100%)",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              {DISCLAIMER_TEXT}
            </p>
          </div>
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
