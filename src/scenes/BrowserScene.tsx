/**
 * BrowserScene — 3D browser mockup scene.
 *
 * Layout: ThreeCanvas fills the AbsoluteFill (same background as the rest of
 * the composition already showing behind it).  The browser occupies ~60% of
 * screen width, centred, with natural margins on all sides.
 *
 * Lighting rig:
 *  - Soft ambient (fills shadows)
 *  - Key light (top-right, cool-white)
 *  - Fill light (left, amber/warm)
 *  - Rim/back light (bottom, subtle amber — matches brand)
 *
 * Camera: perspective at z=12, slowly zooms to z=10 (eased pull-focus).
 * Forbidden: no useFrame() hooks anywhere in this tree.
 */
import React from "react";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Easing, interpolate, prefetch, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Video } from "@remotion/media";
import { BrowserFrame } from "../components/BrowserFrame";
import { CanvasTexture } from "three";

// ── Camera rig (driven purely by frame, no useFrame) ─────────────────────────
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  // Slowly pulls closer over the whole scene duration
  const zoomProgress = interpolate(frame, [60, 205], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const z = interpolate(zoomProgress, [0, 1], [12.0, 10.1]);

  // Slight downward drift on entrance then settles
  const yProgress = interpolate(frame, [0, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const y = interpolate(yProgress, [0, 1], [0.6, 0]);

  camera.position.set(0, y, z);
  camera.lookAt(0, 0, 0);

  return null;
};

// ── Scene ─────────────────────────────────────────────────────────────────────
type BrowserSceneProps = {
  videoSrc?: string;
  videoSrc2?: string;
  swapVideoAtFrame?: number;
  showInteractions?: boolean;
  sceneDurationInFrames?: number;
  transitionType?: "none" | "out" | "in";
  transitionFrames?: number;
  animateFrameEntrance?: boolean;
};

export const BrowserScene: React.FC<BrowserSceneProps> = ({
  videoSrc = "video1.mp4",
  videoSrc2,
  swapVideoAtFrame = 0,
  showInteractions = true,
  sceneDurationInFrames = 213,
  transitionType = "none",
  transitionFrames = 12,
  animateFrameEntrance = true,
}) => {
  const frame = useCurrentFrame();
  const width = 1280;
  const height = 720;
  const video2Src = videoSrc2 ? staticFile(videoSrc2) : null;

  React.useEffect(() => {
    if (!video2Src) {
      return;
    }
    const { free } = prefetch(video2Src, { method: "blob-url" });
    return () => {
      free();
    };
  }, [video2Src]);

  const [canvasStuff1] = React.useState(() => {
    const w = 1920;
    const h = 1080;
    const canvas =
      typeof OffscreenCanvas !== "undefined"
        ? new OffscreenCanvas(w, h)
        : Object.assign(document.createElement("canvas"), { width: w, height: h });
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not create 2D context for video texture.");
    }
    const texture = new CanvasTexture(canvas as any);
    return { context, texture };
  });

  const [canvasStuff2] = React.useState(() => {
    const w = 1920;
    const h = 1080;
    const canvas =
      typeof OffscreenCanvas !== "undefined"
        ? new OffscreenCanvas(w, h)
        : Object.assign(document.createElement("canvas"), { width: w, height: h });
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not create 2D context for video texture.");
    }
    const texture = new CanvasTexture(canvas as any);
    return { context, texture };
  });

  const onVideoFrame1 = React.useCallback(
    (frameSource: CanvasImageSource) => {
      canvasStuff1.context.drawImage(frameSource, 0, 0, 1920, 1080);
      canvasStuff1.texture.needsUpdate = true;
    },
    [canvasStuff1.context, canvasStuff1.texture]
  );

  const onVideoFrame2 = React.useCallback(
    (frameSource: CanvasImageSource) => {
      canvasStuff2.context.drawImage(frameSource, 0, 0, 1920, 1080);
      canvasStuff2.texture.needsUpdate = true;
    },
    [canvasStuff2.context, canvasStuff2.texture]
  );

  const activeTexture = videoSrc2 && frame >= swapVideoAtFrame ? canvasStuff2.texture : canvasStuff1.texture;

  // Scene fades in quickly as the text is still exiting
  const sceneOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const transitionOutProgress = interpolate(
    frame,
    [Math.max(0, sceneDurationInFrames - transitionFrames), sceneDurationInFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    }
  );

  const transitionInProgress = interpolate(frame, [0, transitionFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hasUnifiedFlip = Boolean(videoSrc2);
  const outFlip = hasUnifiedFlip
    ? interpolate(frame, [swapVideoAtFrame - transitionFrames, swapVideoAtFrame], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.cubic),
      })
    : 0;
  const inFlip = hasUnifiedFlip
    ? interpolate(frame, [swapVideoAtFrame, swapVideoAtFrame + transitionFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const transitionRotateY = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, Math.PI / 2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [-Math.PI / 2, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "out"
      ? interpolate(transitionOutProgress, [0, 1], [0, Math.PI / 2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(transitionInProgress, [0, 1], [-Math.PI / 2, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const transitionRotateX = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, 0.018], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [0.018, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "none" ? 0 : 0.02;
  const transitionScale = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [1, 0.978], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [0.978, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "none" ? 1 : 0.985;
  const transitionZ = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, -0.22], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [-0.22, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "none" ? 0 : -0.18;
  const transitionX = 0;
  const transitionOpacity = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [1, 0.96], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [0.96, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "out"
      ? interpolate(transitionOutProgress, [0, 0.5, 1], [1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : transitionType === "in"
        ? interpolate(transitionInProgress, [0, 0.5, 1], [0, 1, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : 1;
  const transitionBlur = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, 0.6], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(inFlip, [0, 1], [0.6, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
    : transitionType === "none"
      ? 0
      : transitionType === "out"
        ? interpolate(transitionOutProgress, [0, 1], [0, 0.8], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        : interpolate(transitionInProgress, [0, 1], [0.8, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity * transitionOpacity, filter: `blur(${transitionBlur}px)` }}>
      {/* Keep the same global background while browser scene fades in */}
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
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(at 0% 0%, rgba(217, 119, 6, 0.15) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(191, 161, 95, 0.10) 0px, transparent 50%)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
          backgroundSize: "100px 100px",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 520px at 50% 42%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Hidden DOM videos drive canvas textures; keep outside ThreeCanvas */}
      <AbsoluteFill style={{ opacity: 0, pointerEvents: "none" }}>
        <Video src={staticFile(videoSrc)} muted headless onVideoFrame={onVideoFrame1} />
        {videoSrc2 ? (
          // Start exactly at swap to avoid entering already advanced frames.
          <Sequence from={Math.max(0, swapVideoAtFrame)}>
            <Video src={video2Src ?? staticFile(videoSrc2)} muted headless onVideoFrame={onVideoFrame2} />
          </Sequence>
        ) : null}
      </AbsoluteFill>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0.6, 12], fov: 45 }}
      >
        {/* Camera controller */}
        <CameraRig />

        {/* ── Lighting rig ──────────────────────────────────────────── */}
        {/* Soft ambient */}
        <ambientLight intensity={0.28} />

        {/* Key light — cool white from top-right */}
        <directionalLight position={[6, 9, 7]} intensity={1.0} color="#f0f0ff" />

        {/* Fill light — warm amber from the left */}
        <directionalLight position={[-5, 2, 5]} intensity={0.40} color="#d97706" />

        {/* Rim/back light — subtle amber from below */}
        <directionalLight position={[0, -7, 2]} intensity={0.18} color="#bfa15f" />

        {/* Specular point inside the "room" */}
        <pointLight position={[0, 0, 9]} intensity={0.35} color="#c8c8e8" />

        {/* ── Browser mockup ────────────────────────────────────────── */}
        <group
          scale={[1.3 * transitionScale, 1.3 * transitionScale, 1.3 * transitionScale]}
          rotation={[transitionRotateX, transitionRotateY, 0]}
          position={[transitionX, 0, transitionZ]}
        >
          <BrowserFrame
            videoTexture={activeTexture}
            showInteractions={hasUnifiedFlip ? frame < swapVideoAtFrame : showInteractions}
            animateEntrance={animateFrameEntrance}
          />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
