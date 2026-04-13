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
import { LayoutCursorGuide } from "./components/LayoutCursorGuide";
import { SceneBackground } from "./components/SceneBackground";
import { TextScene } from "./scenes/TextScene";
import { BrowserScene } from "./scenes/BrowserScene";
import { CompleteLooksScene, COMPLETE_LOOKS_EXIT_START_LOCAL } from "./scenes/CompleteLooksScene";
import { RoiVisualTrustScene, ROI_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/RoiVisualTrustScene";
import { SevenDayTrialScene, SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/SevenDayTrialScene";
import { KetlyOutroScene, KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/KetlyOutroScene";

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const baseWidth = 1280;
  const baseHeight = 720;
  const sceneScale = Math.min(width / baseWidth, height / baseHeight);

  // ── Timeline ────────────────────────────────────────────────────────────────
  const logoDuration      = 45; // ~1.5s at 30fps
  const layoutStart       = logoDuration;
  const layoutDuration    = 165; // extended: exit animation uses frames 110-158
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
  const sevenDayTrialStart = roiVisualTrustStart + ROI_SCENE_REQUIRED_LOCAL_FRAMES;
  /** Старт Ketly = конец trial; задаётся локальным handoff в `SevenDayTrialScene`, не глобальным якорем. */
  const ketlyOutroStart = sevenDayTrialStart + SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES;
  /** Total duration: see Root.tsx `compositionDurationInFrames`. */
  const browserTransitionFrames = 24;
  // Local outFlip begins at browserSwapFrame - transitionFrames = 142 → global 270+142 = 412. Swap at local 166 → global 436.
  const browserSwapFrame = 166;

  // ── Logo animation (Light Sweep + Match Cut) ─────────────────────────────────
  const sweepPos = interpolate(frame, [3, 22], [-30, 150], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoFadeIn = interpolate(frame, [2, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoFloatScale = interpolate(frame, [0, 30], [0.92, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const matchCutP = interpolate(frame, [31, logoDuration - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const logoScale = logoFloatScale * (1 + matchCutP * 50);
  const logoBlur = matchCutP * 60;
  const logoOpacity = logoFadeIn * interpolate(matchCutP, [0, 0.15, 0.55], [1, 0.5, 0]);
  const sweepGlowOpacity = interpolate(frame, [8, 18, 24, 30], [0, 0.45, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Layout animation ────────────────────────────────────────────────────────
  const layoutFrame = frame - layoutStart;

  const layoutOpacity = interpolate(layoutFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const padX = 28;
  const padY = 22;
  const designW = 1080;
  const designH = 640;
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
  const exitProgress = interpolate(layoutFrame, [110, 124], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Hero zooms at camera — starts 2 frames after cards begin exiting
  const heroExitProgress = interpolate(layoutFrame, [112, 128], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const exitOpacityProgress = interpolate(layoutFrame, [110, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const heroExitOpacityProgress = interpolate(layoutFrame, [114, 126], [0, 1], {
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

      {/* ── Scene 1: Logo (Light Sweep + Match Cut) ────────────────────── */}
      <Sequence from={0} durationInFrames={logoDuration}>
        <AbsoluteFill
          style={{ justifyContent: "center", alignItems: "center", padding: 60 }}
        >
          <div
            style={{
              width: "min(420px, 58%)",
              transform: `scale(${logoScale})`,
              opacity: logoOpacity,
              filter: `blur(${logoBlur}px)`,
              transformOrigin: "50% 55%",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                WebkitMaskImage: `linear-gradient(to right, black 0%, black ${sweepPos - 10}%, transparent ${sweepPos + 8}%, transparent 100%)`,
                maskImage: `linear-gradient(to right, black 0%, black ${sweepPos - 10}%, transparent ${sweepPos + 8}%, transparent 100%)`,
              }}
            >
              <Img
                src={staticFile("KETLY для темного.png")}
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(to right, transparent ${sweepPos - 15}%, rgba(255,255,255,0.25) ${sweepPos - 3}%, rgba(255,255,255,0.5) ${sweepPos}%, rgba(255,255,255,0.25) ${sweepPos + 3}%, transparent ${sweepPos + 15}%)`,
                mixBlendMode: "overlay",
                pointerEvents: "none",
                WebkitMaskImage: `linear-gradient(to right, black 0%, black ${sweepPos - 10}%, transparent ${sweepPos + 8}%, transparent 100%)`,
                maskImage: `linear-gradient(to right, black 0%, black ${sweepPos - 10}%, transparent ${sweepPos + 8}%, transparent 100%)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: "-40% -30%",
                background: `radial-gradient(ellipse at ${Math.min(100, Math.max(0, sweepPos))}% 50%, rgba(191,161,95,0.09) 0%, transparent 45%)`,
                filter: "blur(40px)",
                pointerEvents: "none",
                opacity: sweepGlowOpacity,
              }}
            />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* ── Scene 2: Fashion layout ─────────────────────────────────────── */}
      <Sequence from={layoutStart} durationInFrames={layoutDuration} premountFor={fps}>
        <AbsoluteFill
          style={{ padding: `${padY}px ${padX}px`, opacity: layoutOpacity }}
        >
          <div
            style={{
              width: "min(1120px, 100%)",
              height: "100%",
              margin: "0 auto",
              position: "relative",
              display: "grid",
              placeItems: "center",
              transform: `scale(${layoutScale})`,
              transformOrigin: "50% 50%",
            }}
          >
            {/* ── Center portrait ────────────────────────────────────── */}
            <div
              style={{ position: "relative", display: "grid", placeItems: "center" }}
            >
              {(() => {
                const p = spring({
                  frame: Math.max(0, layoutFrame - 6),
                  fps,
                  config: { damping: 14, mass: 0.8, stiffness: 180 },
                });
                const y          = interpolate(p, [0, 1], [18, 0]);
                const s          = interpolate(p, [0, 1], [0.96, 1]);
                const o          = interpolate(layoutFrame, [6, 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const lookStage   = layoutFrame >= 96 ? 3 : layoutFrame >= 54 ? 2 : 1;

                const heroOpacity   = o * (1 - heroExitOpacityProgress);
                const heroExitScale = 1 + 3.0 * heroExitProgress;
                const heroBlurStyle = exitBlurHero > 0.05 ? `blur(${exitBlurHero}px)` : undefined;

                return (
                  <div
                    style={{
                      position: "relative",
                      width: "min(340px, 100%)",
                      opacity: heroOpacity,
                      transform: `translate3d(0, ${y}px, 0) scale(${s * heroExitScale})`,
                      filter: heroBlurStyle,
                      willChange: "transform, opacity",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: "-10% -14% -14%",
                        background:
                          "radial-gradient(60% 65% at 50% 42%, rgba(217,119,6,0.22) 0%, rgba(191,161,95,0.16) 42%, rgba(0,0,0,0) 100%)",
                        filter: "blur(22px)",
                        opacity: 0.72,
                        pointerEvents: "none",
                        transform: "scale(1)",
                      }}
                    />
                    <div
                      style={{
                        position: "relative",
                        aspectRatio: "3 / 4",
                        borderRadius: 18,
                        overflow: "hidden",
                        border: "1px solid rgba(191,161,95,0.26)",
                        boxShadow:
                          "0 0 0 1px rgba(255,255,255,0.03) inset, 0 26px 90px rgba(0,0,0,0.60), 0 0 42px rgba(191,161,95,0.18)",
                        background: "rgba(0,0,0,0.25)",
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
                    <div
                      style={{
                        position: "absolute",
                        left: "10%", right: "10%", bottom: -16,
                        height: 24,
                        borderRadius: 999,
                        background: "radial-gradient(ellipse at center, rgba(191,161,95,0.28) 0%, rgba(191,161,95,0.06) 52%, rgba(0,0,0,0) 100%)",
                        filter: "blur(8px)",
                        opacity: 0.8,
                        pointerEvents: "none",
                      }}
                    />
                  </div>
                );
              })()}
            </div>

            {/* ── Side cards ─────────────────────────────────────────── */}
            {([
              { file: "2.jpg", title: "Casual Jumpsuit",   left:  14, top:  80, side: "left"  as const, delay:  0, highlight: false, price: "$55.00" },
              { file: "3.jpg", title: "Denim Overall",     left:  26, top: 390, side: "left"  as const, delay:  6, highlight: false, price: "$65.00" },
              { file: "4.jpg", title: "Midi Dress",        left: 820, top:  20, side: "right" as const, delay: 10, highlight: true,  price: "$60.00" },
              { file: "5.jpg", title: "Maxi Dress",        left: 972, top: 240, side: "right" as const, delay: 16, highlight: false, price: "$45.00" },
              { file: "6.jpg", title: "Tailored Pantsuit", left: 810, top: 440, side: "right" as const, delay: 22, highlight: false, price: "$120.00" },
            ] as const).map((it) => {
              const local = Math.max(0, layoutFrame - it.delay);

              const enterS     = spring({ frame: local, fps, config: { damping: 12, mass: 0.8, stiffness: 200 } });
              const enterSlide = interpolate(enterS, [0, 1], [1, 0]);
              const slideDir   = it.side === "left" ? -1 : 1;
              const inX        = slideDir * 50 * enterSlide;
              const inYe       = 22 * enterSlide;
              const inO        = interpolate(local, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

              const depthScale = 0.94;

              const shadow = it.highlight
                ? `0 0 0 1px rgba(191,161,95,0.22) inset, 0 14px 48px rgba(0,0,0,0.50), 0 0 32px rgba(191,161,95,0.20)`
                : `0 0 0 1px rgba(255,255,255,0.03) inset, 0 10px 36px rgba(0,0,0,0.40)`;

              const click1Progress = Math.max(0, Math.min(1, (layoutFrame - 54) / 10));
              const click2Progress = Math.max(0, Math.min(1, (layoutFrame - 96) / 10));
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
                    width: 130,
                    padding: 10,
                    display: "flex",
                    flexDirection: "column",
                    borderColor: it.highlight ? "rgba(191,161,95,0.42)" : "rgba(191,161,95,0.18)",
                    opacity: inO * (1 - exitOpacityProgress),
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
              <LayoutCursorGuide layoutFrame={layoutFrame} fps={fps} />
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
