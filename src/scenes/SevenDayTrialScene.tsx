import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord } from "../components/AnimatedWord";
import { SceneBackground } from "../components/SceneBackground";

/** Match `TextScene` “Built to plug” / `text2Row1` typography. */
const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242, 240, 233, 0.95)";
const DARK_GOLD_WATERMARK = "rgba(72, 52, 28, 0.92)";

/**
 * Continues the handoff timeline after `RoiVisualTrustScene` (lines converged → local 0).
 * +2s tail hold so the CTA stays readable before composition ends.
 */
const GIANT7_FRAMES = 15;
/** First two lines (white): shared bottom→top wipe. */
const WHITE_TEXT_START = 9;
const WHITE_TEXT_END = 30;
/** Gold line: same word-by-word entry as `TextScene` `text2Row1` (Built / to / plug / …), stagger 4f. */
const GOLD_TEXT_START = 33;
/** Matches `TextScene` `T2_STAGGER`. */
const GOLD_WORD_STAGGER = 4;
const GOLD_LINE_WORDS = ["Zero", "Risk.", "Pure", "ROI."] as const;

/** Local frame of the last word’s `enterFrame` (ROI.). */
const GOLD_LAST_WORD_ENTER_FRAME =
  GOLD_TEXT_START + (GOLD_LINE_WORDS.length - 1) * GOLD_WORD_STAGGER;
/**
 * After the last word starts, `AnimatedWord` still runs spring + blur + tracking (~14f+).
 * Only then the CTA shine begins.
 */
const GOLD_LINE_FULLY_VISIBLE_FRAME = GOLD_LAST_WORD_ENTER_FRAME + 18;

const BUTTON_START = 21;
const BUTTON_END = 39;

/** Diagonal glint duration — a bit snappier than the previous long sweep. */
const SWEEP_DURATION_FRAMES = 30;
const SWEEP_START = GOLD_LINE_FULLY_VISIBLE_FRAME;
const SWEEP_END = SWEEP_START + SWEEP_DURATION_FRAMES;

const TAIL_HOLD_FRAMES = 60;

export const SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES = SWEEP_END + TAIL_HOLD_FRAMES;

/**
 * 7-Day trial CTA: watermark “7”, offer copy (bottom→top wipe), gold button + light sweep.
 * Pairs with `RoiVisualTrustScene` — same background feel.
 */
export const SevenDayTrialScene: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneOpacity = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const glowOpacity = interpolate(frame, [0, 10], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  let giantScale = 0;
  if (frame >= 0 && frame < GIANT7_FRAMES) {
    if (frame < 8) {
      giantScale = interpolate(frame, [0, 8], [0, 1.5], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.quad),
      });
    } else {
      giantScale = interpolate(frame, [8, GIANT7_FRAMES], [1.5, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
    }
  } else if (frame >= GIANT7_FRAMES) {
    giantScale = 1;
  }

  const whiteWipe = interpolate(frame, [WHITE_TEXT_START, WHITE_TEXT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const whiteClipBottom = (1 - whiteWipe) * 100;

  const btnP = interpolate(frame, [BUTTON_START, BUTTON_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const btnY = interpolate(btnP, [0, 1], [44, 0]);
  const btnOp = btnP;

  const sweepP = interpolate(frame, [SWEEP_START, SWEEP_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  /** Center of the glint travels along a diagonal (↗), not a flat horizontal track. */
  const sweepPosX = interpolate(sweepP, [0, 1], [-6, 106]);
  const sweepPosY = interpolate(sweepP, [0, 1], [112, -14]);
  const sweepFadeIn = interpolate(frame, [SWEEP_START, SWEEP_START + 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sweepFadeOut = interpolate(frame, [SWEEP_END - 9, SWEEP_END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sweepVisibility = sweepFadeIn * sweepFadeOut;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 140,
          height: 140,
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 5,
          opacity: glowOpacity * sceneOpacity,
          background:
            "radial-gradient(circle, rgba(255,230,200,0.95) 0%, rgba(191,161,95,0.35) 38%, transparent 72%)",
          filter: "blur(10px)",
          boxShadow: "0 0 60px rgba(191,161,95,0.45)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 4,
          pointerEvents: "none",
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            fontFamily: manropeFontFamily,
            fontSize: "min(68vh, 680px)",
            fontWeight: 700,
            color: DARK_GOLD_WATERMARK,
            opacity: 0.12,
            transform: `scale(${giantScale})`,
            filter: "blur(7px)",
            lineHeight: 1,
            userSelect: "none",
            marginTop: "-4%",
          }}
        >
          7
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 15,
          padding: "0 56px",
          opacity: sceneOpacity,
          gap: 18,
          marginTop: "-5%",
        }}
      >
        <div
          style={{
            clipPath: `inset(0 0 ${whiteClipBottom}% 0)`,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(40px, 5vw, 50px)",
              fontWeight: 300,
              letterSpacing: "-0.2px",
              color: CREAM,
              textAlign: "center",
              lineHeight: 1.1,
            }}
          >
            7-Day Free Trial
          </div>
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(18px, 2.35vw, 26px)",
              fontWeight: 300,
              letterSpacing: "-0.2px",
              color: CREAM,
              textAlign: "center",
              lineHeight: 1.15,
            }}
          >
            for your Shopify Store
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "20%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          zIndex: 16,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            position: "relative",
            transform: `translateY(${btnY}px)`,
            opacity: btnOp,
            borderRadius: 14,
            padding: 1,
            background:
              "linear-gradient(135deg, rgba(191,161,95,0.55) 0%, rgba(191,161,95,0.15) 42%, rgba(191,161,95,0.35) 100%)",
            boxShadow:
              "0 0 0 1px rgba(191,161,95,0.12) inset, 0 16px 48px rgba(0,0,0,0.42), 0 0 36px rgba(191,161,95,0.08)",
          }}
        >
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 13,
              background: "rgba(10, 10, 10, 0.52)",
              backdropFilter: "blur(28px) saturate(150%)",
              WebkitBackdropFilter: "blur(28px) saturate(150%)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              boxShadow: "0 0 0 1px rgba(191, 161, 95, 0.14) inset, inset 0 1px 0 rgba(255,255,255,0.09)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 13,
                pointerEvents: "none",
                background:
                  "linear-gradient(155deg, rgba(242,240,233,0.09) 0%, transparent 35%, rgba(191,161,95,0.06) 70%, rgba(0,0,0,0.2) 100%)",
                opacity: 0.95,
              }}
            />
            <div
              style={{
                position: "relative",
                padding: "15px 40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontFamily: manropeFontFamily,
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "0.2em",
                  color: CREAM,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                Request trial
              </span>
            </div>
            {frame >= SWEEP_START && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  overflow: "hidden",
                  borderRadius: 13,
                }}
              >
                {/* Soft bloom — short diagonal stroke, stays subtle */}
                <div
                  style={{
                    position: "absolute",
                    left: `${sweepPosX}%`,
                    top: `${sweepPosY}%`,
                    width: "26%",
                    height: "220%",
                    transform: "translate(-50%, -50%) rotate(-32deg)",
                    opacity: 0.22 * sweepVisibility,
                    background:
                      "linear-gradient(180deg, transparent 12%, rgba(191,161,95,0.12) 44%, rgba(255,255,255,0.1) 50%, rgba(191,161,95,0.1) 56%, transparent 88%)",
                    filter: "blur(9px)",
                  }}
                />
                {/* Tight specular core — narrow band, reads as real glass glint */}
                <div
                  style={{
                    position: "absolute",
                    left: `${sweepPosX}%`,
                    top: `${sweepPosY}%`,
                    width: "11%",
                    height: "200%",
                    transform: "translate(-50%, -50%) rotate(-32deg)",
                    opacity: 0.62 * sweepVisibility,
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.75) 49.5%, rgba(255,255,255,0.9) 50.5%, rgba(255,255,255,0.08) 62%, rgba(255,255,255,0) 100%)",
                    filter: "blur(1.2px)",
                  }}
                />
                {/* Hairline catch-light */}
                <div
                  style={{
                    position: "absolute",
                    left: `${sweepPosX}%`,
                    top: `${sweepPosY}%`,
                    width: "4%",
                    height: "190%",
                    transform: "translate(-50%, -50%) rotate(-32deg)",
                    opacity: 0.35 * sweepVisibility,
                    background:
                      "linear-gradient(180deg, transparent, rgba(255,255,255,0.95), transparent)",
                    filter: "blur(0.5px)",
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: "0.26em",
            fontFamily: manropeFontFamily,
            fontSize: "clamp(17px, 2.1vw, 22px)",
            fontWeight: 300,
            letterSpacing: "-0.2px",
            lineHeight: 1.1,
            textAlign: "center",
            maxWidth: "min(520px, 100%)",
          }}
        >
          {GOLD_LINE_WORDS.map((word, i) => (
            <AnimatedWord key={word} enterFrame={GOLD_TEXT_START + i * GOLD_WORD_STAGGER} color={GOLD}>
              {word}
            </AnimatedWord>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
