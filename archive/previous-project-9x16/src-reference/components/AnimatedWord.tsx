import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type AnimatedWordProps = {
  children: React.ReactNode;
  /** Local scene frame when the word starts entering */
  enterFrame: number;
  /** Local scene frame when the word starts exiting (optional) */
  exitFrame?: number;
  /** Duration of the exit animation in frames */
  exitDuration?: number;
  color?: string;
  textShadow?: string;
  fontWeight?: React.CSSProperties["fontWeight"];
  fontStyle?: React.CSSProperties["fontStyle"];
  /** Renders an animated underline — intended for highlighted brand words */
  showUnderline?: boolean;
  /**
   * When true (default), letter-spacing animates from wide to normal — looks nice but changes
   * measured width and can reflow wrapped flex rows. Disable for blocks that must stay stable.
   */
  animateLetterSpacing?: boolean;
};

/**
 * A single animated word that slides up from below on entry and lifts away on exit.
 * All animation is frame-driven via spring physics and interpolate — no CSS transitions.
 */
export const AnimatedWord: React.FC<AnimatedWordProps> = ({
  children,
  enterFrame,
  exitFrame,
  exitDuration = 18,
  color = "rgba(242, 240, 233, 0.95)",
  textShadow,
  fontWeight,
  fontStyle,
  showUnderline = false,
  animateLetterSpacing = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── Entry ────────────────────────────────────────────────────────────────
  const localEnter = Math.max(0, frame - enterFrame);

  const enterSpring = spring({
    frame: localEnter,
    fps,
    config: { damping: 22, mass: 0.65, stiffness: 140 },
  });

  /** Clamp so spring overshoot cannot drive Y past 0 — avoids micro-jitter with flex layout. */
  const enterSpringT = Math.min(1, enterSpring);
  const enterY = interpolate(enterSpringT, [0, 1], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enterOpacity = interpolate(localEnter, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const enterBlur = interpolate(localEnter, [0, 12], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const enterTracking = animateLetterSpacing
    ? interpolate(localEnter, [0, 14], [0.35, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  // ── Underline (brand highlight only) ────────────────────────────────────
  const underlineScale = spring({
    frame: Math.max(0, frame - (enterFrame + 6)),
    fps,
    config: { damping: 22, mass: 0.55, stiffness: 110 },
  });

  // ── Exit ─────────────────────────────────────────────────────────────────
  let exitOpacity = 1;
  let exitY = 0;

  if (exitFrame !== undefined) {
    const localExit = Math.max(0, frame - exitFrame);

    exitOpacity = interpolate(localExit, [0, exitDuration], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    });

    // lifts the word upward as it fades out
    exitY = interpolate(localExit, [0, exitDuration], [0, -28], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    });
  }

  const opacity = enterOpacity * exitOpacity;
  const ty = enterY + exitY;

  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        transform: `translateY(${ty}px)`,
        opacity,
        color,
        textShadow,
        fontWeight,
        fontStyle,
        letterSpacing: `${enterTracking}em`,
        filter: enterBlur > 0.3 ? `blur(${enterBlur}px)` : undefined,
        willChange: "transform, opacity, filter",
      }}
    >
      {children}

      {/* Animated underline that draws left-to-right */}
      {showUnderline && (
        <span
          style={{
            position: "absolute",
            bottom: -3,
            left: 0,
            right: 0,
            height: 2,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(191,161,95,0.9) 15%, rgba(191,161,95,0.9) 85%, transparent 100%)",
            transform: `scaleX(${underlineScale})`,
            transformOrigin: "0% 50%",
            borderRadius: 1,
            opacity: exitOpacity,
          }}
        />
      )}
    </span>
  );
};
