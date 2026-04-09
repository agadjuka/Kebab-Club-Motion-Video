/**
 * BrowserFrame — a fully-frame-driven 3D browser mockup.
 *
 * Geometry: ultra-thin dark-aluminium shell + screen surface + UI wireframe.
 * Animations:
 *  - Spring entrance from depth (scale + position Z + initial tilt)
 *  - Organic idle micro-rotation (sin/cos at low frequency)
 *  - Cursor that traverses the UI and triggers click ripples
 *  - Card glow pulses on click
 *
 * All animation is driven by useCurrentFrame(). useFrame() is never used.
 */
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// ── Brand palette ────────────────────────────────────────────────────────────
const C_CHROME      = "#101014";
const C_CHROME_MID  = "#18181e";
const C_SCREEN      = "#09090f";
const C_AMBER       = "#d97706";
const C_AMBER_DIM   = "#7a3e00";
const C_SIDEBAR     = "#0d0d16";
const C_CARD        = "#131320";
const C_CARD_IMG    = "#1c1c2c";

// ── Tiny helpers ─────────────────────────────────────────────────────────────
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const clickPulse = (frame: number, start: number, dur = 14) =>
  Math.sin(clamp((frame - start) / dur) * Math.PI);

// ── Component ─────────────────────────────────────────────────────────────────
export const BrowserFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps }  = useVideoConfig();

  // ── Entrance spring ─────────────────────────────────────────────────────
  const entS = spring({ frame, fps, config: { damping: 22, mass: 1.0, stiffness: 75 } });
  const posZ       = interpolate(entS, [0, 1], [-3.2, 0]);
  const entRotX    = interpolate(entS, [0, 1], [ 0.26, 0]);
  const entRotY    = interpolate(entS, [0, 1], [-0.32, 0]);
  const entScale   = interpolate(entS, [0, 1], [0.66, 1]);

  // ── Idle organic micro-rotation (starts blending in after entrance) ──────
  const idleMix = interpolate(frame, [50, 90], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const t       = frame / fps;
  const idleX   = Math.sin(t * 0.55 + 0.4) * 0.028 * idleMix;
  // Persistent slight Y tilt so viewer always sees a hint of depth
  const idleY   = Math.cos(t * 0.42 + 0.1) * 0.040 * idleMix + 0.055 * idleMix;

  const rotX = entRotX + idleX;
  const rotY = entRotY + idleY;

  // ── Cursor path (3 hot-spots, eased transitions) ─────────────────────────
  const cp = (f: number, a: [number,number], af: number, b: [number,number], bf: number): [number,number] => {
    const p = interpolate(f, [af, bf], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  };

  let [cx, cy]: [number,number] = [-2.2, 0.6];
  if (frame < 80)       [cx, cy] = cp(frame, [-2.2, 0.6], 0,   [1.8, 0.6],  80);
  else if (frame < 130) [cx, cy] = cp(frame, [1.8,  0.6], 80,  [1.8, -0.6], 130);
  else if (frame < 175) [cx, cy] = cp(frame, [1.8, -0.6], 130, [-0.5, -2.1], 175);
  else                  [cx, cy] = [-0.5, -2.1];

  // ── Click pulses ──────────────────────────────────────────────────────────
  const pulse1 = clickPulse(frame, 75);
  const pulse2 = clickPulse(frame, 128);
  const pulse3 = clickPulse(frame, 170);
  const anyPulse = Math.max(pulse1, pulse2, pulse3);

  // Which card gets the glow flash
  const cardEmissive = (i: number) =>
    0.022 + (i === 1 ? pulse1 * 0.20 + pulse2 * 0.12 : i === 0 ? pulse3 * 0.10 : 0);

  // Card definitions
  const cards = [
    { x: -2.25, y:  0.0 },
    { x:  0.52, y:  0.0 },
    { x:  3.28, y:  0.0 },
  ] as const;

  return (
    <group position={[0, 0, posZ]} scale={entScale} rotation={[rotX, rotY, 0]}>

      {/* ── Main aluminium shell ──────────────────────────────────────── */}
      <mesh>
        <boxGeometry args={[9.5, 6.9, 0.15]} />
        <meshStandardMaterial color={C_CHROME} metalness={0.88} roughness={0.16} />
      </mesh>

      {/* ── Top chrome bar ───────────────────────────────────────────── */}
      <mesh position={[0, 3.0, 0.01]}>
        <boxGeometry args={[9.5, 0.60, 0.12]} />
        <meshStandardMaterial color={C_CHROME_MID} metalness={0.70} roughness={0.26} />
      </mesh>

      {/* ── Traffic lights ───────────────────────────────────────────── */}
      {([["#FF6058", -4.0], ["#FEBC2E", -3.55], ["#28C840", -3.10]] as [string, number][]).map(
        ([color, x]) => (
          <mesh key={x} position={[x, 3.0, 0.095]}>
            <sphereGeometry args={[0.095, 18, 18]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} metalness={0.1} roughness={0.4} />
          </mesh>
        )
      )}

      {/* ── Address bar pill ─────────────────────────────────────────── */}
      <mesh position={[0.5, 3.0, 0.095]}>
        <boxGeometry args={[5.4, 0.29, 0.06]} />
        <meshStandardMaterial color="#222230" metalness={0.3} roughness={0.6} />
      </mesh>

      {/* URL text placeholder line */}
      <mesh position={[0.5, 3.0, 0.13]}>
        <planeGeometry args={[2.2, 0.09]} />
        <meshBasicMaterial color="#555568" />
      </mesh>

      {/* ── Screen base ──────────────────────────────────────────────── */}
      <mesh position={[0, -0.18, 0.082]}>
        <planeGeometry args={[9.4, 5.9]} />
        <meshStandardMaterial color={C_SCREEN} emissive="#060610" emissiveIntensity={0.55} />
      </mesh>

      {/* Subtle amber screen-glow rim */}
      <mesh position={[0, -0.18, 0.076]}>
        <planeGeometry args={[9.6, 6.1]} />
        <meshStandardMaterial color="#000" emissive={C_AMBER} emissiveIntensity={0.018} transparent opacity={0.55} />
      </mesh>

      {/* ── Left navigation sidebar ──────────────────────────────────── */}
      <mesh position={[-3.75, -0.18, 0.09]}>
        <planeGeometry args={[1.65, 5.9]} />
        <meshStandardMaterial color={C_SIDEBAR} />
      </mesh>
      {/* Nav item pills */}
      {([-1.35, -0.62, 0.12, 0.85, 1.58] as number[]).map((y) => (
        <mesh key={y} position={[-3.75, y, 0.1]}>
          <planeGeometry args={[1.1, 0.15]} />
          <meshBasicMaterial color="#28283a" transparent opacity={0.85} />
        </mesh>
      ))}
      {/* Active nav indicator */}
      <mesh position={[-4.42, 0.12, 0.1]}>
        <planeGeometry args={[0.05, 0.42]} />
        <meshBasicMaterial color={C_AMBER} />
      </mesh>

      {/* ── Page header strip ────────────────────────────────────────── */}
      <mesh position={[0.68, 2.54, 0.09]}>
        <planeGeometry args={[7.72, 0.50]} />
        <meshStandardMaterial color="#111120" emissive={C_AMBER} emissiveIntensity={0.012} />
      </mesh>
      {/* Breadcrumb lines */}
      <mesh position={[-1.6, 2.54, 0.1]}>
        <planeGeometry args={[2.4, 0.12]} />
        <meshBasicMaterial color="#383848" />
      </mesh>
      {/* Header CTA (glows on pulse3 = bottom-CTA click) */}
      <mesh position={[3.0, 2.54, 0.1]}>
        <planeGeometry args={[1.3, 0.26]} />
        <meshStandardMaterial color={C_AMBER_DIM} emissive={C_AMBER} emissiveIntensity={0.22 + pulse3 * 0.5} />
      </mesh>

      {/* ── Product cards ────────────────────────────────────────────── */}
      {cards.map((card, i) => (
        <group key={i}>
          {/* Card frame */}
          <mesh position={[card.x, card.y, 0.09]}>
            <planeGeometry args={[2.1, 3.4]} />
            <meshStandardMaterial
              color={C_CARD}
              emissive={C_AMBER}
              emissiveIntensity={cardEmissive(i)}
            />
          </mesh>
          {/* Product image placeholder */}
          <mesh position={[card.x, card.y + 0.65, 0.1]}>
            <planeGeometry args={[1.9, 2.0]} />
            <meshStandardMaterial
              color={C_CARD_IMG}
              emissive={C_AMBER}
              emissiveIntensity={0.025 + cardEmissive(i) * 0.6}
            />
          </mesh>
          {/* Product title line */}
          <mesh position={[card.x - 0.15, card.y - 0.95, 0.1]}>
            <planeGeometry args={[1.5, 0.13]} />
            <meshBasicMaterial color="#303040" />
          </mesh>
          {/* Price tag */}
          <mesh position={[card.x + 0.52, card.y - 1.22, 0.1]}>
            <planeGeometry args={[0.72, 0.14]} />
            <meshStandardMaterial color={C_AMBER_DIM} emissive={C_AMBER} emissiveIntensity={0.18} />
          </mesh>
        </group>
      ))}

      {/* ── Bottom CTA bar ───────────────────────────────────────────── */}
      <mesh position={[0.68, -2.38, 0.09]}>
        <planeGeometry args={[6.2, 0.44]} />
        <meshStandardMaterial
          color={C_AMBER_DIM}
          emissive={C_AMBER}
          emissiveIntensity={0.16 + pulse3 * 0.55}
        />
      </mesh>

      {/* ── Cursor ───────────────────────────────────────────────────── */}
      {/* Main dot */}
      <mesh position={[cx, cy, 0.135]}>
        <circleGeometry args={[0.088, 18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Soft glow halo */}
      <mesh position={[cx, cy, 0.132]}>
        <circleGeometry args={[0.22, 18]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.10} />
      </mesh>

      {/* Click ripple ring */}
      {anyPulse > 0.02 && (
        <mesh position={[cx, cy, 0.130]}>
          <ringGeometry args={[0.1 + anyPulse * 0.42, 0.13 + anyPulse * 0.42, 32]} />
          <meshBasicMaterial color={C_AMBER} transparent opacity={anyPulse * 0.72} />
        </mesh>
      )}

    </group>
  );
};
