import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ROI_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/RoiVisualTrustScene";
import { TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/TryForFreeWebsiteScene";
import { SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/SevenDayTrialScene";
import { KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/KetlyOutroScene";
import { COMPLETE_LOOKS_EXIT_START_LOCAL } from "./scenes/CompleteLooksScene";

const completeLooksStart = 533;
const roiVisualTrustStart =
  completeLooksStart + COMPLETE_LOOKS_EXIT_START_LOCAL + 9;
const tryForFreeStart = roiVisualTrustStart + ROI_SCENE_REQUIRED_LOCAL_FRAMES;
const sevenDayTrialStart = tryForFreeStart + TRY_FOR_FREE_SCENE_REQUIRED_LOCAL_FRAMES;
const ketlyOutroStart = sevenDayTrialStart + SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES;
/** Must match `compositionDurationInFrames` in Composition.tsx. */
const compositionDurationInFrames = Math.max(
  1039,
  ketlyOutroStart + KETLY_OUTRO_SCENE_REQUIRED_LOCAL_FRAMES + 8,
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
