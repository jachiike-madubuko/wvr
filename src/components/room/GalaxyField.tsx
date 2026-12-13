"use client";

import dynamic from "next/dynamic";
import type { ReactNode, RefObject } from "react";

const GalaxyBackground = dynamic(() => import("./GalaxyBackground"), {
  ssr: false,
});

export function GalaxyField({
  fieldRef,
  paused = false,
  children,
}: {
  fieldRef?: RefObject<HTMLDivElement | null>;
  paused?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={fieldRef}
      className="relative flex h-full w-full flex-col overflow-hidden px-4 py-4 sm:px-6 sm:py-5"
    >
      {/* Instant SSR / no-WebGL CSS fallback */}
      <div className="wv-stars" aria-hidden="true" />
      <div className="wv-nebula" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <GalaxyBackground disableAnimation={paused} />
      </div>
      <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
        {children}
      </div>
    </div>
  );
}
