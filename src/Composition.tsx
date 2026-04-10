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
import { DiagonalWipeExit } from "./components/DiagonalWipeExit";
import { TextScene } from "./scenes/TextScene";
import { BrowserScene } from "./scenes/BrowserScene";

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const baseWidth = 1280;
  const baseHeight = 720;
  const sceneScale = Math.min(width / baseWidth, height / baseHeight);

  // ── Timeline ────────────────────────────────────────────────────────────────
  const logoDuration      = 90;
  const layoutStart       = logoDuration;
  const layoutDuration    = 165; // extended: exit animation uses frames 110-158
  // Start the text right when the layout starts exiting to avoid empty pauses.
  const textSceneStart    = layoutStart + 110; // abs 200
  const textSceneDuration = 183;
  // Browser scene starts as text-2 begins its exit (T2_EXIT_START=150 → abs 350)
  // 5-frame overlap so there's no empty gap.
  const browserSceneStart    = textSceneStart + 145; // abs 345
  const browserSceneDuration = 426;
  // Flip half-duration: transition starts earlier in video1 before the cut point.
  const browserTransitionFrames = 24;
  // Start of flip ~= 16.24s on global timeline:
  // 16.24 * 30fps = 487.2f, so we target frame 487.
  // outFlipStart = browserSceneStart + browserSwapFrame - browserTransitionFrames
  // 487 = 345 + browserSwapFrame - 24 -> browserSwapFrame = 166
  const browserSwapFrame = 166;

  // ── Logo animation (intro + premium outro) ──────────────────────────────────
  const logoIntro = spring({
    frame,
    fps,
    config: { damping: 22, mass: 0.95, stiffness: 135 },
  });

  const logoOpacityIn = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoScaleIn       = interpolate(logoIntro, [0, 1], [0.9, 1]);
  const logoTranslateYIn  = interpolate(logoIntro, [0, 1], [22, 0]);
  const logoBlurIn        = interpolate(frame, [0, 14], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoReveal     = interpolate(frame, [4, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoMaskSpread = interpolate(logoReveal, [0, 1], [6, 58]);
  const logoMaskAlpha  = interpolate(logoReveal, [0, 1], [0.0, 1.0]);
  const logoMaskY      = interpolate(logoReveal, [0, 1], [65, 50]);

  const logoSweep = interpolate(frame, [26, 54], [-60, 60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const logoSweepOpacity = interpolate(frame, [24, 34, 54, 66], [0, 0.55, 0.2, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoOutro = interpolate(frame, [logoDuration - 20, logoDuration - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const logoOpacity = logoOpacityIn * interpolate(logoOutro, [0, 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoScale = logoScaleIn * interpolate(logoOutro, [0, 1], [1, 0.965], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoLift = logoTranslateYIn + interpolate(logoOutro, [0, 1], [0, -14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoBlur = logoBlurIn + interpolate(logoOutro, [0, 1], [0, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoGlow = interpolate(logoIntro, [0, 1], [0, 1]) * (1 - logoOutro);

  // ── Layout animation ────────────────────────────────────────────────────────
  const layoutFrame = frame - layoutStart;

  const layoutOpacity = interpolate(layoutFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const floatT = Math.max(0, layoutFrame) / fps;

  const padX = 28;
  const padY = 22;
  const designW = 1080;
  const designH = 640;
  const layoutScale = Math.min(1, (baseWidth - padX * 2) / designW, (baseHeight - padY * 2) / designH);

  const cardStyleBase: React.CSSProperties = {
    background: "rgba(10, 10, 10, 0.40)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(217, 119, 6, 0.20)",
    borderRadius: 16,
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.02) inset, 0 4px 24px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
  };

  // ── Layout exit animation ────────────────────────────────────────────────────
  // Cards exit sharply — short window (25 frames = 0.83 s) + strong ease-in for snap
  const exitProgress = interpolate(layoutFrame, [110, 124], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Hero follows 2 frames later with the same tight window
  const heroExitProgress = interpolate(layoutFrame, [112, 126], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Opacity drops faster than motion to read as a snappy UI exit.
  const exitOpacityProgress = interpolate(layoutFrame, [110, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const heroExitOpacityProgress = interpolate(layoutFrame, [112, 122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const exitBlurCards = 10 * exitProgress;
  const exitBlurHero  = 12 * heroExitProgress;

  // Diagonal wipe runs alongside the exit for a more premium, directional leave.
  const wipeProgress = interpolate(layoutFrame, [110, 124], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const wipeClipTop = interpolate(wipeProgress, [0, 1], [130, -30]);
  const wipeClipBottom = wipeClipTop - 22;
  const wipeClipPath = `polygon(0% 0%, ${wipeClipTop}% 0%, ${wipeClipBottom}% 100%, 0% 100%)`;
  const wipeRgb = interpolate(wipeProgress, [0, 0.25, 1], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
      {/* ktly-fluid-bg (blurred blob) */}
      <AbsoluteFill
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "90vw",
          height: "90vh",
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(circle, rgba(60, 60, 60, 1) 0%, rgba(0, 0, 0, 1) 100%)",
          filter: "blur(80px)",
          opacity: 0.6,
          borderRadius: "40%",
          pointerEvents: "none",
        }}
      />

      {/* ktly-mesh-bg */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(at 0% 0%, rgba(217, 119, 6, 0.15) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(191, 161, 95, 0.10) 0px, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      {/* ktly-grid-lines (100px, 0.03) */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
          backgroundSize: "100px 100px",
          pointerEvents: "none",
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 520px at 50% 42%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ── Scene 1: Logo ───────────────────────────────────────────────── */}
      <Sequence from={0} durationInFrames={logoDuration}>
        <AbsoluteFill
          style={{ justifyContent: "center", alignItems: "center", padding: 60 }}
        >
          <div
            style={{
              width: "min(420px, 58%)",
              filter: `drop-shadow(0 18px 55px rgba(0,0,0,0.68)) drop-shadow(0 0 ${
                46 * logoGlow
              }px rgba(217, 119, 6, ${0.14 * logoGlow}))`,
              transform: `translate3d(0px, ${logoLift}px, 0) scale(${logoScale})`,
              opacity: logoOpacity,
              transformOrigin: "50% 55%",
            }}
          >
            <div style={{ filter: `blur(${logoBlur}px)`, transform: "translateZ(0)" }}>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  WebkitMaskImage: `radial-gradient(circle at 50% ${logoMaskY}%, rgba(0,0,0,${logoMaskAlpha}) 0%, rgba(0,0,0,${logoMaskAlpha}) ${logoMaskSpread}%, rgba(0,0,0,0) ${
                    logoMaskSpread + 18
                  }%)`,
                  maskImage: `radial-gradient(circle at 50% ${logoMaskY}%, rgba(0,0,0,${logoMaskAlpha}) 0%, rgba(0,0,0,${logoMaskAlpha}) ${logoMaskSpread}%, rgba(0,0,0,0) ${
                    logoMaskSpread + 18
                  }%)`,
                }}
              >
                <Img
                  src={staticFile("KETLY для темного.png")}
                  style={{ width: "100%", height: "auto", display: "block", position: "relative", zIndex: 1 }}
                />
                {/* Subtle monochrome sweep */}
                <div
                  style={{
                    position: "absolute",
                    inset: "-18%",
                    transform: `translateX(${logoSweep}%) rotate(16deg)`,
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 58%, rgba(255,255,255,0) 100%)",
                    mixBlendMode: "overlay",
                    opacity: logoSweepOpacity,
                    filter: "blur(1.2px)",
                    pointerEvents: "none",
                  }}
                />
              </div>
            </div>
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
              clipPath: wipeClipPath,
              WebkitClipPath: wipeClipPath,
              // subtle chromatic split sells speed without feeling like a glitch
              filter:
                wipeRgb > 0.001
                  ? `drop-shadow(${2.5 * wipeRgb}px 0 0 rgba(217,119,6,0.22)) drop-shadow(${-2.0 * wipeRgb}px 0 0 rgba(242,240,233,0.10))`
                  : undefined,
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
                  config: { damping: 18, mass: 0.9, stiffness: 110 },
                });
                const y          = interpolate(p, [0, 1], [14, 0]);
                const s          = interpolate(p, [0, 1], [0.985, 1]);
                const o          = interpolate(layoutFrame, [6, 18], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const heroBreathe = 1 + Math.sin(floatT * 0.7) * 0.01;
                const heroLift    = Math.sin(floatT * 0.6 + 0.8) * 2;
                const lookStage   = layoutFrame >= 96 ? 3 : layoutFrame >= 54 ? 2 : 1;

                const heroOpacity   = o * (1 - heroExitOpacityProgress);
                const heroExitY     = -14 * heroExitProgress;
                const heroExitScale = 1 - 0.06 * heroExitProgress;
                const heroBlurStyle = exitBlurHero > 0.05 ? `blur(${exitBlurHero}px)` : undefined;

                return (
                  <div
                    style={{
                      position: "relative",
                      width: "min(340px, 100%)",
                      opacity: heroOpacity,
                      transform: `translate3d(0, ${y + heroLift + heroExitY}px, 0) scale(${s * heroBreathe * heroExitScale})`,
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
                        transform: `scale(${1 + Math.sin(floatT * 0.7) * 0.02})`,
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

              // Entry spring
              const enterS     = spring({ frame: local, fps, config: { damping: 20, mass: 0.85, stiffness: 110 } });
              const enterSlide = interpolate(enterS, [0, 1], [1, 0]);
              const slideDir   = it.side === "left" ? -1 : 1;
              const inX        = slideDir * 36 * enterSlide;
              const inYe       = 16 * enterSlide;
              const inO        = interpolate(local, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

              // Idle hover
              const phase    = it.delay * 0.31;
              const hoverMix = interpolate(local, [0, 35], [0, 1], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              const hoverY  = Math.sin(floatT * 0.72 + phase) * 4.5 * hoverMix;
              const hoverX  = Math.cos(floatT * 0.50 + phase) * 1.8 * hoverMix;
              const breathe = 1 + Math.sin(floatT * 0.85 + phase) * 0.022 * hoverMix;
              const glow    = 0.75 + Math.sin(floatT * 0.78 + phase) * 0.25;

              const shadow = it.highlight
                ? `0 0 0 1px rgba(191,161,95,0.20) inset, 0 10px 36px rgba(0,0,0,0.40), 0 0 ${36 * glow}px rgba(191,161,95,0.18)`
                : `0 0 0 1px rgba(255,255,255,0.025) inset, 0 8px 28px rgba(0,0,0,0.32), 0 0 ${18 * glow}px rgba(217,119,6,0.09)`;

              // Click pulses
              const click1Progress = Math.max(0, Math.min(1, (layoutFrame - 54) / 10));
              const click2Progress = Math.max(0, Math.min(1, (layoutFrame - 96) / 10));
              const click1Pulse    = Math.sin(click1Progress * Math.PI);
              const click2Pulse    = Math.sin(click2Progress * Math.PI);
              const cardPress      = it.file === "6.jpg" ? click1Pulse : it.file === "5.jpg" ? click2Pulse : 0;
              const pressScale     = 1 - cardPress * 0.08;
              const pressGlow      = cardPress * 0.22;

              // Exit offsets — cards fly back to their sides with blur
              const cardExitX     = slideDir * 70 * exitProgress;
              const cardExitY     = -14 * exitProgress;
              const cardExitScale = 1 - 0.07 * exitProgress;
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
                    borderColor: it.highlight ? "rgba(191,161,95,0.42)" : "rgba(217,119,6,0.22)",
                    opacity: inO * (1 - exitOpacityProgress),
                    boxShadow: `${shadow}, 0 0 ${18 + 20 * pressGlow}px rgba(191,161,95,${0.10 + pressGlow})`,
                    transform: `translate3d(${inX + hoverX + cardExitX}px, ${inYe + hoverY + cardExitY}px, 0) scale(${breathe * pressScale * cardExitScale})`,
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

            {/* Premium exit wipe streak overlay */}
            <DiagonalWipeExit
              startFrame={layoutStart + 110}
              endFrame={layoutStart + 124}
            />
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
      </div>
    </AbsoluteFill>
  );
};
