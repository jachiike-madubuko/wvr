import { describe, expect, it } from "vitest";
import { mapPackIdToBiome } from "@/components/student-path/world/biomes";
import {
  INITIAL_INVENTORY,
  loadoutFromInventory,
  toggleEquipItem,
} from "@/components/student-path/world/inventory";
import {
  buildCompletionEvent,
  clampLookAngles,
  hasEmoji,
  hasForbiddenStudentCopy,
  isBlockUnlocked as worldIsBlockUnlocked,
  MAX_PITCH_RAD,
  MAX_YAW_RAD,
  resolveSplineU,
} from "@/components/student-path/world/logic";
import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";
import {
  buildMosaicDeck,
  isBlockUnlocked as deckIsBlockUnlocked,
} from "@/lib/student-path/deck";
import {
  mergeEquippedInventory,
  toWorldBlocks,
  toWorldInventory,
} from "@/lib/student-path/world-adapter";

const STANDARD_CODE_RE = /\b[234]\.[A-Z]{1,3}\.[A-Z]\.\d\b/;

describe("3D Student World integration", () => {
  it("maps the 11-stop Space deck preserving demo flags, riddle clues, and zero forbidden copy/emojis/standard codes", () => {
    const deck = buildMosaicDeck({ packId: "pack_space", title: "Space" });
    expect(deck).toHaveLength(11);

    const worldBlocks = toWorldBlocks(deck);
    expect(worldBlocks).toHaveLength(11);
    expect(worldBlocks.slice(0, 5).every((b) => b.demo === true)).toBe(true);
    expect(worldBlocks.slice(5).every((b) => b.demo === undefined)).toBe(true);

    const science = worldBlocks.find((b) => b.id === "science");
    expect(science?.riddle?.answer).toBe("window");
    expect(science?.riddle?.clues.length).toBeGreaterThanOrEqual(2);

    for (const block of worldBlocks) {
      const text = `${block.title} ${block.instr} ${block.cta}`;
      expect(hasEmoji(text)).toBe(false);
      expect(hasForbiddenStudentCopy(text)).toBe(false);
      expect(STANDARD_CODE_RE.test(text)).toBe(false);
    }
  });

  it("matches deck.ts isBlockUnlocked across all 11 Space stops", () => {
    const deck = buildMosaicDeck({ packId: "pack_space" });
    const worldBlocks = toWorldBlocks(deck);
    const states = [
      [],
      ["hook"],
      ["hook", "ela", "art", "math", "science", "cont_make_ten"],
    ];

    for (const completed of states) {
      for (let i = 0; i < deck.length; i++) {
        expect(worldIsBlockUnlocked(i, completed, worldBlocks)).toBe(
          deckIsBlockUnlocked(i, completed, deck),
        );
      }
    }
  });

  it("maps packIds to biomes with safe Space fallback", () => {
    expect(mapPackIdToBiome("pack_space")).toBe("space");
    expect(mapPackIdToBiome("pack_animals")).toBe("bugs");
    expect(mapPackIdToBiome("pack_bugs")).toBe("bugs");
    expect(mapPackIdToBiome("pack_sports")).toBe("sports");
    expect(mapPackIdToBiome("pack_cooking")).toBe("space");
    expect(mapPackIdToBiome(undefined)).toBe("space");
  });

  it("merges equipped inventory changes while preserving DB metadata and 1-per-slot invariant", () => {
    const existing: StudentCollectibleRecord[] = [
      {
        itemId: "helmet_01",
        variant: "",
        slot: "head",
        equipped: true,
        milestoneId: "m1",
        recallNote: "Mastered 10s",
        unlockedAt: "2026-01-01T00:00:00Z",
      },
      {
        itemId: "cape_social",
        variant: "red",
        slot: "back",
        equipped: true,
        milestoneId: "m2",
        recallNote: "Spaceflight",
        unlockedAt: "2026-01-02T00:00:00Z",
      },
      {
        itemId: "cape_social",
        variant: "gold",
        slot: "back",
        equipped: false,
        milestoneId: "m3",
        recallNote: "Landmarks",
        unlockedAt: "2026-01-03T00:00:00Z",
      },
    ];

    const toggled = toggleEquipItem(toWorldInventory(existing), "cape_social", "gold");
    const loadout = loadoutFromInventory(toggled);
    expect(loadout.back).toEqual({ itemId: "cape_social", variant: "gold" });

    const merged = mergeEquippedInventory(existing, toggled);
    expect(merged.find((r) => r.variant === "red")?.equipped).toBe(false);
    expect(merged.find((r) => r.variant === "gold")?.equipped).toBe(true);
    expect(merged.find((r) => r.variant === "gold")?.milestoneId).toBe("m3");
    expect(merged.find((r) => r.variant === "gold")?.unlockedAt).toBe(
      "2026-01-03T00:00:00Z",
    );
  });

  it("validates world telemetry builder, spline bounds, and look clamps", () => {
    const deck = buildMosaicDeck({ packId: "pack_space" });
    const worldBlocks = toWorldBlocks(deck);
    const event = buildCompletionEvent({
      block: worldBlocks[0]!,
      openedAtMs: 1000,
      nowMs: 12000,
      attempts: 1,
      errorLog: [],
      existingCompletedIds: [],
      orderedBlocks: worldBlocks,
    });
    expect(event).toEqual({
      blockId: "hook",
      subject: "hook",
      dwellMs: 11000,
      attempts: 1,
      durationSec: 11,
      errorLog: [],
      completedBlockIds: ["hook"],
    });

    const clamped = clampLookAngles(Math.PI, -Math.PI);
    expect(clamped.yaw).toBeCloseTo(MAX_YAW_RAD);
    expect(clamped.pitch).toBeCloseTo(-MAX_PITCH_RAD);
    expect(resolveSplineU(0, 11)).toBeCloseTo(0.06);
    expect(resolveSplineU(10, 11)).toBeCloseTo(0.94);
    expect(Object.keys(loadoutFromInventory(INITIAL_INVENTORY))).toHaveLength(3);
  });
});
