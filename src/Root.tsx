import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ROI_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/RoiVisualTrustScene";
import { COMPLETE_LOOKS_EXIT_START_LOCAL } from "./scenes/CompleteLooksScene";

const completeLooksStart = 569;
const roiVisualTrustStart =
  completeLooksStart + COMPLETE_LOOKS_EXIT_START_LOCAL + 9;
/** Must match `compositionDurationInFrames` in Composition.tsx. */
const compositionDurationInFrames = Math.max(
  1039,
  roiVisualTrustStart + ROI_SCENE_REQUIRED_LOCAL_FRAMES + 8,
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MyComp"
        component={MyComposition}
        durationInFrames={compositionDurationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
