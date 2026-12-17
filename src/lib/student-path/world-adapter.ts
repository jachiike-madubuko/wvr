import type {
  InventoryItemRecord,
  WorldBlock,
  WorldBlockKind,
} from "@/components/student-path/world/types";
import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";
import { RIDDLE } from "@/lib/lesson/space-pins";
import type { MosaicBlock } from "@/lib/student-path/deck";

const WORLD_BLOCK_KINDS = new Set<WorldBlockKind>([
  "text.question",
  "video.story",
  "image.draw",
  "image.art",
  "image.fill",
  "riddle",
  "pbl.manipulative",
  "text.read",
  "text.write",
  "game.brain",
  "game.math",
  "placeholder",
]);

function toWorldBlockKind(kind: string): WorldBlockKind {
  return WORLD_BLOCK_KINDS.has(kind as WorldBlockKind)
    ? (kind as WorldBlockKind)
    : "placeholder";
}

export function toWorldBlocks(deck: readonly MosaicBlock[]): WorldBlock[] {
  return deck.map((block) => ({
    id: block.id,
    role: block.role,
    kind: toWorldBlockKind(block.kind),
    subject: block.subject,
    standardCode: block.standardCode,
    title: block.title,
    instr: block.instr,
    cta: block.cta,
    dur: block.dur,
    videoId: block.videoId ?? undefined,
    videoSrc: block.videoSrc,
    storyFrames: block.storyFrames,
    passage: block.passage,
    choices: block.choices,
    gameSlug: block.gameSlug,
    demo: block.demo,
    ...(block.kind === "riddle"
      ? {
          riddle: block.riddle
            ? { clues: [...block.riddle.clues], answer: block.riddle.answer }
            : { clues: [...RIDDLE.clues], answer: RIDDLE.answer },
        }
      : {}),
  }));
}

export function toWorldInventory(
  items: readonly StudentCollectibleRecord[],
): InventoryItemRecord[] {
  return items.map((item) => ({
    itemId: item.itemId,
    variant: item.variant ?? "",
    slot: item.slot,
    equipped: item.equipped,
    recallNote: item.recallNote,
  }));
}

// ponytail: session-local controlled state; DB save_student_collectible was removed in migration 010 — add a DB RPC only if cross-reload equip persistence is needed.
export function mergeEquippedInventory(
  existing: readonly StudentCollectibleRecord[],
  nextInventory: readonly InventoryItemRecord[],
): StudentCollectibleRecord[] {
  const equippedByKey = new Map<string, boolean>();
  for (const item of nextInventory) {
    equippedByKey.set(`${item.itemId}:${item.variant ?? ""}`, item.equipped);
  }
  return existing.map((rec) => {
    const key = `${rec.itemId}:${rec.variant ?? ""}`;
    const nextEquipped = equippedByKey.get(key);
    return nextEquipped === undefined || nextEquipped === rec.equipped
      ? rec
      : { ...rec, equipped: nextEquipped };
  });
}
