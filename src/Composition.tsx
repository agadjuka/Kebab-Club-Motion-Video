import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { LayoutCursorGuide } from "./components/LayoutCursorGuide";

/** Как TextScene «Built to plug perfectly» — Manrope 300. */
const { fontFamily: manropeIntroFont } = loadFont("normal", {
  weights: ["300"],
  subsets: ["latin"],
});
import { SceneBackground } from "./components/SceneBackground";
import { TextScene } from "./scenes/TextScene";
import { BrowserScene } from "./scenes/BrowserScene";
import { CompleteLooksScene, COMPLETE_LOOKS_EXIT_START_LOCAL } from "./scenes/CompleteLooksScene";
import { RoiVisualTrustScene, ROI_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/RoiVisualTrustScene";
import { TryForFreeWebsiteScene, TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/TryForFreeWebsiteScene";
import { SevenDayTrialScene, SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/SevenDayTrialScene";
import { KetlyOutroScene, KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/KetlyOutroScene";
import { DESIGN_CANVAS_H, DESIGN_CANVAS_W } from "./designCanvas";

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const baseWidth = DESIGN_CANVAS_W;
  const baseHeight = DESIGN_CANVAS_H;
  const sceneScale = Math.min(width / baseWidth, height / baseHeight);
  const isPortrait = baseHeight > baseWidth;

  // ── Timeline ────────────────────────────────────────────────────────────────
  /** Intro (hook + text + zoom/glow) ends here; then matches old layout at global 45+17. */
  const INTRO_END_FRAME = 62;
  const layoutStart       = 0;
  /** Was 45 (logo) + 165 = 210 frames — unchanged so downstream scene anchors stay aligned. */
  const layoutDuration    = 210;
  // Layout exit begins at layoutFrame 110 → global 155. Text starts at 164 (first word enters frame 168); overlaps layout tail 164–209; text+browser overlap 270–293.
  const textSceneStart = 164;
  const textSceneDuration = 130;
  const browserSceneStart = textSceneStart + 106; // 270
  // Exit begins ~522 (mockupExitMotion, last 52f); visually “done” ~533 — next scene title starts then.
  const browserSceneDuration = 304; // global 270..573
  const completeLooksStart = 533;
  const completeLooksDuration = 290; // last local frame 289 → global ends before 533+290
  /** Must match Root.tsx `<Composition durationInFrames={...}>`. */
  /** ROI premount after exit begins — global 533 + 240 + 9 = 782. */
  const ROI_SCENE_LEAD_AFTER_COMPLETE_LOOKS_EXIT = 9;
  const roiVisualTrustStart =
    completeLooksStart + COMPLETE_LOOKS_EXIT_START_LOCAL + ROI_SCENE_LEAD_AFTER_COMPLETE_LOOKS_EXIT;
  const tryForFreeStart = roiVisualTrustStart + ROI_SCENE_REQUIRED_LOCAL_FRAMES;
  const sevenDayTrialStart = tryForFreeStart + TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES;
  /** Старт Ketly = конец trial; задаётся локальным handoff в `SevenDayTrialScene`, не глобальным якорем. */
  const ketlyOutroStart = sevenDayTrialStart + SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES;
  /** Total duration: see Root.tsx `compositionDurationInFrames`. */
  const browserTransitionFrames = 24;
  // Local outFlip begins at browserSwapFrame - transitionFrames = 142 → global 270+142 = 412. Swap at local 166 → global 436.
  const browserSwapFrame = 166;

  // ── Layout animation ────────────────────────────────────────────────────────
  const layoutFrame = frame - layoutStart;
  /** Aligns with previous timeline: old layoutFrame N === global (45+N); now legacy N === global (45+N). */
  const legacyLayoutFrame = layoutFrame >= 45 ? layoutFrame - 45 : 0;

  /** Без fade всего layout — иначе ломается backdrop у intro-плашки. */
  const layoutOpacity = 1;

  const padX = 10;
  const padY = 12;
  const designW = baseWidth - padX * 2;
  const designH = baseHeight - padY * 2;
  const layoutScale = Math.min(1, (baseWidth - padX * 2) / designW, (baseHeight - padY * 2) / designH);

  const cardStyleBase: React.CSSProperties = {
    background: "rgba(12, 12, 12, 0.28)",
    backdropFilter: "blur(30px) saturate(150%)",
    WebkitBackdropFilter: "blur(30px) saturate(150%)",
    border: "1px solid rgba(191, 161, 95, 0.18)",
    borderRadius: 16,
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.04) inset, 0 8px 32px rgba(0, 0, 0, 0.35)",
    overflow: "hidden",
  };

  // ── Layout exit animation ────────────────────────────────────────────────────
  // Cards exit sharply — short window (25 frames = 0.83 s) + strong ease-in for snap
  const exitProgress = interpolate(legacyLayoutFrame, [110, 124], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Hero zooms at camera — starts 2 frames after cards begin exiting
  const heroExitProgress = interpolate(legacyLayoutFrame, [112, 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const exitOpacityProgress = interpolate(legacyLayoutFrame, [110, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const heroExitOpacityProgress = interpolate(legacyLayoutFrame, [114, 126], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const exitBlurCards = 14 * exitProgress;
  const exitBlurHero  = 35 * heroExitProgress;

  return (
    <AbsoluteFill style={{ background: "#050505" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: baseWidth,
          height: baseHeight,
          transform: `translate(-50%, -50%) scale(${sceneScale})`,
          transformOrigin: "50% 50%",
        }}
      >
      <SceneBackground />

      {/* ── Scene 1: Fashion layout (intro → same choreography as before from ~global 62) ─ */}
      <Sequence from={layoutStart} durationInFrames={layoutDuration} premountFor={fps}>
        <AbsoluteFill
          style={{ padding: `${padY}px ${padX}px`, opacity: layoutOpacity }}
        >
          <div
            style={{
              width: "min(720px, 100%)",
              height: "100%",
              margin: "0 auto",
              position: "relative",
              minHeight: designH,
              transform: `scale(${layoutScale})`,
              transformOrigin: "50% 50%",
            }}
          >
            {/* ── Hero (intro ≈ full bleed, then large center band) ─── */}
            <div
              style={{
                position: "relative",
                width: "100%",
                minHeight: 400,
              }}
            >
              {(() => {
                const innerContentH = baseHeight - padY * 2;
                const innerContentW = baseWidth - padX * 2;
                /** Card layout (px): used so the hero stays vertically centered in the middle band — no post-intro jump. */
                const CARD_W = 128;
                const TOP_CARDS_TOP = 22;
                const BOTTOM_MARGIN = 12;
                /** Total height of one product card (thumb + labels). */
                const CARD_BLOCK_H = 238;
                const topRowBottom = TOP_CARDS_TOP + CARD_BLOCK_H;
                const bottomRowTop = innerContentH - BOTTOM_MARGIN - CARD_BLOCK_H;
                /** Vertical center of the strip between the two card rows — hero is always centered here. */
                const heroBandMidY = (topRowBottom + bottomRowTop) / 2;

                const inIntro = layoutFrame < INTRO_END_FRAME;
                const ZOOM_START = 47;
                const ZOOM_END = INTRO_END_FRAME - 1;
                const HERO_ZOOM_END = 60;
                const HERO_W_NORMAL = isPortrait ? 480 : 340;
                const introVerticalGutter = 18;
                const maxIntroByHeight = (3 / 4) * (innerContentH - introVerticalGutter);
                let rawIntroW = Math.min(maxIntroByHeight, innerContentW - 8, innerContentW);
                if (isPortrait) {
                  rawIntroW = Math.min(rawIntroW, innerContentW - 4);
                }
                const INTRO_W = Math.max(HERO_W_NORMAL + 1, rawIntroW);

                let y: number;
                let combinedScale: number;
                let heroOpacity: number;

                const introZoomEase = Easing.bezier(0.1, 0.92, 0.12, 1);
                const introZoomP =
                  inIntro && layoutFrame >= ZOOM_START
                    ? interpolate(layoutFrame, [ZOOM_START, ZOOM_END], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: introZoomEase,
                      })
                    : 0;

                const heroWidthZoomP =
                  inIntro && layoutFrame >= ZOOM_START
                    ? interpolate(layoutFrame, [ZOOM_START, HERO_ZOOM_END], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: introZoomEase,
                      })
                    : inIntro
                      ? 0
                      : 1;

                const introHeroW =
                  inIntro && layoutFrame < ZOOM_START
                    ? INTRO_W
                    : inIntro
                      ? interpolate(heroWidthZoomP, [0, 1], [INTRO_W, HERO_W_NORMAL])
                      : HERO_W_NORMAL;

                const heroHNow = (introHeroW * 4) / 3;
                /** One anchor: hero block top so the photo stays centered in the band while width animates. */
                const heroTopPx = heroBandMidY - heroHNow / 2;

                const heroRadius = interpolate(introHeroW, [HERO_W_NORMAL, INTRO_W], [20, 28]);

                if (inIntro) {
                  y = 0;
                  heroOpacity = 1;
                  combinedScale = 1;
                } else {
                  y = 0;
                  const o = interpolate(legacyLayoutFrame, [6, 16], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  heroOpacity = o * (1 - heroExitOpacityProgress);
                  const heroExitScale = 1 + 3.0 * heroExitProgress;
                  combinedScale = heroExitScale;
                }

                const lookStage =
                  layoutFrame < INTRO_END_FRAME
                    ? 1
                    : legacyLayoutFrame >= 96
                      ? 3
                      : legacyLayoutFrame >= 54
                        ? 2
                        : 1;

                const heroBlurStyle = exitBlurHero > 0.05 ? `blur(${exitBlurHero}px)` : undefined;

                const PILL_ENTER_START = 10;
                const PHOTO_ONLY_END = 10;
                const PILL_ENTER_DUR = 13;
                const enterT =
                  layoutFrame < PILL_ENTER_START
                    ? 0
                    : layoutFrame >= ZOOM_START
                      ? 1
                      : interpolate(
                          layoutFrame,
                          [PILL_ENTER_START, PILL_ENTER_START + PILL_ENTER_DUR],
                          [0, 1],
                          {
                            extrapolateLeft: "clamp",
                            extrapolateRight: "clamp",
                            easing: Easing.out(Easing.back(1.9)),
                          },
                        );
                const pillEnterScale = interpolate(enterT, [0, 1], [0.46, 1]);
                const pillEnterY = interpolate(enterT, [0, 1], [46, 0]);
                const pillEnterRotate = interpolate(enterT, [0, 1], [12, 0]);

                const zoomOut = layoutFrame >= ZOOM_START ? introZoomP : 0;
                const pillExitLift = interpolate(zoomOut, [0, 1], [0, -36], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: introZoomEase,
                });
                const pillExitScaleMul = interpolate(zoomOut, [0, 1], [1, 0.78], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: introZoomEase,
                });
                const pillExitRotate = interpolate(zoomOut, [0, 1], [0, -10], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: introZoomEase,
                });
                const pillExitFade = interpolate(zoomOut, [0, 1], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: introZoomEase,
                });

                const textInnerOpacity =
                  layoutFrame < PILL_ENTER_START
                    ? 0
                    : interpolate(enterT, [0.22, 0.62], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      });

                const trackingPx =
                  layoutFrame < PILL_ENTER_START
                    ? -0.2
                    : interpolate(enterT, [0, 1], [-3.4, -0.2], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      });

                const pillOpacity = layoutFrame < ZOOM_START ? 1 : pillExitFade;
                const pillTransform = `translate3d(0, ${pillEnterY + pillExitLift}px, 0) scale(${pillEnterScale * pillExitScaleMul}) rotate(${pillEnterRotate + pillExitRotate}deg)`;

                return (
                    <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: heroTopPx,
                      width: inIntro
                        ? `min(${introHeroW}px, 100%)`
                        : `min(${HERO_W_NORMAL}px, 100%)`,
                      maxWidth: "100%",
                      opacity: heroOpacity,
                      transform: `translate(-50%, 0) translate3d(0, ${y}px, 0) scale(${combinedScale})`,
                      filter: heroBlurStyle,
                      willChange: "transform, opacity",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        aspectRatio: "3 / 4",
                        borderRadius: heroRadius,
                        overflow: "hidden",
                        border: "1px solid rgba(191,161,95,0.22)",
                        boxShadow:
                          "0 0 0 1px rgba(255,255,255,0.04) inset, 0 22px 70px rgba(0,0,0,0.55)",
                        background: "rgba(0,0,0,0.2)",
                      }}
                    >
                      <Img
                        src={staticFile("1.jpg")}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                      <Img
                        src={staticFile("1.2.jpg")}
                        style={{
                          position: "absolute", inset: 0, width: "100%", height: "100%",
                          objectFit: "cover", display: "block",
                          opacity: lookStage === 2 ? 1 : 0,
                        }}
                      />
                      <Img
                        src={staticFile("1.3.jpg")}
                        style={{
                          position: "absolute", inset: 0, width: "100%", height: "100%",
                          objectFit: "cover", display: "block",
                          opacity: lookStage === 3 ? 1 : 0,
                        }}
                      />
                      <div
                        style={{
                          position: "absolute", inset: 0,
                          background:
                            "linear-gradient(155deg, rgba(242,240,233,0.16) 0%, rgba(242,240,233,0.00) 24%, rgba(191,161,95,0.08) 58%, rgba(0,0,0,0.16) 100%)",
                          mixBlendMode: "screen",
                          pointerEvents: "none",
                        }}
                      />
                    </div>
                    {layoutFrame >= PHOTO_ONLY_END && layoutFrame < INTRO_END_FRAME && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          zIndex: 24,
                          pointerEvents: "none",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "10% 8%",
                        }}
                      >
                        <div
                          style={{
                            position: "relative",
                            maxWidth: "min(98vw, 720px)",
                            padding: "20px 36px",
                            borderRadius: 999,
                            overflow: "hidden",
                            opacity: pillOpacity,
                            transform: pillTransform,
                            transformOrigin: "50% 62%",
                            background:
                              "linear-gradient(165deg, rgba(255,255,255,0.2) 0%, rgba(228,210,188,0.14) 45%, rgba(255,255,255,0.12) 100%)",
                            backdropFilter: "blur(10px) saturate(140%)",
                            WebkitBackdropFilter: "blur(10px) saturate(140%)",
                            border: "1px solid rgba(255, 255, 255, 0.28)",
                            boxShadow:
                              "0 16px 48px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.38)",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              borderRadius: 999,
                              background:
                                "linear-gradient(to bottom, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0.14) 100%)",
                              pointerEvents: "none",
                            }}
                          />
                          <div
                            style={{
                              position: "relative",
                              zIndex: 1,
                              fontFamily: manropeIntroFont,
                              fontWeight: 300,
                              fontSize: isPortrait ? "clamp(17px, 5.2vw, 30px)" : "clamp(16px, 2.8vw, 29px)",
                              letterSpacing: `${trackingPx}px`,
                              color: "rgba(252, 250, 246, 0.98)",
                              textAlign: "center",
                              lineHeight: 1.2,
                              whiteSpace: "nowrap",
                              opacity: textInnerOpacity,
                              textShadow: "0 1px 14px rgba(0,0,0,0.35)",
                              WebkitFontSmoothing: "antialiased",
                            }}
                          >
                            Let customers try it on
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* ── Cards: 2 above / 3 below; positions derived from CARD_W + inner width ─ */}
            {([
              { file: "2.jpg", title: "Casual Jumpsuit",   left: 215, top:  22, side: "left"  as const, delay:  0, highlight: false, price: "$55.00" },
              { file: "4.jpg", title: "Midi Dress",        left: 357, top:  22, side: "right" as const, delay:  4, highlight: true,  price: "$60.00" },
              { file: "3.jpg", title: "Denim Overall",     left: 144, top: 1006, side: "left"  as const, delay:  8, highlight: false, price: "$65.00" },
              { file: "5.jpg", title: "Maxi Dress",        left: 286, top: 1006, side: "right" as const, delay: 16, highlight: false, price: "$45.00" },
              { file: "6.jpg", title: "Tailored Pantsuit", left: 428, top: 1006, side: "right" as const, delay: 22, highlight: false, price: "$120.00" },
            ] as const).map((it) => {
              const local = Math.max(0, legacyLayoutFrame - it.delay);
              const cardsVisible = layoutFrame >= 55;

              const enterS = spring({ frame: local, fps, config: { damping: 12, mass: 0.8, stiffness: 200 } });
              const enterSClamped = Math.min(1, Math.max(0, enterS));
              const enterSlide = interpolate(enterSClamped, [0, 1], [1, 0]);
              const slideDir   = it.side === "left" ? -1 : 1;
              const inX        = slideDir * 50 * enterSlide;
              const inYe       = 22 * enterSlide;
              const inO        = interpolate(local, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

              const depthScale = 0.94;

              const shadow = it.highlight
                ? `0 0 0 1px rgba(191,161,95,0.22) inset, 0 14px 48px rgba(0,0,0,0.50), 0 0 32px rgba(191,161,95,0.20)`
                : `0 0 0 1px rgba(255,255,255,0.03) inset, 0 10px 36px rgba(0,0,0,0.40)`;

              const click1Progress = Math.max(0, Math.min(1, (legacyLayoutFrame - 54) / 10));
              const click2Progress = Math.max(0, Math.min(1, (legacyLayoutFrame - 96) / 10));
              const click1Pulse    = Math.sin(click1Progress * Math.PI);
              const click2Pulse    = Math.sin(click2Progress * Math.PI);
              const cardPress      = it.file === "6.jpg" ? click1Pulse : it.file === "5.jpg" ? click2Pulse : 0;
              const pressScale     = 1 + cardPress * 0.08;
              const pressShadow    = cardPress > 0.01
                ? `0 0 0 1px rgba(191,161,95,0.35) inset, 0 20px 60px rgba(0,0,0,0.55), 0 0 ${40 * cardPress}px rgba(191,161,95,0.30)`
                : shadow;

              const cardExitX     = slideDir * 450 * exitProgress;
              const cardExitScale = 1 - 0.12 * exitProgress;
              const cardBlur      = exitBlurCards > 0.05 ? `blur(${exitBlurCards}px)` : undefined;

              return (
                <div
                  key={it.file}
                  style={{
                    ...cardStyleBase,
                    position: "absolute",
                    left: it.left,
                    top: it.top,
                    width: 128,
                    padding: 10,
                    display: "flex",
                    flexDirection: "column",
                    borderColor: it.highlight ? "rgba(191,161,95,0.42)" : "rgba(191,161,95,0.18)",
                    opacity: (cardsVisible ? inO : 0) * (1 - exitOpacityProgress),
                    boxShadow: pressShadow,
                    transform: `translate3d(${inX + cardExitX}px, ${inYe}px, 0) scale(${depthScale * pressScale * cardExitScale})`,
                    filter: cardBlur,
                    willChange: "transform, opacity",
                  }}
                >
                  {/* Image slot */}
                  <div style={{
                    aspectRatio: "3 / 4",
                    borderRadius: 10,
                    overflow: "hidden",
                    background: "rgba(0,0,0,0.15)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}>
                    <Img
                      src={staticFile(it.file)}
                      style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", objectFit: "contain", display: "block", borderRadius: 8 }}
                    />
                  </div>
                  <div style={{ marginTop: 10, minHeight: 38, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <div style={{
                      fontFamily: 'Georgia, "Times New Roman", serif',
                      fontStyle: "normal", fontSize: 14, lineHeight: 1.15,
                      color: "rgba(242,240,233,0.95)",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>{it.title}</div>
                    <div style={{
                      marginTop: 4,
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                      fontSize: 11, color: "rgba(191,161,95,0.86)", lineHeight: 1,
                    }}>{it.price}</div>
                  </div>
                </div>
              );
            })}

            {/* Cursor — fades out together with cards */}
            <div style={{ opacity: 1 - exitOpacityProgress, pointerEvents: "none" }}>
              <LayoutCursorGuide layoutFrame={legacyLayoutFrame} fps={fps} />
            </div>

            {/* Wipe removed — 3D zoom exit via hero scale + card flyout */}
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── Scene 3: Text reveal ────────────────────────────────────────── */}
      <Sequence from={textSceneStart} durationInFrames={textSceneDuration} premountFor={fps}>
        <TextScene />
      </Sequence>

      {/* ── Scene 4: 3D browser mockup ──────────────────────────────────── */}
      <Sequence from={browserSceneStart} durationInFrames={browserSceneDuration}>
        <BrowserScene
          videoSrc="video1.mp4"
          videoSrc2="video2.mp4"
          swapVideoAtFrame={browserSwapFrame}
          sceneDurationInFrames={browserSceneDuration}
          transitionFrames={browserTransitionFrames}
          animateFrameEntrance
        />
      </Sequence>
      <Sequence from={completeLooksStart} durationInFrames={completeLooksDuration}>
        <CompleteLooksScene />
      </Sequence>
      <Sequence from={roiVisualTrustStart} durationInFrames={ROI_SCENE_REQUIRED_LOCAL_FRAMES} premountFor={fps}>
        <RoiVisualTrustScene />
      </Sequence>
      <Sequence from={tryForFreeStart} durationInFrames={TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES} premountFor={fps}>
        <TryForFreeWebsiteScene />
      </Sequence>
      <Sequence from={sevenDayTrialStart} durationInFrames={SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES} premountFor={fps}>
        <SevenDayTrialScene />
      </Sequence>
      <Sequence from={ketlyOutroStart} durationInFrames={KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES} premountFor={fps}>
        <KetlyOutroScene />
      </Sequence>
      </div>
    </AbsoluteFill>
  );
};
