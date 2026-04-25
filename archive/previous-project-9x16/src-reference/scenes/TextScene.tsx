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
const GOLD = "rgba(191,161,95,1)";
const GOLD_SHADOW = "0 0 32px rgba(191,161,95,0.55), 0 0 10px rgba(191,161,95,0.28)";
const CREAM = "rgba(242, 240, 233, 0.95)";
const CREAM_MUTED = "rgba(242, 240, 233, 0.56)";
const SHOPIFY_GREEN = "#96BF48";
const SHOPIFY_SHADOW = "0 0 24px rgba(150,191,72,0.45)";

// ── Timing constants (local frames inside the TextScene Sequence) ─────────────
const T1_STAGGER = 4;   // keep original word reveal speed
const T1_ROW2_START = 18; // keep original row-2 appearance timing
const T1_EXIT_START = 42; // remove hold after full render
const T1_EXIT_DUR = 16;   // keep original exit feel

const T2_START = T1_EXIT_START + T1_EXIT_DUR; // start immediately after text-1 fully exits
const T2_STAGGER = 4;
const T2_ROW2_START = T2_START + 20;

const T2_EXIT_START = T2_START + 50; // subtle hold before exit (как было)
const T2_EXIT_DUR = 18;

/** Локальный кадр: второй текстовый блок принудительно скрыт (при `textSceneStart === 164` → глобальный 270). Ввод слов не трогаем — только обрезка видимости здесь. */
export const TEXT_SCENE_TEXT_FULLY_GONE_LOCAL = 106;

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

/** One line per row — avoids wrap/reflow while words stagger in (both text blocks). */
const flexRowNoWrap: React.CSSProperties = {
  ...flexRow,
  flexWrap: "nowrap",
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

  const sceneOpacity = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const sceneZoom = interpolate(frame, [0, 130], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.linear,
  });

  /** Второй блок: с кадра TEXT_SCENE_TEXT_FULLY_GONE_LOCAL полностью скрыт (без изменения тайминга появления слов). */
  const text2CutOpacity = frame < TEXT_SCENE_TEXT_FULLY_GONE_LOCAL ? 1 : 0;

  // ── Gold divider with laser pulse ────────────────────────────────────────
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

  const laserPos = interpolate(frame, [24, 38], [-20, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Helper: renders a list of WordDef with optional shared exit
  const renderWords = (
    words: readonly WordDef[],
    exitFrame?: number,
    exitDuration = T1_EXIT_DUR,
    animateLetterSpacing = true,
  ) =>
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
        animateLetterSpacing={animateLetterSpacing}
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
        transform: `scale(${sceneZoom})`,
        transformOrigin: "50% 50%",
      }}
    >
      {/* ── TEXT 1 ─────────────────────────────────────────────────────── */}
      <div style={textBlockBase}>
        {/* Row 1: "Meet the VYON —" */}
        <div
          style={{
            ...flexRowNoWrap,
            fontFamily: manropeFontFamily,
            fontSize: 64,
            fontWeight: 300,
            letterSpacing: "-0.5px",
            color: CREAM,
            lineHeight: 1,
          }}
        >
          {renderWords(text1Row1, T1_EXIT_START, T1_EXIT_DUR, false)}
        </div>

        {/* Gold separator line with laser pulse */}
        <div
          style={{
            width: 280,
            height: 1,
            position: "relative",
            transform: `scaleX(${dividerScale})`,
            transformOrigin: "50% 50%",
            opacity: dividerOpacity,
            overflow: "hidden",
          }}
        >
          <div style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(191,161,95,0.5) 18%, rgba(191,161,95,0.7) 50%, rgba(191,161,95,0.5) 82%, transparent 100%)",
          }} />
          <div style={{
            position: "absolute",
            top: -2,
            left: `${laserPos}%`,
            width: 40,
            height: 5,
            borderRadius: 999,
            background: "radial-gradient(ellipse at center, rgba(255,255,255,0.9) 0%, rgba(191,161,95,0.8) 40%, transparent 100%)",
            filter: "blur(1.5px)",
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }} />
        </div>

        {/* Row 2: "ultimate Virtual Try-On experience." */}
        <div
          style={{
            ...flexRowNoWrap,
            fontFamily: manropeFontFamily,
            fontSize: 34,
            fontWeight: 300,
            letterSpacing: "0.02em",
            color: CREAM_MUTED,
            lineHeight: 1.3,
          }}
        >
          {renderWords(text1Row2, T1_EXIT_START, T1_EXIT_DUR, false)}
        </div>
      </div>

      {/* ── TEXT 2 ─────────────────────────────────────────────────────── */}
      <div
        style={{
          ...textBlockBase,
          opacity: text2CutOpacity,
        }}
      >
        {/* Row 1: "Built to plug perfectly" */}
        <div
          style={{
            ...flexRowNoWrap,
            fontFamily: manropeFontFamily,
            fontSize: 50,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1.1,
          }}
        >
          {renderWords(text2Row1, T2_EXIT_START, T2_EXIT_DUR, false)}
        </div>

        {/* Row 2: "into your Shopify store" */}
        <div
          style={{
            ...flexRowNoWrap,
            fontFamily: manropeFontFamily,
            fontSize: 50,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1.1,
          }}
        >
          {renderWords(text2Row2, T2_EXIT_START, T2_EXIT_DUR, false)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
