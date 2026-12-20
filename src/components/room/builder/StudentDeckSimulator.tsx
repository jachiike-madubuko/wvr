"use client";

import { useState } from "react";
import type {
  BuilderDirective,
  PackPreviewSummary,
} from "@/domain/builder/types";
import { FACE } from "@/lib/blocks/library";
import { PACK_COLORS, type RoomPack } from "@/lib/room/types";
import type { PackId } from "@/lib/switch-requests/model";

export function StudentDeckSimulator({
  directive,
  packs,
  previews,
  selectedPackId,
  onSelectPack,
}: {
  directive: BuilderDirective;
  packs: RoomPack[];
  previews: PackPreviewSummary[];
  selectedPackId: PackId;
  onSelectPack: (packId: PackId) => void;
}) {
  const activePreview =
    previews.find((p) => p.packId === selectedPackId) ?? previews[0];
  const [selectedTileId, setSelectedTileId] = useState<string>("hook");

  if (!activePreview) return null;

  const packLabel =
    packs.find((p) => p.id === selectedPackId)?.label ?? selectedPackId;
  const displayBlocks = activePreview.blocks.slice(0, 6);
  const activeTile =
    displayBlocks.find((b) => b.id === selectedTileId) ?? displayBlocks[0];

  return (
    <div className="space-y-3" data-testid="builder-student-sim">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {previews.map((p) => {
            const pack = packs.find((rp) => rp.id === p.packId);
            const color = pack?.color ?? PACK_COLORS[p.packId] ?? "#38bdf8";
            const isSelected = p.packId === selectedPackId;
            return (
              <button
                key={p.packId}
                type="button"
                onClick={() => onSelectPack(p.packId)}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-[#58b6fa] bg-white/10 text-[#f6f1ea]"
                    : "border-white/10 bg-white/[0.03] text-[#8892b0]"
                }`}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: color }}
                />
                <span>{pack?.label ?? p.packId}</span>
              </button>
            );
          })}
        </div>
        <span className="font-mono text-[11px] text-[#8892b0]">
          Simulated /s/[token] tablet view
        </span>
      </div>

      <div className="rounded-2xl border-2 border-[#232c3f] bg-[#05070e] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-semibold text-[#f6f1ea]">
              {packLabel} Deck
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#cbd5e1]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: directive.accentColor }}
              />
              <span>{directive.title}</span>
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#8892b0]">
            {activePreview.blocks.length} blocks total
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {displayBlocks.map((block, idx) => {
            const face = FACE[block.role];
            const isHook = idx === 0;
            const isSelected = activeTile?.id === block.id;

            return (
              <button
                key={block.id}
                type="button"
                data-testid={`sim-tile-${block.id}`}
                onClick={() => setSelectedTileId(block.id)}
                style={{
                  background: face.bg,
                  color: face.ink,
                }}
                className={`${isHook ? "col-span-2" : ""} flex flex-col justify-between rounded-2xl p-3 text-left transition-transform hover:-translate-y-0.5 ${
                  isSelected ? "ring-2 ring-white" : ""
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    {face.kicker}
                    {block.standardCode ? ` · ${block.standardCode}` : ""}
                  </span>
                  {block.steeredBy?.injected && (
                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-[9px] font-extrabold uppercase">
                      Spotlight
                    </span>
                  )}
                </div>
                <div
                  className="mt-2 text-sm font-bold leading-snug"
                  style={{ fontFamily: "var(--font-serif-display)" }}
                >
                  {block.title}
                </div>
              </button>
            );
          })}
        </div>

        {activeTile && (
          <div className="rounded-xl border border-[#58b6fa]/40 bg-[#131826] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8892b0]">
              <span>ACTIVE TILE PREVIEW · {activeTile.standardCode ?? "CORE"}</span>
              <span>{FACE[activeTile.role].kicker}</span>
            </div>
            <div className="text-sm font-bold text-[#f6f1ea]">
              {activeTile.title}
            </div>
            <p className="text-xs text-[#cbd5e1]">{activeTile.instr}</p>
            {activeTile.passage && activeTile.passage.length > 0 && (
              <div className="rounded-lg border border-white/10 bg-[#0a0e1a] p-2.5 text-xs text-[#cbd5e1] space-y-1">
                {activeTile.passage.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
