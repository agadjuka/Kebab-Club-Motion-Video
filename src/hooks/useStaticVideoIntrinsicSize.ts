import { useLayoutEffect, useRef, useState } from "react";
import { useDelayRender } from "remotion";

/**
 * Reads decoded width/height of a static-file video so layout can match its aspect ratio.
 * Blocks the current frame via delayRender until metadata is available (or on error uses 16∶9).
 */
export function useStaticVideoIntrinsicSize(src: string): { width: number; height: number } | null {
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const handleRef = useRef<number | undefined>(undefined);

  if (dims === null && handleRef.current === undefined) {
    handleRef.current = delayRender(`Video intrinsic size: ${src}`);
  }

  useLayoutEffect(() => {
    if (dims !== null) {
      return;
    }

    const handle = handleRef.current;
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;

    const finish = (width: number, height: number) => {
      const w = width > 0 && height > 0 ? width : 16;
      const h = width > 0 && height > 0 ? height : 9;
      setDims({ width: w, height: h });
      if (handle !== undefined) {
        continueRender(handle);
        handleRef.current = undefined;
      }
    };

    const onMeta = () => {
      finish(video.videoWidth, video.videoHeight);
    };
    const onErr = () => {
      finish(16, 9);
    };

    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("error", onErr);
    video.src = src;

    return () => {
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("error", onErr);
      video.removeAttribute("src");
      video.load();
      if (handleRef.current !== undefined) {
        continueRender(handleRef.current);
        handleRef.current = undefined;
      }
    };
  }, [dims, src, continueRender]);

  return dims;
}
