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

const { fontFamily: manropeFontFamily } = loadFont("normal", {
  weights: ["300", "600", "700"],
  subsets: ["latin"],
});

const CREAM = "rgba(242, 240, 233, 0.95)";
const GOLD = "rgba(191,161,95,1)";
const GOLD_SHADOW = "0 0 32px rgba(191,161,95,0.55), 0 0 10px rgba(191,161,95,0.28)";

const TEXT_START = 4;
const WORD_STAGGER = 4;
const WORDS = ["Try", "for", "free", "on", "our", "Website"] as const;
const LAST_WORD_ENTER_FRAME = TEXT_START + (WORDS.length - 1) * WORD_STAGGER;
const VIDEO_ENTER_START = LAST_WORD_ENTER_FRAME + 6;
/** Local frame where title exits (~global 1087 when this scene starts at 1025). */
const TEXT_EXIT_START_LOCAL = 62;
const TEXT_EXIT_END_LOCAL = 84;
const VIDEO_SOURCE_FRAMES = 180; // video3.mp4 ~ 6s @ 30fps
const VIDEO_EXIT_FRAMES = 10;
const VIDEO_EXIT_START = VIDEO_ENTER_START + VIDEO_SOURCE_FRAMES;

export const TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES = VIDEO_EXIT_START + VIDEO_EXIT_FRAMES;

export const TryForFreeWebsiteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
  const videoExitP = interpolate(frame, [VIDEO_EXIT_START, VIDEO_EXIT_START + VIDEO_EXIT_FRAMES], [0, 1], {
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
    easing: Easing.bezier(0.12, 0.85, 0.22, 1),
  });
  const textExitOpacity = 1 - textExitP;
  const textExitY = interpolate(textExitP, [0, 1], [0, -72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitScale = interpolate(textExitP, [0, 1], [1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitX = interpolate(textExitP, [0, 1], [0, -1120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textExitBlur = interpolate(textExitP, [0, 1], [0, 10], {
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
          padding: "6% 5% 7%",
          gap: 40,
          opacity: sceneOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "nowrap",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 20,
            fontFamily: manropeFontFamily,
            fontSize: 64,
            fontWeight: 300,
            letterSpacing: "-0.2px",
            color: CREAM,
            lineHeight: 1,
            whiteSpace: "nowrap",
            opacity: textExitOpacity,
            filter: textExitBlur > 0.1 ? `blur(${textExitBlur}px)` : undefined,
            transform: `translateX(${textExitX}px) translateY(${textExitY}px) scale(${textExitScale})`,
            transformOrigin: "50% 50%",
          }}
        >
          {WORDS.map((word, index) => {
            if (word === "Website") {
              return (
                <AnimatedWord
                  key={word}
                  enterFrame={TEXT_START + index * WORD_STAGGER}
                  color={GOLD}
                  textShadow={GOLD_SHADOW}
                  fontWeight={600}
                  fontStyle="italic"
                >
                  {word}
                </AnimatedWord>
              );
            }

            return <AnimatedWord key={word} enterFrame={TEXT_START + index * WORD_STAGGER}>{word}</AnimatedWord>;
          })}
        </div>

        <div
          style={{
            width: "80%",
            maxWidth: 1300,
            height: "74%",
            opacity: videoOpacity * videoExitOpacity,
            transform: `translateY(${videoY + videoBounceY + videoExitY}px) scale(${videoScale * videoExitScale})`,
            filter: videoBlur + videoExitExtraBlur > 0.25 ? `blur(${videoBlur + videoExitExtraBlur}px)` : undefined,
            willChange: "transform, opacity, filter",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sequence from={VIDEO_ENTER_START} durationInFrames={VIDEO_SOURCE_FRAMES} layout="none">
            <OffthreadVideo
              src={staticFile("video3.mp4")}
              style={{
                width: "auto",
                height: "100%",
                maxWidth: "100%",
                objectFit: "fill",
                borderRadius: 28,
                border: "1px solid rgba(255,255,255,0.18)",
                boxShadow: "0 36px 90px rgba(0,0,0,0.62), 0 0 44px rgba(191,161,95,0.2)",
              }}
            />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};
