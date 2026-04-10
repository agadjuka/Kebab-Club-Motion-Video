import fs from "node:fs/promises";
import path from "node:path";
import {bundle} from "@remotion/bundler";
import {getCompositions, renderStill} from "@remotion/renderer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "dev-export");
const FRAMES_DIR = path.join(OUT_DIR, "frames");
const CODE_DIR = path.join(OUT_DIR, "code");

const CODE_FILES = [
  "src/Composition.tsx",
  "src/Root.tsx",
  "src/scenes/TextScene.tsx",
  "src/scenes/BrowserScene.tsx",
  "src/scenes/CompleteLooksScene.tsx",
];

const SCENE_FRAMES = [
  {scene: "logo", frames: [0, 12, 30, 44]},
  {scene: "layout", frames: [45, 96, 152, 209]},
  {scene: "text", frames: [200, 238, 286, 329]},
  {scene: "browser", frames: [306, 390, 487, 519]},
  {scene: "complete-looks", frames: [520, 590, 678, 760]},
];

const CHRONOLOGY = [
  {
    scene: "logo",
    frameRange: [0, 44],
    description:
      "Логотип появляется с пружиной, мягким glow и radial-mask reveal, затем премиум-выход с легким lift/blur.",
  },
  {
    scene: "layout",
    frameRange: [45, 209],
    description:
      "Fashion layout: центральный hero + карточки залетают через spring/interpolate, затем быстрый диагональный wipe-выход.",
  },
  {
    scene: "text",
    frameRange: [200, 329],
    description:
      "Двухэтапный текстовый reveal словами; первая фраза уходит и сразу входит вторая, без лишней паузы.",
  },
  {
    scene: "browser",
    frameRange: [306, 519],
    description:
      "3D Browser mockup с VideoTexture, плавным camera rig и unified flip-переходом между video1/video2.",
  },
  {
    scene: "complete-looks",
    frameRange: [520, 769],
    description:
      "Финальная сцена с круглыми карточками, flow-обводкой, merge-анимацией и итоговым счетчиком Total Value.",
  },
];

const ensureDir = async (dir) => {
  await fs.mkdir(dir, {recursive: true});
};

const resetFramesDir = async () => {
  await fs.rm(FRAMES_DIR, {recursive: true, force: true});
  await ensureDir(FRAMES_DIR);
};

const copyCodeAsTxt = async () => {
  await ensureDir(CODE_DIR);
  await Promise.all(
    CODE_FILES.map(async (relPath) => {
      const src = path.join(ROOT, relPath);
      const base = path.basename(relPath, path.extname(relPath));
      const dst = path.join(CODE_DIR, `${base}.txt`);
      await fs.copyFile(src, dst);
    }),
  );
};

const writeChronology = async () => {
  const timeline = {
    compositionId: "MyComp",
    resolution: {width: 1920, height: 1080, fps: 30},
    scenes: CHRONOLOGY,
    keyframes: SCENE_FRAMES,
  };
  await fs.writeFile(
    path.join(OUT_DIR, "timeline-chronology.json"),
    JSON.stringify(timeline, null, 2),
    "utf8",
  );
};

const exportFrames = async () => {
  const bundled = await bundle({
    entryPoint: path.join(ROOT, "src/index.ts"),
    onProgress: (p) => {
      if (p === 1) console.log("Bundle complete.");
    },
  });

  const compositions = await getCompositions(bundled, {
    inputProps: {},
    logLevel: "error",
  });
  const composition = compositions.find((c) => c.id === "MyComp");
  if (!composition) {
    throw new Error('Composition "MyComp" not found.');
  }

  for (const {scene, frames} of SCENE_FRAMES) {
    const sceneDir = path.join(FRAMES_DIR, scene);
    await ensureDir(sceneDir);
    for (const frame of frames) {
      const outPath = path.join(sceneDir, `frame-${String(frame).padStart(4, "0")}.png`);
      await renderStill({
        serveUrl: bundled,
        composition,
        frame,
        output: outPath,
        imageFormat: "png",
        overwrite: true,
        scale: 1,
        inputProps: {},
        logLevel: "error",
      });
      console.log(`Rendered: ${outPath}`);
    }
  }
};

const main = async () => {
  await ensureDir(OUT_DIR);
  await resetFramesDir();
  await copyCodeAsTxt();
  await writeChronology();
  await exportFrames();
  console.log("Done: dev-export prepared.");
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
