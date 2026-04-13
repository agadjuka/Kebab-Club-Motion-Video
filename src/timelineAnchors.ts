import { ROI_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/RoiVisualTrustScene";
import { SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES } from "./scenes/SevenDayTrialScene";

/**
 * Global frame where `KetlyOutroScene` `<Sequence from={…}>` starts
 * (переход из SevenDayTrial → Ketly).
 */
export const KETLY_OUTRO_START_GLOBAL = 1050;

export const ketlyOutroStart = KETLY_OUTRO_START_GLOBAL;

export const sevenDayTrialStart = ketlyOutroStart - SEVEN_DAY_TRIAL_SCENE_REQUIRED_LOCAL_FRAMES;

export const roiVisualTrustStart = sevenDayTrialStart - ROI_SCENE_REQUIRED_LOCAL_FRAMES;
