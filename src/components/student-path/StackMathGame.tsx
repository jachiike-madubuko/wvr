"use client";

import { useEffect, useRef, useState } from "react";
import type { ProgressEvent } from "@/lib/games/runtimes/stack-quiz/engine/progress/events";

export type MathGameSlug = "station-luna-math" | "beaver-dam-math";

/** Pre-unlock all 6 blocks on the demo link (marks blocks 1–5 done so block 6 is also open). */
export const DEMO_UNLOCK: Record<MathGameSlug, string[]> = {
  "station-luna-math": ["b1-bring", "b2-take", "b3-missing", "b4-compare", "b5-big"],
  "beaver-dam-math": ["b1-bring", "b2-take", "b3-missing", "b4-compare", "b5-big"],
};

type Status = "loading" | "ready" | "error";

function scopedStorage(prefix: string) {
  return {
    getItem(key: string) {
      try {
        return window.localStorage.getItem(prefix + key);
      } catch {
        return null;
      }
    },
    setItem(key: string, value: string) {
      try {
        window.localStorage.setItem(prefix + key, value);
      } catch {
        // storage blocked: progress stays in memory for this session
      }
    },
  };
}

export function StackMathGame({
  slug,
  studentId,
  token,
  title,
  onProgressEvent,
}: {
  slug: MathGameSlug;
  studentId: string;
  token?: string;
  title: string;
  onProgressEvent?: (event: ProgressEvent) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgressEvent);
  onProgressRef.current = onProgressEvent;
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!studentId) return;
    let cancelled = false;
    let handle: { destroy(): void } | null = null;
    setStatus("loading");

    void (async () => {
      try {
        const [{ mountBlock }, { pack }] = await Promise.all([
          import("@/lib/games/runtimes/stack-quiz/engine/block/mount"),
          slug === "beaver-dam-math"
            ? import("@/lib/games/runtimes/stack-quiz/pack-beaver-dam-math")
            : import("@/lib/games/runtimes/stack-quiz/pack-station-luna-math"),
        ]);
        const el = hostRef.current;
        if (cancelled || !el) return;

        const storage = scopedStorage(`weavr.game:${slug}:${studentId}:`);
        if (
          token === "demo-space-lesson" &&
          !storage.getItem(`icm:progress:${slug}:${studentId}`)
        ) {
          storage.setItem(
            `icm:progress:${slug}:${studentId}`,
            JSON.stringify({ done: DEMO_UNLOCK[slug], mastered: [] }),
          );
        }

        const block = mountBlock(el, {
          pack,
          blockId: "b3-missing",
          student: studentId,
          storage,
          onProgress: (event) => {
            onProgressRef.current?.(event);
          },
          focusOnActivate: true,
        });
        handle = block;
        await block.ready;
        if (cancelled) {
          block.destroy();
          return;
        }
        block.activate();
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, [slug, studentId, token]);

  if (status === "error" || !studentId) {
    return (
      <div
        role="alert"
        className="flex aspect-video w-full items-center justify-center rounded-xl bg-black/40 p-4 text-center text-sm font-semibold"
      >
        This game could not load. Your progress is safe.
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={hostRef}
        data-testid="stack-math-host"
        data-game-slug={slug}
        role="group"
        aria-label={`${title}. Use arrow keys and Enter.`}
        className="w-full overflow-hidden rounded-xl"
        style={{
          aspectRatio: "16 / 9",
          background: slug === "beaver-dam-math" ? "#163326" : "#070b1f",
        }}
      />
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl text-xs font-bold text-slate-200">
          Loading {title}...
        </div>
      )}
    </div>
  );
}
