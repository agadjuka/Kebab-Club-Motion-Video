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
const BUTTON_START = 21;
const BUTTON_END = 39;
const SWEEP_END = 48;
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

  const sweepP = interpolate(frame, [BUTTON_END, SWEEP_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.linear,
  });
  const sweepX = interpolate(sweepP, [0, 1], [-0.25, 1.15]);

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
          }}
        >
          {GOLD_LINE_WORDS.map((word, i) => (
            <AnimatedWord key={word} enterFrame={GOLD_TEXT_START + i * GOLD_WORD_STAGGER} color={GOLD}>
              {word}
            </AnimatedWord>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: "12%",
          display: "flex",
          justifyContent: "center",
          zIndex: 16,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 999,
            transform: `translateY(${btnY}px)`,
            opacity: btnOp,
            boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              padding: "17px 52px",
              background:
                "linear-gradient(180deg, rgba(218,188,125,1) 0%, rgba(175,145,85,1) 50%, rgba(118,92,48,1) 100%)",
              border: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            <span
              style={{
                fontFamily: manropeFontFamily,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.16em",
                color: "#0a0a0a",
              }}
            >
              REQUEST TRIAL
            </span>
          </div>
          {frame >= BUTTON_END && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                overflow: "hidden",
                borderRadius: 999,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-15%",
                  bottom: "-15%",
                  width: "42%",
                  left: `${sweepX * 100}%`,
                  transform: "translateX(-50%)",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.88) 50%, transparent 100%)",
                  opacity: interpolate(frame, [SWEEP_END - 4, SWEEP_END], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  filter: "blur(1px)",
                }}
              />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
