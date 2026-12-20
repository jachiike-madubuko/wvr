"use client";

import { useState } from "react";
import type {
  BuilderDirective,
  PackPreviewSummary,
} from "@/domain/builder/types";
import { FACE } from "@/lib/blocks/library";
import { PACK_COLORS, type RoomPack } from "@/lib/room/types";
import type { PackId } from "@/lib/switch-requests/model";

export function GroupDeckInspector({
  directive,
  packs,
  previews,
  selectedPackId,
  onSelectPack,
  onEditBlock,
  onResetBlock,
}: {
  directive: BuilderDirective;
  packs: RoomPack[];
  previews: PackPreviewSummary[];
  selectedPackId: PackId;
  onSelectPack: (packId: PackId) => void;
  onEditBlock: (
    packId: PackId,
    blockId: string,
    patch: { title?: string; instr?: string },
  ) => void;
  onResetBlock: (packId: PackId, blockId: string) => void;
}) {
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftInstr, setDraftInstr] = useState("");

  const activePreview =
    previews.find((p) => p.packId === selectedPackId) ?? previews[0];

  if (!activePreview) return null;

  const visibleBlocks = activePreview.blocks.slice(0, 6);

  return (
    <div className="space-y-3" data-testid="builder-inspector">
      <div className="flex flex-wrap gap-1.5">
        {previews.map((p) => {
          const pack = packs.find((rp) => rp.id === p.packId);
          const color = pack?.color ?? PACK_COLORS[p.packId] ?? "#38bdf8";
          const isSelected = p.packId === selectedPackId;
          return (
            <button
              key={p.packId}
              type="button"
              data-testid={`inspector-pack-${p.packId}`}
              onClick={() => {
                setEditingBlockId(null);
                onSelectPack(p.packId);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                isSelected
                  ? "border-[#58b6fa] bg-white/10 text-[#f6f1ea]"
                  : "border-white/10 bg-white/[0.03] text-[#8892b0] hover:text-[#f6f1ea]"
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

      <div className="space-y-2.5">
        {visibleBlocks.map((block) => {
          const isEditing = editingBlockId === block.id;
          const face = FACE[block.role];
          const isInjected = Boolean(block.steeredBy?.injected);
          const isSteered = Boolean(block.steeredBy);
          const isEdited = Boolean(
            directive.packOverrides?.[selectedPackId]?.blockEdits?.[block.id],
          );

          return (
            <div
              key={block.id}
              data-testid={`inspector-block-${block.id}`}
              className={`rounded-2xl border p-3.5 ${
                isInjected
                  ? "border-dashed border-[#58b6fa]/60 bg-[#58b6fa]/[0.06]"
                  : "border-[#232c3f] bg-[#0a0e1a]/80"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    style={{ background: face.bg, color: face.ink }}
                    className="rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider"
                  >
                    {face.kicker}
                  </span>
                  {block.standardCode && (
                    <span className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#cbd5e1]">
                      LOCKED: {block.standardCode}
                    </span>
                  )}
                  {isInjected ? (
                    <span className="rounded border border-[#58b6fa]/50 bg-[#58b6fa]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#58b6fa]">
                      INJECTED SPOTLIGHT
                    </span>
                  ) : isSteered ? (
                    <span className="rounded border border-[#48e29a]/40 bg-[#48e29a]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#48e29a]">
                      STEERED
                    </span>
                  ) : (
                    <span className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#8892b0]">
                      CORE ONLY
                    </span>
                  )}
                  {block.steeredBy?.modalityLabel && (
                    <span className="rounded border border-dashed border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#cbd5e1]">
                      {block.steeredBy.modalityLabel}
                    </span>
                  )}
                  {isEdited && (
                    <span className="font-mono text-[10px] text-[#f59e0b]">
                      EDITED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {isEdited && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlockId(null);
                        onResetBlock(selectedPackId, block.id);
                      }}
                      className="text-[11px] font-semibold text-[#8892b0] underline hover:text-[#f6f1ea]"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid={`edit-block-btn-${block.id}`}
                    onClick={() => {
                      if (isEditing) {
                        onEditBlock(selectedPackId, block.id, {
                          title: draftTitle,
                          instr: draftInstr,
                        });
                        setEditingBlockId(null);
                      } else {
                        setDraftTitle(block.title);
                        setDraftInstr(block.instr);
                        setEditingBlockId(block.id);
                      }
                    }}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[#f6f1ea] hover:bg-white/10"
                  >
                    {isEditing ? "Save tweak" : "Edit"}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-2.5 space-y-2">
                  <input
                    type="text"
                    data-testid={`edit-block-title-${block.id}`}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full rounded-lg border border-white/20 bg-[#131826] px-2.5 py-1.5 text-xs font-semibold text-[#f6f1ea]"
                  />
                  <textarea
                    rows={2}
                    data-testid={`edit-block-instr-${block.id}`}
                    value={draftInstr}
                    onChange={(e) => setDraftInstr(e.target.value)}
                    className="w-full rounded-lg border border-white/20 bg-[#131826] px-2.5 py-1.5 text-xs text-[#cbd5e1]"
                  />
                </div>
              ) : (
                <div className="mt-2">
                  <div className="text-xs font-bold text-[#f6f1ea]">
                    {block.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#8892b0]">
                    {block.instr}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
