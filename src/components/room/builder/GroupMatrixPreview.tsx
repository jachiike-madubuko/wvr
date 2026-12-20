"use client";

import type {
  BlendIntensity,
  BuilderDirective,
  PackPreviewSummary,
} from "@/domain/builder/types";
import { PACK_COLORS, type RoomPack } from "@/lib/room/types";
import type { PackId } from "@/lib/switch-requests/model";

const CORE_STANDARDS = ["RL.2.1", "RF.2.3", "2.G.A.3", "2.OA.A.1", "2-PS1-1"];

export function GroupMatrixPreview({
  directive,
  packs,
  previews,
  onPackOverrideChange,
  onInspectPack,
}: {
  directive: BuilderDirective;
  packs: RoomPack[];
  previews: PackPreviewSummary[];
  onPackOverrideChange: (
    packId: PackId,
    value: "inherit" | BlendIntensity | "muted",
  ) => void;
  onInspectPack: (packId: PackId) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="builder-matrix-grid">
      {previews.map((prev) => {
        const pack = packs.find((p) => p.id === prev.packId);
        const label = pack?.label ?? prev.packId;
        const color = pack?.color ?? PACK_COLORS[prev.packId] ?? "#38bdf8";
        const isTargeted = directive.targetPackIds.includes(prev.packId);
        const ov = directive.packOverrides?.[prev.packId];
        const selectValue: string =
          !isTargeted || ov?.disabled
            ? "muted"
            : (ov?.intensity ?? "inherit");

        return (
          <div
            key={prev.packId}
            data-testid={`builder-matrix-card-${prev.packId}`}
            className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-[#232c3f] bg-[#0a0e1a]/80 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: color }}
                />
                <span className="truncate text-xs font-bold text-[#f6f1ea]">
                  {label}
                </span>
              </div>

              <select
                aria-label={`${label} intensity override`}
                data-testid={`pack-override-${prev.packId}`}
                value={selectValue}
                onChange={(e) =>
                  onPackOverrideChange(
                    prev.packId,
                    e.target.value as "inherit" | BlendIntensity | "muted",
                  )
                }
                className="rounded-lg border border-white/15 bg-[#131826] px-2 py-1 text-[11px] font-medium text-[#cbd5e1]"
              >
                <option value="inherit">Inherit ({directive.blendIntensity})</option>
                <option value="subtle">Subtle</option>
                <option value="balanced">Balanced</option>
                <option value="spotlight">Spotlight</option>
                <option value="muted">Muted</option>
              </select>
            </div>

            <p className="text-xs font-semibold leading-snug text-[#f6f1ea]">
              {prev.effectiveIntensity === null ? (
                <span className="text-[#8892b0]">
                  Core standards only (theme muted for {label})
                </span>
              ) : (
                prev.lensSubtitle
              )}
            </p>

            <div className="flex flex-wrap gap-1">
              {CORE_STANDARDS.map((code) => (
                <span
                  key={code}
                  className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#8892b0]"
                >
                  {code}
                </span>
              ))}
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-white/10 pt-2 text-[11px]">
              <span className="font-mono text-[#8892b0]">
                {prev.steeredCount} steered
                {prev.hasSpotlight ? " + 1 Spotlight" : ""}
              </span>
              <button
                type="button"
                data-testid={`inspect-pack-btn-${prev.packId}`}
                onClick={() => onInspectPack(prev.packId)}
                className="font-semibold text-[#58b6fa] hover:underline"
              >
                Inspect &amp; Tweak →
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
