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

  // ~5s on global timeline (layout starts at 3s, so local frame ~60)
  const appearAt = 60;
  const move1Start = 60;
  const move1End = 84;
  const click1Start = 84;
  const click1End = 94;
  const move2Start = 96;
  const move2End = 126;
  const click2Start = 126;
  const click2End = 136;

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
  const handFloat = Math.sin((Math.max(0, t - appearAt) / fps) * 3.4) * 1.2;
  const click1 = clamp((t - click1Start) / Math.max(1, click1End - click1Start));
  const click2 = clamp((t - click2Start) / Math.max(1, click2End - click2Start));

  const currentClick = t >= click2Start ? click2 : t >= click1Start ? click1 : 0;
  const clickPulse = Math.sin(currentClick * Math.PI);
  const pointerScale = 1 - clickPulse * 0.12;
  const ringScale = 0.8 + clickPulse * 0.55;
  const ringOpacity = clickPulse * 0.42;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: visible,
      }}
    >
      {/* click ripple */}
      <div
        style={{
          position: "absolute",
          left: cursorPos.x - 17,
          top: cursorPos.y - 17,
          width: 34,
          height: 34,
          borderRadius: 999,
          border: "2px solid rgba(191,161,95,0.75)",
          boxShadow: "0 0 24px rgba(191,161,95,0.35)",
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />

      {/* cursor arrow */}
      <div
        style={{
          position: "absolute",
          left: cursorPos.x - 6,
          top: cursorPos.y - 20 + handFloat,
          transform: `rotate(-18deg) scale(${pointerScale})`,
          transformOrigin: "0 0",
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.45))",
        }}
      >
        <div
          style={{
            width: 0,
            height: 0,
            borderLeft: "10px solid #f5f6f8",
            borderTop: "17px solid transparent",
            borderBottom: "6px solid transparent",
          }}
        />
        <div
          style={{
            width: 5,
            height: 14,
            background: "#f5f6f8",
            marginLeft: 6,
            marginTop: -2,
            borderRadius: 2,
          }}
        />
      </div>
    </div>
  );
};

