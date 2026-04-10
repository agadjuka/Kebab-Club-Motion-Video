/**
 * BrowserScene — 3D browser mockup scene.
 *
 * Video texture approach: THREE.VideoTexture reads directly from the
 * HTMLVideoElement during Three.js's own render pass — synchronous, no
 * onVideoFrame callbacks, no CanvasTexture timing gaps. This eliminates
 * the one-frame-behind / stutter issue that the canvas approach had.
 */
import React from "react";
import { useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  prefetch,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Video,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BrowserFrame } from "../components/BrowserFrame";
import { getMockupExitMotion } from "../components/mockupExitMotion";
import * as THREE from "three";

// ── Camera rig (driven purely by frame, no useFrame) ─────────────────────────
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();

  const zoomProgress = interpolate(frame, [60, 205], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const z = interpolate(zoomProgress, [0, 1], [12.0, 10.1]);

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

// ── Inner Three.js component ──────────────────────────────────────────────────
// Must live inside ThreeCanvas so it has Three.js context.
// Creates VideoTextures lazily from video element refs and passes them to
// BrowserFrame. THREE.VideoTexture.update() is called by the WebGLRenderer
// automatically — perfectly in sync with the GPU draw call.
type ThreeVideoGroupProps = {
  videoRef1: React.RefObject<HTMLVideoElement | null>;
  videoRef2: React.RefObject<HTMLVideoElement | null>;
  swapVideoAtFrame: number;
  transitionScale: number;
  transitionRotateX: number;
  transitionRotateY: number;
  transitionRotateZ: number;
  transitionX: number;
  transitionZ: number;
  showInteractions: boolean;
  animateEntrance: boolean;
  frameOpacity: number;
  extraScale: number;
  extraRotateX: number;
  extraRotateY: number;
  extraRotateZ: number;
  extraMoveY: number;
  extraMoveZ: number;
};

const ThreeVideoGroup: React.FC<ThreeVideoGroupProps> = ({
  videoRef1,
  videoRef2,
  swapVideoAtFrame,
  transitionScale,
  transitionRotateX,
  transitionRotateY,
  transitionRotateZ,
  transitionX,
  transitionZ,
  showInteractions,
  animateEntrance,
  frameOpacity,
  extraScale,
  extraRotateX,
  extraRotateY,
  extraRotateZ,
  extraMoveY,
  extraMoveZ,
}) => {
  const frame = useCurrentFrame();

  // Cached VideoTexture instances — created once per video element ref.
  // Doing it during render (not in useMemo) because refs are set by React's
  // commit phase BEFORE fiber's useLayoutEffect fires the Three.js render.
  const tex1Ref = React.useRef<THREE.VideoTexture | null>(null);
  const tex2Ref = React.useRef<THREE.VideoTexture | null>(null);

  const v1 = videoRef1.current;
  if (v1 && !tex1Ref.current) {
    const t = new THREE.VideoTexture(v1);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    tex1Ref.current = t;
  }

  const v2 = videoRef2.current;
  if (v2 && !tex2Ref.current) {
    const t = new THREE.VideoTexture(v2);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    tex2Ref.current = t;
  }

  const activeTexture =
    frame >= swapVideoAtFrame && tex2Ref.current
      ? tex2Ref.current
      : tex1Ref.current ?? null;

  return (
    <group
      scale={[
        1.3 * transitionScale * extraScale,
        1.3 * transitionScale * extraScale,
        1.3 * transitionScale * extraScale,
      ]}
      rotation={[
        transitionRotateX + extraRotateX,
        transitionRotateY + extraRotateY,
        transitionRotateZ + extraRotateZ,
      ]}
      position={[transitionX, extraMoveY, transitionZ + extraMoveZ]}
    >
      <BrowserFrame
        videoTexture={activeTexture}
        showInteractions={showInteractions}
        animateEntrance={animateEntrance}
        frameOpacity={frameOpacity}
      />
    </group>
  );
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

  const videoRef1 = React.useRef<HTMLVideoElement>(null);
  const videoRef2 = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (!video2Src) return;
    const { free } = prefetch(video2Src, { method: "blob-url" });
    return () => { free(); };
  }, [video2Src]);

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
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }
  );

  const transitionInProgress = interpolate(frame, [0, transitionFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hasUnifiedFlip = Boolean(videoSrc2);

  // Anticipation: browser pulls back before flip
  const anticipation = hasUnifiedFlip
    ? interpolate(frame,
        [swapVideoAtFrame - transitionFrames - 10, swapVideoAtFrame - transitionFrames],
        [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) })
    : 0;
  const anticipationZ = -0.35 * anticipation;
  const anticipationScale = 1 - 0.025 * anticipation;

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
        easing: Easing.out(Easing.back(1.8)),
      })
    : 0;

  // Motion blur spike during flip
  const flipBlurPx = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 0.4, 1], [0, 3, 1.5])
      : interpolate(inFlip, [0, 0.3, 1], [1.5, 3, 0])
    : 0;

  const transitionRotateY = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, Math.PI / 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [-Math.PI / 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "out"
      ? interpolate(transitionOutProgress, [0, 1], [0, Math.PI / 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(transitionInProgress, [0, 1], [-Math.PI / 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const transitionRotateX = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, 0.018], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [0.018, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "none" ? 0 : 0.02;

  const transitionScale = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [1, 0.978], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [0.978, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "none" ? 1 : 0.985;

  const transitionZ = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, -0.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [-0.22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "none" ? 0 : -0.18;

  const transitionX = 0;

  const transitionOpacity = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [1, 0.96], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "out"
      ? interpolate(transitionOutProgress, [0, 0.5, 1], [1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : transitionType === "in"
        ? interpolate(transitionInProgress, [0, 0.5, 1], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : 1;

  const transitionBlur = hasUnifiedFlip
    ? frame < swapVideoAtFrame
      ? interpolate(outFlip, [0, 1], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(inFlip, [0, 1], [0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : transitionType === "none"
      ? 0
      : transitionType === "out"
        ? interpolate(transitionOutProgress, [0, 1], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(transitionInProgress, [0, 1], [0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // After the unified flip, apply a subtle scale settle for video2.
  const reverseSettle = hasUnifiedFlip
    ? interpolate(frame, [swapVideoAtFrame + transitionFrames - 10, swapVideoAtFrame + transitionFrames + 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const settleScale = interpolate(reverseSettle, [0, 1], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Independent 3D rotation: fully decoupled from scale settle.
  const continuousRotateY = hasUnifiedFlip
    ? interpolate(
        frame,
        [swapVideoAtFrame + 2, sceneDurationInFrames - 1],
        [0, 0.14],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.linear,
        }
      )
    : 0;
  const settleZ = 0;
  const exitMotion = getMockupExitMotion({ frame, sceneDurationInFrames });

  const finalScale = transitionScale * settleScale * anticipationScale;
  const finalRotateX = transitionRotateX;
  const finalRotateY = transitionRotateY + continuousRotateY;
  const finalRotateZ = 0;
  const finalZ = transitionZ + settleZ + anticipationZ;
  const totalBlur = transitionBlur + exitMotion.blurPx + flipBlurPx;

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity * transitionOpacity }}>
      {/* Bokeh background — soft blurred lights for DOF feel */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{
          position: "absolute", width: 220, height: 220, borderRadius: "50%",
          left: "12%", top: "18%",
          background: "radial-gradient(circle, rgba(191,161,95,0.08) 0%, transparent 70%)",
          filter: "blur(50px)",
        }} />
        <div style={{
          position: "absolute", width: 160, height: 160, borderRadius: "50%",
          right: "8%", top: "60%",
          background: "radial-gradient(circle, rgba(191,161,95,0.06) 0%, transparent 70%)",
          filter: "blur(45px)",
        }} />
        <div style={{
          position: "absolute", width: 280, height: 280, borderRadius: "50%",
          right: "20%", top: "8%",
          background: "radial-gradient(circle, rgba(217,119,6,0.05) 0%, transparent 70%)",
          filter: "blur(60px)",
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ filter: `blur(${totalBlur}px)` }}>
      {/* Hidden DOM video elements. Remotion's frame-sync engine tracks them
          (seeks to the correct timestamp before capture). THREE.VideoTexture
          reads them directly during the GPU draw call — no async callbacks. */}
      <AbsoluteFill style={{ opacity: 0, pointerEvents: "none" }}>
        <Video
          ref={videoRef1}
          src={staticFile(videoSrc)}
          muted
        />
        {videoSrc2 ? (
          // premountFor ensures videoRef2 is populated (and video2 is decoded)
          // well before swapVideoAtFrame so the texture swap is instant.
          <Sequence from={Math.max(0, swapVideoAtFrame)} premountFor={60}>
            <Video
              ref={videoRef2}
              src={video2Src ?? staticFile(videoSrc2)}
              muted
            />
          </Sequence>
        ) : null}
      </AbsoluteFill>

      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0.6, 12], fov: 45 }}
      >
        <CameraRig />

        <ambientLight intensity={0.3} />
        <directionalLight position={[6, 9, 7]} intensity={0.8} color="#f0f0ff" />
        <Environment preset="city" environmentIntensity={0.15} />

        <ThreeVideoGroup
          videoRef1={videoRef1}
          videoRef2={videoRef2}
          swapVideoAtFrame={swapVideoAtFrame}
          transitionScale={finalScale}
          transitionRotateX={finalRotateX}
          transitionRotateY={finalRotateY}
          transitionRotateZ={finalRotateZ}
          transitionX={transitionX}
          transitionZ={finalZ}
          showInteractions={hasUnifiedFlip ? frame < swapVideoAtFrame : showInteractions}
          animateEntrance={animateFrameEntrance}
          frameOpacity={exitMotion.opacity}
          extraScale={exitMotion.scale}
          extraRotateX={exitMotion.rotateX}
          extraRotateY={exitMotion.rotateY}
          extraRotateZ={exitMotion.rotateZ}
          extraMoveY={exitMotion.moveY}
          extraMoveZ={exitMotion.moveZ}
        />
      </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
