import React from "react";
import { staticFile } from "remotion";
import { useTexture } from "@react-three/drei";
import type * as THREE from "three";

export type SafariMockupProps = {
  /** URL string to show in the address bar (optional). */
  url?: string;
  /** PNG/SVG path under Remotion public/, e.g. \"safari-mockup.png\" */
  src: string;
  /**
   * Mockup logical size in 3D units (not pixels).
   * Pick any values — the aspect ratio matters most.
   */
  width?: number;
  height?: number;
  /**
   * Screen rectangle in normalized coordinates inside the mockup,
   * if your PNG is NOT transparent in the screen area.
   * If your mockup image has a transparent screen hole, you can omit this.
   *
   * x/y are top-left in [0..1], w/h are size in [0..1].
   */
  screenRect?: { x: number; y: number; w: number; h: number };
  /** Corner radius for the video plane (in 3D units). */
  screenRadius?: number;
  /**
   * Video placeholder color while the real video isn't wired yet.
   * This will be replaced by a video texture later.
   */
  screenColor?: string;
};

/**
 * A lightweight 3D browser mockup:
 * - Front plane = your PNG/SVG mockup texture (with alpha)
 * - Screen plane behind it = where the video will render
 *
 * Best workflow:
 * - Export PNG with transparency for the screen area.
 * - Keep only the bezel + toolbar + shadows in the PNG.
 */
export const SafariMockup: React.FC<SafariMockupProps> = ({
  src,
  width = 9.6,
  height = 6.0,
  screenRect,
  screenRadius = 0.22,
  screenColor = "#0b0b12",
}) => {
  const tex = useTexture(staticFile(src)) as THREE.Texture;
  tex.colorSpace = (tex as any).colorSpace ?? (tex as any).encoding;

  // Default: typical browser chrome height ~12% with small inner margins
  const rect = screenRect ?? { x: 0.06, y: 0.14, w: 0.88, h: 0.80 };

  // Convert normalized rect (top-left) → local plane coords (centered)
  const screenW = width * rect.w;
  const screenH = height * rect.h;
  const screenCenterX = (rect.x + rect.w / 2 - 0.5) * width;
  const screenCenterY = (0.5 - (rect.y + rect.h / 2)) * height;

  return (
    <group>
      {/* Screen plane (video goes here later) */}
      <mesh position={[screenCenterX, screenCenterY, 0.01]}>
        <planeGeometry args={[screenW, screenH]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={0.18} />
      </mesh>

      {/* Rounded-corner mask illusion: subtle inner shadow frame */}
      <mesh position={[screenCenterX, screenCenterY, 0.012]}>
        <planeGeometry args={[screenW, screenH]} />
        <meshStandardMaterial
          color="#000000"
          transparent
          opacity={0.18}
          emissive="#000000"
          emissiveIntensity={0}
        />
      </mesh>

      {/* Mockup bezel / toolbar image (with alpha) */}
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={tex} transparent />
      </mesh>

      {/* NOTE: screenRadius reserved for a future rounded-rect geometry/shader.
          For now we rely on your PNG having rounded screen corners OR the video having safe margins. */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[width + 0.12, height + 0.12, 0.08]} />
        <meshStandardMaterial color="#111118" metalness={0.65} roughness={0.28} />
      </mesh>
    </group>
  );
};

