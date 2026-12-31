import { useEffect, useState } from "react";
import { slug } from "./details";
import type { PublicList } from "./catalog";

export function useGifts(initial: PublicList, live: boolean) {
  const [list, publish] = useState(initial);
  useEffect(() => {
    const section = document.getElementById("presentes");
    if (!section || !live) return;
    let nearby = false,
      stopped = false;
    let pending = false,
      revision = initial.revision;
    const abort = new AbortController();
    async function refresh() {
      if (stopped || pending || document.hidden || !nearby) return;
      pending = true;
      try {
        const res = await fetch("/c/" + slug + "/presentes", {
          cache: "no-store",
          headers: { "If-None-Match": '"' + revision + '"' },
          signal: abort.signal,
        });
        if (!res.ok) return;
        const next: PublicList = await res.json();
        if (!stopped && next.revision !== revision) {
          revision = next.revision;
          publish(next);
        }
      } catch {
        // Retain the last successful list and retry on the next check.
      } finally {
        pending = false;
      }
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        nearby = entry.isIntersecting;
        if (nearby) void refresh();
      },
      { rootMargin: "320px" },
    );
    watcher.observe(section);
    const timer = window.setInterval(refresh, 20000);
    const channel =
      typeof BroadcastChannel === "function"
        ? new BroadcastChannel(slug + "-presentes")
        : null;
    channel?.addEventListener("message", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      watcher.disconnect();
      abort.abort();
      channel?.close();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [live, initial.revision]);
  return list.gifts;
}
