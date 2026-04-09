import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord, AnimatedWordProps } from "../components/AnimatedWord";

// ── Font ─────────────────────────────────────────────────────────────────────
// loadFont() is called at module level — Remotion waits for it before rendering.
const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "700"],
  subsets: ["latin"],
});

// ── Brand palette ────────────────────────────────────────────────────────────
const GOLD = "rgba(217, 119, 6, 1)";
const GOLD_SHADOW = "0 0 32px rgba(217,119,6,0.55), 0 0 10px rgba(217,119,6,0.28)";
const CREAM = "rgba(242, 240, 233, 0.95)";
const CREAM_MUTED = "rgba(242, 240, 233, 0.56)";
const SHOPIFY_GREEN = "#96BF48";
const SHOPIFY_SHADOW = "0 0 24px rgba(150,191,72,0.45)";

// ── Timing constants (local frames inside the TextScene Sequence) ─────────────
const T1_STAGGER = 4;   // frames between successive words in row 1
const T1_ROW2_START = 18; // frame when row-2 first word enters
const T1_EXIT_START = 70; // frame when text-1 starts exiting (shorter hold)
const T1_EXIT_DUR = 16;   // exit animation duration

const T2_START = 82;      // frame when text-2 "Built" enters (overlaps text-1 exit)
const T2_STAGGER = 4;
const T2_ROW2_START = T2_START + 20;
const T2_EXIT_START = 150; // text-2 exits as browser scene fades in
const T2_EXIT_DUR   = 18;

// ── Word definitions ──────────────────────────────────────────────────────────
type WordDef = Omit<AnimatedWordProps, "children" | "enterFrame" | "exitFrame" | "exitDuration"> & {
  text: string;
  enterFrame: number;
};

const text1Row1: readonly WordDef[] = [
  { text: "Meet",  enterFrame: 4 },
  { text: "the",   enterFrame: 4 + T1_STAGGER },
  {
    text: "VYON",
    enterFrame: 4 + T1_STAGGER * 2,
    color: GOLD,
    textShadow: GOLD_SHADOW,
    fontWeight: 700,
    showUnderline: true,
  },
  { text: "—", enterFrame: 4 + T1_STAGGER * 3 },
];

const text1Row2: readonly WordDef[] = [
  { text: "ultimate",    enterFrame: T1_ROW2_START },
  { text: "Virtual",     enterFrame: T1_ROW2_START + T1_STAGGER },
  { text: "Try-On",      enterFrame: T1_ROW2_START + T1_STAGGER * 2 },
  { text: "experience.", enterFrame: T1_ROW2_START + T1_STAGGER * 3 },
];

const text2Row1: readonly WordDef[] = [
  { text: "Built",     enterFrame: T2_START },
  { text: "to",        enterFrame: T2_START + T2_STAGGER },
  { text: "plug",      enterFrame: T2_START + T2_STAGGER * 2 },
  { text: "perfectly", enterFrame: T2_START + T2_STAGGER * 3 },
];

const text2Row2: readonly WordDef[] = [
  { text: "into",    enterFrame: T2_ROW2_START },
  { text: "your",    enterFrame: T2_ROW2_START + T2_STAGGER },
  {
    text: "Shopify",
    enterFrame: T2_ROW2_START + T2_STAGGER * 2,
    color: SHOPIFY_GREEN,
    textShadow: SHOPIFY_SHADOW,
  },
  { text: "store.", enterFrame: T2_ROW2_START + T2_STAGGER * 3 },
];

// ── Shared styles ─────────────────────────────────────────────────────────────
const flexRow: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  alignItems: "baseline",
  gap: "0.26em",
};

const textBlockBase: React.CSSProperties = {
  position: "absolute",
  top: "50%",
  left: 0,
  right: 0,
  transform: "translateY(-50%)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 16,
  padding: "0 80px",
};

// ── Component ─────────────────────────────────────────────────────────────────
export const TextScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Faster fade-in so the text is already present during the layout exit.
  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // ── Gold divider that draws left-to-right between text-1 rows ────────────
  const dividerScale = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 20, mass: 0.55, stiffness: 80 },
  });

  const dividerOpacity = interpolate(
    frame,
    [T1_EXIT_START - 6, T1_EXIT_START + 10],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    }
  );

  // Helper: renders a list of WordDef with optional shared exit
  const renderWords = (words: readonly WordDef[], exitFrame?: number, exitDuration = T1_EXIT_DUR) =>
    words.map((word) => (
      <AnimatedWord
        key={word.text + String(word.enterFrame)}
        enterFrame={word.enterFrame}
        exitFrame={exitFrame}
        exitDuration={exitDuration}
        color={word.color}
        textShadow={word.textShadow}
        fontWeight={word.fontWeight}
        showUnderline={word.showUnderline}
      >
        {word.text}
      </AnimatedWord>
    ));

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: sceneOpacity,
      }}
    >
      {/* Warm ambient glow — visual continuity with the layout scene */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 55% 38% at 50% 50%, rgba(217,119,6,0.065) 0%, transparent 68%)",
          pointerEvents: "none",
        }}
      />

      {/* ── TEXT 1 ─────────────────────────────────────────────────────── */}
      <div style={textBlockBase}>
        {/* Row 1: "Meet the VYON —" */}
        <div
          style={{
            ...flexRow,
            fontFamily: manropeFontFamily,
            fontSize: 64,
            fontWeight: 300,
            letterSpacing: "-0.5px",
            color: CREAM,
            lineHeight: 1,
          }}
        >
          {renderWords(text1Row1, T1_EXIT_START)}
        </div>

        {/* Gold separator line — draws left-to-right as words settle */}
        <div
          style={{
            width: 280,
            height: 1,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(217,119,6,0.6) 18%, rgba(191,161,95,0.85) 50%, rgba(217,119,6,0.6) 82%, transparent 100%)",
            transform: `scaleX(${dividerScale})`,
            transformOrigin: "50% 50%",
            opacity: dividerOpacity,
          }}
        />

        {/* Row 2: "ultimate Virtual Try-On experience." */}
        <div
          style={{
            ...flexRow,
            fontFamily: manropeFontFamily,
            fontSize: 34,
            fontWeight: 300,
            letterSpacing: "0.02em",
            color: CREAM_MUTED,
            lineHeight: 1.3,
          }}
        >
          {renderWords(text1Row2, T1_EXIT_START)}
        </div>
      </div>

      {/* ── TEXT 2 ─────────────────────────────────────────────────────── */}
      <div style={textBlockBase}>
        {/* Row 1: "Built to plug perfectly" */}
        <div
          style={{
            ...flexRow,
            fontFamily: manropeFontFamily,
            fontSize: 50,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1.1,
          }}
        >
          {renderWords(text2Row1, T2_EXIT_START, T2_EXIT_DUR)}
        </div>

        {/* Row 2: "into your Shopify store" */}
        <div
          style={{
            ...flexRow,
            fontFamily: manropeFontFamily,
            fontSize: 50,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1.1,
          }}
        >
          {renderWords(text2Row2, T2_EXIT_START, T2_EXIT_DUR)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
