import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { AnimatedWord } from "../components/AnimatedWord";
import { SceneBackground } from "../components/SceneBackground";
import { DESIGN_CANVAS_H, DESIGN_CANVAS_W } from "../designCanvas";
import { useStaticVideoIntrinsicSize } from "../hooks/useStaticVideoIntrinsicSize";

const VIDEO3_SRC = staticFile("video3.mp4");

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "600", "700"],
  subsets: ["latin"],
});

const CREAM = "rgba(242, 240, 233, 0.95)";
const GOLD = "rgba(191,161,95,1)";
const GOLD_SHADOW = "0 0 32px rgba(191,161,95,0.55), 0 0 10px rgba(191,161,95,0.28)";

const TEXT_START = 4;
const WORD_STAGGER = 4;
/** Single-line headline; last word is gold */
const TITLE_WORDS = ["Try", "for", "free", "on", "our", "Website"] as const;
const WORDS = TITLE_WORDS;
const LAST_WORD_ENTER_FRAME = TEXT_START + (WORDS.length - 1) * WORD_STAGGER;
const VIDEO_ENTER_START = LAST_WORD_ENTER_FRAME + 6;
/** Local frame where title exits (~global 1087 when this scene starts at 1025). */
const TEXT_EXIT_START_LOCAL = 62;
const TEXT_EXIT_END_LOCAL = 84;
const TEXT_EXIT_X_PX = -920;
const TEXT_EXIT_Y_PX = -48;
const VIDEO_SOURCE_FRAMES = 180; // video3.mp4 ~ 6s @ 30fps
const VIDEO_EXIT_FRAMES = 10;
const VIDEO_FINAL_Y_OFFSET = -14;
/** Panel width vs design canvas; height follows real video aspect from file metadata */
const VIDEO_PANEL_WIDTH_FRAC = 0.93;
/** If the derived height would exceed the scene band, shrink width so the frame still fits */
const VIDEO_PANEL_MAX_H_FRAC = 0.5;
const LINK_APPEAR_START = TEXT_EXIT_START_LOCAL + 8;
const LINK_CURSOR_MOVE_START = LINK_APPEAR_START + 10;
const LINK_CURSOR_CLICK_FRAME = LINK_CURSOR_MOVE_START + 24;
const LINK_CURSOR_CLICK_DURATION = 14;

export const TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES = VIDEO_ENTER_START + VIDEO_SOURCE_FRAMES + VIDEO_EXIT_FRAMES;
const FINAL_OUT_START = TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES - 16;
const FINAL_OUT_END = TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES;

export const TryForFreeWebsiteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const intrinsic = useStaticVideoIntrinsicSize(VIDEO3_SRC);
  const videoWOverH = intrinsic ? intrinsic.width / intrinsic.height : 16 / 9;
  const W = DESIGN_CANVAS_W;
  const titleFontSize = Math.min(42, Math.max(26, Math.round(W * 0.056)));

  const videoPanelMaxH = Math.round(DESIGN_CANVAS_H * VIDEO_PANEL_MAX_H_FRAC);
  let videoPanelW = Math.round(W * VIDEO_PANEL_WIDTH_FRAC);
  let videoPanelH = Math.round(videoPanelW / videoWOverH);
  if (videoPanelH > videoPanelMaxH) {
    videoPanelH = videoPanelMaxH;
    videoPanelW = Math.round(videoPanelH * videoWOverH);
  }

  const sceneOpacity = interpolate(frame, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const videoLocal = Math.max(0, frame - VIDEO_ENTER_START);
  const videoSpring = spring({
    frame: videoLocal,
    fps,
    config: { damping: 16, mass: 0.8, stiffness: 135 },
  });

  const videoOpacity = interpolate(videoLocal, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const videoScale = interpolate(videoSpring, [0, 1], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoY = interpolate(videoSpring, [0, 1], [48, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoBlur = interpolate(videoLocal, [0, 10], [9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const videoExitP = interpolate(frame, [FINAL_OUT_START, FINAL_OUT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const videoExitOpacity = 1 - videoExitP;
  const videoExitScale = interpolate(videoExitP, [0, 1], [1, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoExitY = interpolate(videoExitP, [0, 1], [0, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoExitExtraBlur = interpolate(videoExitP, [0, 1], [0, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitP = interpolate(frame, [TEXT_EXIT_START_LOCAL, TEXT_EXIT_END_LOCAL], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const textExitOpacity = 1 - textExitP;
  const textExitY = interpolate(textExitP, [0, 1], [0, TEXT_EXIT_Y_PX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitScale = interpolate(textExitP, [0, 1], [1, 0.98], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitX = interpolate(textExitP, [0, 1], [0, TEXT_EXIT_X_PX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitBlur = interpolate(textExitP, [0, 1], [0, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const videoBounce = spring({
    frame: Math.max(0, frame - TEXT_EXIT_START_LOCAL),
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.8 },
  });
  const videoBounceY = interpolate(videoBounce, [0, 1], [0, -42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const linkAppearP = interpolate(frame, [LINK_APPEAR_START, LINK_APPEAR_START + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const linkClickProgressRaw = interpolate(
    frame,
    [LINK_CURSOR_CLICK_FRAME, LINK_CURSOR_CLICK_FRAME + LINK_CURSOR_CLICK_DURATION],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.linear,
    },
  );
  const linkClickPulse = Math.sin(linkClickProgressRaw * Math.PI);
  const linkReact = spring({
    frame: Math.max(0, frame - LINK_CURSOR_CLICK_FRAME),
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.75 },
  });
  const cursorMove = interpolate(frame, [LINK_CURSOR_MOVE_START, LINK_CURSOR_CLICK_FRAME], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cursorX = interpolate(cursorMove, [0, 1], [170, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorY = interpolate(cursorMove, [0, 1], [120, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorVisible =
    frame >= LINK_CURSOR_MOVE_START &&
    frame <= Math.min(LINK_CURSOR_CLICK_FRAME + LINK_CURSOR_CLICK_DURATION, FINAL_OUT_START - 1);
  const linkExitP = interpolate(frame, [FINAL_OUT_START + 2, FINAL_OUT_END], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const linkExitOpacity = 1 - linkExitP;
  const linkExitY = interpolate(linkExitP, [0, 1], [0, 38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const linkExitX = interpolate(linkExitP, [0, 1], [0, 180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const linkExitRotate = interpolate(linkExitP, [0, 1], [0, 7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const linkExitBlur = interpolate(linkExitP, [0, 1], [0, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <SceneBackground animatedPan panAmplitude={24} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "5% 4% 6%",
          gap: 32,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            maxWidth: W - 32,
            padding: "0 16px",
            boxSizing: "border-box",
            fontFamily: manropeFontFamily,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1.12,
            opacity: textExitOpacity,
            filter: textExitBlur > 0.1 ? `blur(${textExitBlur}px)` : undefined,
            transform: `translateX(${textExitX}px) translateY(${textExitY}px) scale(${textExitScale})`,
            transformOrigin: "50% 50%",
            willChange: "transform, opacity, filter",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "nowrap",
              justifyContent: "center",
              alignItems: "baseline",
              gap: 10,
              fontSize: titleFontSize,
              maxWidth: "100%",
            }}
          >
            {TITLE_WORDS.map((word, index) => (
              <AnimatedWord
                key={`${word}-${index}`}
                enterFrame={TEXT_START + index * WORD_STAGGER}
                animateLetterSpacing={false}
                color={word === "Website" ? GOLD : undefined}
                textShadow={word === "Website" ? GOLD_SHADOW : undefined}
                fontWeight={word === "Website" ? 600 : undefined}
                fontStyle={word === "Website" ? "italic" : undefined}
              >
                {word}
              </AnimatedWord>
            ))}
          </div>
        </div>

        <div
          style={{
            width: videoPanelW,
            height: videoPanelH,
            flexShrink: 0,
            borderRadius: 28,
            border: "1px solid rgba(255,255,255,0.18)",
            boxShadow: "0 36px 90px rgba(0,0,0,0.62), 0 0 44px rgba(191,161,95,0.2)",
            overflow: "hidden",
            opacity: videoOpacity * videoExitOpacity,
            transform: `translateY(${videoY + videoBounceY + videoExitY + VIDEO_FINAL_Y_OFFSET}px) scale(${videoScale * videoExitScale})`,
            filter: videoBlur + videoExitExtraBlur > 0.25 ? `blur(${videoBlur + videoExitExtraBlur}px)` : undefined,
            willChange: "transform, opacity, filter",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.35)",
          }}
        >
          <Sequence
            from={VIDEO_ENTER_START}
            durationInFrames={VIDEO_SOURCE_FRAMES + VIDEO_EXIT_FRAMES + 4}
            layout="none"
          >
            <OffthreadVideo
              src={VIDEO3_SRC}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "fill",
                display: "block",
              }}
            />
          </Sequence>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "12.5%",
            left: "50%",
            transform: `translateX(calc(-50% + ${linkExitX}px)) translateY(${interpolate(linkAppearP, [0, 1], [16, 0]) + linkExitY - 18}px) rotate(${linkExitRotate}deg)`,
            opacity: linkAppearP * linkExitOpacity,
            filter: linkExitBlur > 0.1 ? `blur(${linkExitBlur}px)` : undefined,
            zIndex: 20,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontFamily: manropeFontFamily,
                fontSize: 34,
                fontWeight: 300,
                letterSpacing: "-0.2px",
                color: CREAM,
                textDecorationLine: "underline",
                textDecorationColor: "rgba(242, 240, 233, 0.85)",
                textUnderlineOffset: 6,
                textDecorationThickness: 2,
                transform: `scale(${interpolate(linkReact, [0, 1], [1, 1.07])})`,
                textShadow:
                  linkClickPulse > 0.01
                    ? `0 0 ${16 + linkClickPulse * 20}px rgba(191,161,95,${0.32 + linkClickPulse * 0.28})`
                    : undefined,
              }}
            >
              ketly.app/vyon
            </span>

            {cursorVisible ? (
              <div
                style={{
                  position: "absolute",
                  left: `calc(50% + ${cursorX}px)`,
                  top: `calc(50% + ${cursorY}px)`,
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: "#ffffff",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    transform: "translate(-50%, -50%)",
                    background: "rgba(255,255,255,0.1)",
                  }}
                />
                {linkClickPulse > 0.02 ? (
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: 20 + linkClickPulse * 42,
                      height: 20 + linkClickPulse * 42,
                      borderRadius: "50%",
                      transform: "translate(-50%, -50%)",
                      border: `3px solid rgba(217,119,6,${0.72 * linkClickPulse})`,
                    }}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
