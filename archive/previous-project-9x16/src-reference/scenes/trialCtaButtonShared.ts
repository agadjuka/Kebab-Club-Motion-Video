import type { CSSProperties } from "react";

/**
 * Shared glass CTA — must stay pixel-identical between `SevenDayTrialScene` and `KetlyOutroScene` morph.
 */
export const TRIAL_CTA_WIDTH_PX = 280;
export const TRIAL_CTA_HEIGHT_PX = 52;

/** Matches the 7-day trial CTA — keep in sync with Ketly morph start. */
export const TRIAL_CTA_OUTER_RADIUS_PX = 14;
/** Inner fill is 1px inset from the gold ring (outer radius − 1). */
export const TRIAL_CTA_INNER_RADIUS_PX = TRIAL_CTA_OUTER_RADIUS_PX - 1;
/** When width === height === `TRIAL_CTA_HEIGHT_PX`, this yields a true circle. */
export const TRIAL_CTA_CIRCLE_OUTER_RADIUS_PX = TRIAL_CTA_HEIGHT_PX / 2;

export const trialCtaOuterStyle = (opts?: {
  /** Interpolate during Ketly squeeze; default matches SevenDayTrialScene. */
  borderRadiusPx?: number;
}): CSSProperties => ({
  position: "relative",
  width: TRIAL_CTA_WIDTH_PX,
  height: TRIAL_CTA_HEIGHT_PX,
  borderRadius: opts?.borderRadiusPx ?? TRIAL_CTA_OUTER_RADIUS_PX,
  padding: 1,
  background:
    "linear-gradient(135deg, rgba(191,161,95,0.55) 0%, rgba(191,161,95,0.15) 42%, rgba(191,161,95,0.35) 100%)",
  boxShadow:
    "0 0 0 1px rgba(191,161,95,0.12) inset, 0 16px 48px rgba(0,0,0,0.42), 0 0 36px rgba(191,161,95,0.08)",
});

export const trialCtaInnerShellStyle = (opts?: {
  /** Default `13` matches 14px outer + 1px gold ring; use `"inherit"` when outer is a morphing circle. */
  borderRadius?: number | string;
}): CSSProperties => ({
  position: "relative",
  overflow: "hidden",
  width: "100%",
  height: "100%",
  borderRadius: opts?.borderRadius ?? TRIAL_CTA_INNER_RADIUS_PX,
  background: "rgba(10, 10, 10, 0.52)",
  backdropFilter: "blur(28px) saturate(150%)",
  WebkitBackdropFilter: "blur(28px) saturate(150%)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  boxShadow: "0 0 0 1px rgba(191, 161, 95, 0.14) inset, inset 0 1px 0 rgba(255,255,255,0.09)",
});

export const trialCtaInnerHighlightStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: TRIAL_CTA_INNER_RADIUS_PX,
  pointerEvents: "none",
  background:
    "linear-gradient(155deg, rgba(242,240,233,0.09) 0%, transparent 35%, rgba(191,161,95,0.06) 70%, rgba(0,0,0,0.2) 100%)",
  opacity: 0.95,
};

export const trialCtaLabelRowStyle: CSSProperties = {
  position: "relative",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "15px 40px",
};
