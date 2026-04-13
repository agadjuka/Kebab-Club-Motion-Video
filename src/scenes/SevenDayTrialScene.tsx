import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { SceneBackground } from "../components/SceneBackground";

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "500", "600", "700"],
  subsets: ["latin"],
});

const GOLD = "rgba(191,161,95,1)";
const CREAM = "rgba(242,240,233,0.95)";
const DARK_GOLD_WATERMARK = "rgba(72, 52, 28, 0.92)";

/**
 * Continues the handoff timeline after `RoiVisualTrustScene` (lines converged → local 0).
 * Original spec (from convergence): 7 @ 0.5–1.0s, copy @ 0.8–1.5s, button @ 1.2–1.8s, sweep @ 1.8–2.1s @ 30fps.
 */
const GIANT7_FRAMES = 15;
const TEXT_START = 9;
const TEXT_END = 30;
const SUBTITLE_TEXT_START = 11;
const BUTTON_START = 21;
const BUTTON_END = 39;
const SWEEP_END = 48;

export const SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES = SWEEP_END;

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

  const titleWipe = interpolate(frame, [TEXT_START, TEXT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const subtitleWipe = interpolate(frame, [SUBTITLE_TEXT_START, TEXT_END + 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleClipBottom = (1 - titleWipe) * 100;
  const subtitleClipBottom = (1 - subtitleWipe) * 100;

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
          gap: 14,
          marginTop: "-6%",
        }}
      >
        <div style={{ clipPath: `inset(0 0 ${titleClipBottom}% 0)`, overflow: "hidden" }}>
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(36px, 5.2vw, 56px)",
              fontWeight: 600,
              color: CREAM,
              textAlign: "center",
              lineHeight: 1.12,
            }}
          >
            7-Day Free Trial
          </div>
        </div>
        <div style={{ clipPath: `inset(0 0 ${subtitleClipBottom}% 0)`, overflow: "hidden" }}>
          <div
            style={{
              fontFamily: manropeFontFamily,
              fontSize: "clamp(18px, 2.2vw, 24px)",
              fontWeight: 500,
              color: GOLD,
              textAlign: "center",
              letterSpacing: "0.02em",
            }}
          >
            Zero Risk. Pure ROI.
          </div>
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
