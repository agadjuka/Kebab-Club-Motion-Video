import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({
    frame,
    fps,
    config: {
      damping: 22,
      mass: 0.95,
      stiffness: 135,
    },
  });

  const opacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Controlled, stylish settle (no jitter, no side entry)
  const scale = interpolate(intro, [0, 1], [0.9, 1]);
  const translateY = interpolate(intro, [0, 1], [22, 0]);
  const blurPx = interpolate(frame, [0, 14], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Cinematic "spotlight" reveal: soft mask sweeps through center
  const reveal = interpolate(frame, [4, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const maskSpread = interpolate(reveal, [0, 1], [6, 58]);
  const maskAlpha = interpolate(reveal, [0, 1], [0.0, 1.0]);
  const maskY = interpolate(reveal, [0, 1], [65, 50]);

  // Subtle, monochrome light sweep (no weird colors)
  const sweep = interpolate(frame, [26, 54], [-60, 60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const sweepOpacity = interpolate(frame, [24, 34, 54, 66], [0, 0.55, 0.2, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glow = interpolate(intro, [0, 1], [0, 1]);

  // Background pulse for depth
  const bgPulse = interpolate(frame, [0, 90], [0.025, 0.065], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const t = frame / fps;
  const bgDriftX = Math.sin(t * 0.45) * 2;
  const bgDriftY = Math.cos(t * 0.38) * 2;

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
              46 * glow
            }px rgba(255, 130, 35, ${0.14 * glow}))`,
            transform: `translate3d(0px, ${translateY}px, 0) scale(${scale})`,
            opacity,
            transformOrigin: "50% 55%",
          }}
        >
          <div
            style={{
              filter: `blur(${blurPx}px)`,
              transform: `translateZ(0)`,
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                WebkitMaskImage: `radial-gradient(circle at 50% ${maskY}%, rgba(0,0,0,${maskAlpha}) 0%, rgba(0,0,0,${maskAlpha}) ${maskSpread}%, rgba(0,0,0,0) ${
                  maskSpread + 18
                }%)`,
                maskImage: `radial-gradient(circle at 50% ${maskY}%, rgba(0,0,0,${maskAlpha}) 0%, rgba(0,0,0,${maskAlpha}) ${maskSpread}%, rgba(0,0,0,0) ${
                  maskSpread + 18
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
                  transform: `translateX(${sweep}%) rotate(16deg)`,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 42%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 58%, rgba(255,255,255,0) 100%)",
                  mixBlendMode: "overlay",
                  opacity: sweepOpacity,
                  filter: "blur(1.2px)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
