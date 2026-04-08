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

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // (time value is derived where needed)

  // Timeline (logo -> fashion layout)
  const logoDuration = 90;
  const layoutDuration = 150;
  const layoutStart = logoDuration;

  // --- Logo animation (intro + premium outro) ---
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
  const logoScaleIn = interpolate(logoIntro, [0, 1], [0.9, 1]);
  const logoTranslateYIn = interpolate(logoIntro, [0, 1], [22, 0]);
  const logoBlurIn = interpolate(frame, [0, 14], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoReveal = interpolate(frame, [4, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const logoMaskSpread = interpolate(logoReveal, [0, 1], [6, 58]);
  const logoMaskAlpha = interpolate(logoReveal, [0, 1], [0.0, 1.0]);
  const logoMaskY = interpolate(logoReveal, [0, 1], [65, 50]);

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

  // --- Layout animation ---
  const layoutFrame = frame - layoutStart;
  const layoutOpacity = interpolate(layoutFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const floatT = Math.max(0, layoutFrame) / fps;
  const drift = Math.sin(floatT * 0.7) * 2;

  const cardStyleBase: React.CSSProperties = {
    background: "rgba(10, 10, 10, 0.40)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(217, 119, 6, 0.20)",
    borderRadius: 16,
    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.02) inset, 0 4px 24px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
  };

  return (
    <AbsoluteFill
      style={{
        background: "#050505",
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

      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 520px at 50% 42%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Scene 1: Logo */}
      <Sequence from={0} durationInFrames={logoDuration}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: 60,
          }}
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
                  style={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    position: "relative",
                    zIndex: 1,
                  }}
                />

                {/* subtle monochrome sweep */}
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

      {/* Scene 2: Center portrait + 5 items (layout from provided HTML), styled with Ketly StyleKit */}
      <Sequence from={layoutStart} durationInFrames={layoutDuration}>
        <AbsoluteFill
          style={{
            padding: "56px 56px",
            opacity: layoutOpacity,
          }}
        >
          <div
            style={{
              width: "min(1180px, 100%)",
              height: "100%",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "260px 1fr 260px",
              gap: 26,
              alignItems: "center",
            }}
          >
            {/* Left column (2 cards) */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {[
                { file: "2.jpg", kicker: "[ FABRIC_PRESERVATION ]", title: "Item Two", price: "$—" },
                { file: "3.jpg", kicker: "[ ATELIER_GRADE ]", title: "Item Three", price: "$—" },
              ].map((it, idx) => {
                const local = Math.max(0, layoutFrame - idx * 6);
                const p = spring({
                  frame: local,
                  fps,
                  config: { damping: 20, mass: 0.9, stiffness: 120 },
                });
                const y = interpolate(p, [0, 1], [18, 0]);
                const o = interpolate(local, [0, 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={it.file}
                    style={{
                      ...cardStyleBase,
                      padding: 14,
                      opacity: o,
                      transform: `translate3d(0, ${y + drift}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        height: 160,
                        borderRadius: 12,
                        overflow: "hidden",
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <Img
                        src={staticFile(it.file)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          filter: "grayscale(1)",
                          opacity: 0.9,
                          display: "block",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, gap: 10 }}>
                      <div>
                        <div
                          style={{
                            fontFamily:
                              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                            fontSize: 9,
                            letterSpacing: "0.14em",
                            color: "rgba(191,161,95,0.70)",
                            marginBottom: 4,
                          }}
                        >
                          {it.kicker}
                        </div>
                        <div
                          style={{
                            fontFamily:
                              'var(--ktly-font-serif, ui-serif), Georgia, "Times New Roman", serif',
                            fontStyle: "italic",
                            fontSize: 18,
                            color: "rgba(242,240,233,0.95)",
                          }}
                        >
                          {it.title}
                        </div>
                      </div>
                      <div
                        style={{
                          fontFamily:
                            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                          fontSize: 12,
                          color: "rgba(191,161,95,0.90)",
                          alignSelf: "flex-end",
                        }}
                      >
                        {it.price}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Center portrait */}
            <div
              style={{
                position: "relative",
                display: "grid",
                placeItems: "center",
              }}
            >
              {(() => {
                const p = spring({
                  frame: Math.max(0, layoutFrame - 6),
                  fps,
                  config: { damping: 18, mass: 0.9, stiffness: 110 },
                });
                const y = interpolate(p, [0, 1], [14, 0]);
                const s = interpolate(p, [0, 1], [0.985, 1]);
                const o = interpolate(layoutFrame, [6, 18], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });

                return (
                  <div
                    style={{
                      position: "relative",
                      width: "min(420px, 100%)",
                      opacity: o,
                      transform: `translate3d(0, ${y}px, 0) scale(${s})`,
                    }}
                  >
                    <div
                      style={{
                        aspectRatio: "3 / 4",
                        borderRadius: 18,
                        overflow: "hidden",
                        border: "1px solid rgba(191,161,95,0.20)",
                        boxShadow: "0 26px 90px rgba(0,0,0,0.60)",
                        background: "rgba(0,0,0,0.25)",
                      }}
                    >
                      <Img
                        src={staticFile("1.jpg")}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </div>

                    {/* Neural mapping line + label (styled, subtle) */}
                    <div
                      style={{
                        position: "absolute",
                        left: "-16%",
                        right: "-16%",
                        top: "32%",
                        height: 1,
                        background:
                          "linear-gradient(90deg, rgba(0,0,0,0), rgba(191,161,95,0.55), rgba(0,0,0,0))",
                        opacity: 0.8,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "32%",
                        left: "-14%",
                        width: 6,
                        height: 6,
                        borderRadius: 999,
                        background: "rgba(191,161,95,0.95)",
                        boxShadow: "0 0 12px rgba(191,161,95,0.55)",
                        transform: `translate3d(0, ${Math.sin(floatT * 1.4) * 1}px, 0)`,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "30.5%",
                        right: 14,
                        padding: "6px 10px",
                        borderRadius: 999,
                        background: "rgba(0,0,0,0.40)",
                        border: "1px solid rgba(191,161,95,0.20)",
                        backdropFilter: "blur(10px)",
                        WebkitBackdropFilter: "blur(10px)",
                      }}
                    >
                      <div
                        style={{
                          fontFamily:
                            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                          fontSize: 10,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          color: "rgba(191,161,95,0.82)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        [ MAPPING_ACTIVE ]
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Right column (3 cards) */}
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {[
                { file: "4.jpg", kicker: "[ MAPPING_ACTIVE ]", title: "Item Four", price: "$—", highlight: true },
                { file: "5.jpg", kicker: "[ ERGONOMIC_FLOW ]", title: "Item Five", price: "$—" },
                { file: "6.jpg", kicker: "[ ALTERNATIVE_OPTION ]", title: "Item Six", price: "$—" },
              ].map((it, idx) => {
                const local = Math.max(0, layoutFrame - (10 + idx * 6));
                const p = spring({
                  frame: local,
                  fps,
                  config: { damping: 20, mass: 0.9, stiffness: 120 },
                });
                const y = interpolate(p, [0, 1], [18, 0]);
                const o = interpolate(local, [0, 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={it.file}
                    style={{
                      ...cardStyleBase,
                      padding: 14,
                      borderColor: it.highlight ? "rgba(191, 161, 95, 0.40)" : "rgba(217, 119, 6, 0.20)",
                      boxShadow: it.highlight
                        ? "0 0 0 1px rgba(191,161,95,0.18) inset, 0 4px 24px rgba(0,0,0,0.25), 0 0 28px rgba(191,161,95,0.10)"
                        : cardStyleBase.boxShadow,
                      opacity: o,
                      transform: `translate3d(0, ${y - drift}px, 0)`,
                    }}
                  >
                    <div
                      style={{
                        height: 148,
                        borderRadius: 12,
                        overflow: "hidden",
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <Img
                        src={staticFile(it.file)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          filter: it.highlight ? "none" : "grayscale(1)",
                          opacity: 0.95,
                          display: "block",
                        }}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, gap: 10 }}>
                      <div>
                        <div
                          style={{
                            fontFamily:
                              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                            fontSize: 9,
                            letterSpacing: "0.14em",
                            color: it.highlight ? "rgba(191,161,95,0.90)" : "rgba(191,161,95,0.70)",
                            marginBottom: 4,
                          }}
                        >
                          {it.kicker}
                        </div>
                        <div
                          style={{
                            fontFamily:
                              'var(--ktly-font-serif, ui-serif), Georgia, "Times New Roman", serif',
                            fontStyle: "italic",
                            fontSize: 18,
                            color: "rgba(242,240,233,0.95)",
                          }}
                        >
                          {it.title}
                        </div>
                      </div>
                      <div
                        style={{
                          fontFamily:
                            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                          fontSize: 12,
                          color: "rgba(191,161,95,0.90)",
                          alignSelf: "flex-end",
                        }}
                      >
                        {it.price}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
