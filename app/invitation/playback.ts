import { useEffect, useEffectEvent, type RefObject } from "react";

// Start synchronously in the tap. Some webviews throw or return no promise.
export async function playMedia(element: HTMLMediaElement) {
  try {
    await element.play();
  } catch (error) {
    console.warn("[invitation]", {
      stage: element.tagName === "VIDEO" ? "video" : "audio",
      reason:
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "blocked"
          : "play_failed",
    });
    throw error;
  }
}

export function useOpeningGuard(
  ref: RefObject<HTMLVideoElement | null>,
  active: boolean,
  fallback: () => void,
) {
  const finish = useEffectEvent(fallback);
  useEffect(() => {
    if (!active) return;
    const video = ref.current;
    let time = video?.currentTime;
    let stalled = 0;
    const timer = window.setInterval(() => {
      if (document.hidden || video?.currentTime !== time) {
        time = video?.currentTime;
        stalled = 0;
      } else if (++stalled >= 8 || video?.error) {
        window.clearInterval(timer);
        console.warn("[invitation]", {
          stage: "opening",
          reason: "no_progress",
        });
        finish();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, ref]);
}
