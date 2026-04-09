import React from "react";
import {Easing, interpolate} from "remotion";

type Point = {
  x: number;
  y: number;
};

type LayoutCursorGuideProps = {
  layoutFrame: number;
  fps: number;
};

const clamp = (v: number): number => Math.max(0, Math.min(1, v));

const easeProgress = (frame: number, start: number, end: number): number => {
  const raw = clamp((frame - start) / Math.max(1, end - start));
  return Easing.inOut(Easing.cubic)(raw);
};

const lerpPoint = (a: Point, b: Point, p: number): Point => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
});

export const LayoutCursorGuide: React.FC<LayoutCursorGuideProps> = ({layoutFrame, fps}) => {
  const t = layoutFrame;

  // 1s after layout block starts (fps=30 → layoutFrame 30)
  const appearAt = 30;
  const move1Start = 30;
  const move1End = 54;
  const click1Start = 54;
  const click1End = 64;
  const move2Start = 66;
  const move2End = 96;
  const click2Start = 96;
  const click2End = 106;

  const startPos: Point = {x: 1160, y: 640};
  // Targets are based on current card coordinates in Composition.tsx
  const tailoredPantsuit: Point = {x: 900, y: 610}; // item 6 (right-bottom)
  const maxiDress: Point = {x: 1058, y: 410}; // item 5 (right-middle)

  let cursorPos = startPos;
  if (t >= move1Start && t < move1End) {
    cursorPos = lerpPoint(startPos, tailoredPantsuit, easeProgress(t, move1Start, move1End));
  } else if (t >= move1End && t < move2Start) {
    cursorPos = tailoredPantsuit;
  } else if (t >= move2Start && t < move2End) {
    cursorPos = lerpPoint(tailoredPantsuit, maxiDress, easeProgress(t, move2Start, move2End));
  } else if (t >= move2End) {
    cursorPos = maxiDress;
  }

  const visible = interpolate(t, [appearAt, appearAt + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorFloat = Math.sin((Math.max(0, t - appearAt) / fps) * 3.4) * 1.2;
  const click1 = clamp((t - click1Start) / Math.max(1, click1End - click1Start));
  const click2 = clamp((t - click2Start) / Math.max(1, click2End - click2Start));

  const currentClick = t >= click2Start ? click2 : t >= click1Start ? click1 : 0;
  const clickPulse = Math.sin(currentClick * Math.PI);
  const pointerScale = 1 - clickPulse * 0.12;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: visible,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: cursorPos.x,
          top: cursorPos.y + cursorFloat,
          transform: `translate(-50%, -50%) scale(${pointerScale})`,
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.40))",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 11,
            height: 11,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "#ffffff",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 28,
            height: 28,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.10)",
          }}
        />
        {clickPulse > 0.02 ? (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 14 + clickPulse * 52,
              height: 14 + clickPulse * 52,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              border: "2px solid #d97706",
              opacity: clickPulse * 0.72,
              boxSizing: "border-box",
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

