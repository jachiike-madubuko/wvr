"use client";

import { useEffect, useState } from "react";
import type {
  BlendIntensity,
  BuilderDirective,
  PackPreviewSummary,
} from "@/domain/builder/types";
import { FACE } from "@/lib/blocks/library";
import { PACK_COLORS, type RoomPack } from "@/lib/room/types";
import type { PackId } from "@/lib/switch-requests/model";

const LOCKED_STANDARDS = "RL.2.1 · RF.2.3 · 2.G.A.3 · 2.OA.A.1 · 2-PS1-1";

export function BuilderPreview({
  directive,
  packs,
  previews,
  selectedPackId,
  onSelectPack,
  onPackOverrideChange,
  onEditBlock,
  onResetBlock,
}: {
  directive: BuilderDirective;
  packs: RoomPack[];
  previews: PackPreviewSummary[];
  selectedPackId: PackId;
  onSelectPack: (packId: PackId) => void;
  onPackOverrideChange: (
    packId: PackId,
    value: "inherit" | BlendIntensity | "muted",
  ) => void;
  onEditBlock: (
    packId: PackId,
    blockId: string,
    patch: { title?: string; instr?: string },
  ) => void;
  onResetBlock: (packId: PackId, blockId: string) => void;
}) {
  const activePreview =
    previews.find((p) => p.packId === selectedPackId) ?? previews[0];

  const [selectedTileId, setSelectedTileId] = useState<string>("hook");
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftInstr, setDraftInstr] = useState("");

  useEffect(() => {
    setEditing(false);
  }, [selectedPackId, directive.id]);

  if (!activePreview) return null;

  const displayBlocks = activePreview.blocks.slice(0, 6);
  const activeTile =
    displayBlocks.find((b) => b.id === selectedTileId) ?? displayBlocks[0];

  const isTargeted = directive.targetPackIds.includes(selectedPackId);
  const ov = directive.packOverrides?.[selectedPackId];
  const overrideValue =
    !isTargeted || ov?.disabled ? "muted" : (ov?.intensity ?? "inherit");

  const isEdited = Boolean(
    activeTile && ov?.blockEdits?.[activeTile.id],
  );

  return (
    <div className="space-y-4" data-testid="builder-preview">
      {/* 6-group selector strip */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Interest groups">
        {previews.map((p) => {
          const pack = packs.find((rp) => rp.id === p.packId);
          const color = pack?.color ?? PACK_COLORS[p.packId] ?? "#38bdf8";
          const isSelected = p.packId === selectedPackId;
          const muted = p.effectiveIntensity === null;
          return (
            <button
              key={p.packId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`preview-pack-${p.packId}`}
              onClick={() => onSelectPack(p.packId)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#58b6fa] ${
                isSelected
                  ? "border-white/30 bg-white/10 text-[#f6f1ea]"
                  : "border-white/10 bg-transparent text-[#9aa5c4] hover:border-white/20 hover:text-[#f6f1ea]"
              } ${muted ? "opacity-50" : ""}`}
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

      {/* Selected group lens + single override */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm font-semibold text-[#f6f1ea]">
            {activePreview.lensSubtitle}
          </p>
          <p className="text-xs text-[#9aa5c4]">
            Standards locked · {LOCKED_STANDARDS}
          </p>
        </div>

        <select
          aria-label="Group strength override"
          data-testid="pack-override-active"
          value={overrideValue}
          onChange={(e) =>
            onPackOverrideChange(
              selectedPackId,
              e.target.value as "inherit" | BlendIntensity | "muted",
            )
          }
          className="rounded-lg border border-white/15 bg-[#0f1422] px-2.5 py-1.5 text-xs font-medium text-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
        >
          <option value="inherit">Default ({directive.blendIntensity})</option>
          <option value="subtle">Light</option>
          <option value="balanced">Balanced</option>
          <option value="spotlight">Spotlight +1</option>
          <option value="muted">Mute theme</option>
        </select>
      </div>

      {/* Live 2-column student mosaic */}
      <div
        data-testid="builder-preview-grid"
        className="grid grid-cols-2 gap-2.5"
      >
        {displayBlocks.map((block, idx) => {
          const face = FACE[block.role];
          const isHook = idx === 0;
          const isSelected = activeTile?.id === block.id;
          const isSpotlight = Boolean(block.steeredBy?.injected);

          return (
            <button
              key={block.id}
              type="button"
              data-testid={`preview-tile-${block.id}`}
              onClick={() => {
                setSelectedTileId(block.id);
                setEditing(false);
              }}
              style={{ background: face.bg, color: face.ink }}
              className={`${isHook ? "col-span-2" : ""} flex min-h-[84px] flex-col justify-between rounded-2xl p-3.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-white ${
                isSelected ? "ring-2 ring-white ring-offset-2 ring-offset-[#0a0e1a]" : ""
              } ${isSpotlight ? "border-2 border-dashed border-black/35" : ""}`}
            >
              <div className="flex w-full items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                <span>
                  {face.kicker}
                  {block.standardCode ? ` · ${block.standardCode}` : ""}
                </span>
                {isSpotlight && (
                  <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-extrabold">
                    Spotlight
                  </span>
                )}
              </div>
              <div
                className="mt-2 text-base font-semibold leading-snug"
                style={{ fontFamily: "var(--font-serif-display)" }}
              >
                {block.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline selected-tile inspector / quick wording edit */}
      {activeTile && (
        <div
          data-testid="preview-tile-editor"
          className="border-t border-white/10 pt-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#9aa5c4]">
              {FACE[activeTile.role].kicker}
              {activeTile.standardCode ? ` · ${activeTile.standardCode}` : ""}
              {isEdited ? " · Custom wording" : ""}
            </span>
            <div className="flex items-center gap-3">
              {isEdited && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    onResetBlock(selectedPackId, activeTile.id);
                  }}
                  className="text-xs font-medium text-[#9aa5c4] underline underline-offset-4 hover:text-[#f6f1ea]"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                data-testid={`edit-block-btn-${activeTile.id}`}
                onClick={() => {
                  if (editing) {
                    onEditBlock(selectedPackId, activeTile.id, {
                      title: draftTitle,
                      instr: draftInstr,
                    });
                    setEditing(false);
                  } else {
                    setDraftTitle(activeTile.title);
                    setDraftInstr(activeTile.instr);
                    setEditing(true);
                  }
                }}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#f6f1ea] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
              >
                {editing ? "Done" : "Edit wording"}
              </button>
            </div>
          </div>

          {editing ? (
            <div className="space-y-2">
              <input
                type="text"
                aria-label="Block title"
                data-testid={`edit-block-title-${activeTile.id}`}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-[#0f1422] px-3 py-2 text-sm font-semibold text-[#f6f1ea] focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
              />
              <textarea
                rows={2}
                aria-label="Block prompt"
                data-testid={`edit-block-instr-${activeTile.id}`}
                value={draftInstr}
                onChange={(e) => setDraftInstr(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-[#0f1422] px-3 py-2 text-xs text-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
              />
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#f6f1ea]">
                {activeTile.title}
              </p>
              <p className="text-xs leading-relaxed text-[#9aa5c4]">
                {activeTile.instr}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
