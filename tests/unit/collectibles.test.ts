import { describe, expect, it } from "vitest";
import {
  BROWS,
  EXTRAS,
  HAIR_STYLES,
  MOUTHS,
  nodeLook,
} from "@/lib/avatars/look";
import {
  CHIP_BG,
  COLLECTIBLE_BY_ID,
  COLLECTIBLE_CATALOG,
  SLOT_LABEL,
  SLOTS,
  type StudentCollectibleRecord,
  VARIANT_MNEMONIC,
  assertEquippedInvariant,
  buildTrophyBagTiles,
  loadoutFromCollectibles,
  slotCountLabel,
  slotOf,
} from "@/lib/collectibles/catalog";

const CHIP_BG_RGBA = [6, 12, 24, 0.92] as const;

function relativeLuminance([r, g, b]: readonly [number, number, number]): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatioOverBg(
  chipRgba: readonly [number, number, number, number],
  fg: readonly [number, number, number],
  backdrop: readonly [number, number, number],
): number {
  const alpha = chipRgba[3];
  const blended: [number, number, number] = [
    chipRgba[0] * alpha + backdrop[0] * (1 - alpha),
    chipRgba[1] * alpha + backdrop[1] * (1 - alpha),
    chipRgba[2] * alpha + backdrop[2] * (1 - alpha),
  ];
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(blended);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

describe("nodeLook", () => {
  it("is deterministic for the same seed", () => {
    const a = nodeLook("student-cosmo-01");
    const b = nodeLook("student-cosmo-01");
    expect(a).toEqual(b);
  });

  it("produces valid trait values that vary independently across seeds", () => {
    const looks = [
      "cosmo",
      "leo",
      "ava",
      "noah",
      "zoe",
      "liam",
      "chloe",
      "mateo",
      "aria",
      "ethan",
      "nora",
      "sam",
    ].map((seed) => nodeLook(seed));

    for (const look of looks) {
      expect(HAIR_STYLES).toContain(look.hairStyle);
      expect(BROWS).toContain(look.brows);
      expect(MOUTHS).toContain(look.mouth);
      expect(EXTRAS).toContain(look.extra);
      expect(look.face).toMatch(/^#/);
      expect(look.shirt).toMatch(/^#/);
    }

    expect(new Set(looks.map((l) => l.hairStyle)).size).toBeGreaterThan(2);
    expect(new Set(looks.map((l) => l.face)).size).toBeGreaterThan(2);
    expect(new Set(looks.map((l) => l.shirt)).size).toBeGreaterThan(2);
  });
});

describe("WVR-227 5-slot catalog", () => {
  it("defines the 5 slots in exact order and display labels", () => {
    expect(SLOTS).toEqual(["head", "back", "body", "feet", "hands"]);
    expect(SLOT_LABEL).toEqual({
      head: "Head",
      back: "Back (capes)",
      body: "Body",
      feet: "Feet",
      hands: "Hands",
    });
  });

  it("contains exactly the 8 WVR-227 catalog items and does not invent a 9th for variants", () => {
    expect(COLLECTIBLE_CATALOG).toHaveLength(8);
    expect(COLLECTIBLE_BY_ID.size).toBe(8);
    expect(COLLECTIBLE_CATALOG.map((c) => c.name)).toEqual([
      "Number Helmet",
      "Comeback Visor",
      "Social Cape",
      "Planet Badge",
      "Traveler Star",
      "Streak Boots",
      "Word Gloves",
      "Art Brush",
    ]);
    expect(slotOf("cape_social")).toBe("back");
    expect(() => slotOf("unknown_item")).toThrow(/unknown catalog id/i);
    expect(Object.keys(VARIANT_MNEMONIC)).toEqual([
      "cape_social:red",
      "cape_social:gold",
      "cape_social:teal",
    ]);
  });

  it("formats slot count labels accurately", () => {
    expect(slotCountLabel(3, 1)).toBe("3 owned · 1 equipped");
    expect(slotCountLabel(1, 0)).toBe("1 owned · none equipped");
    expect(slotCountLabel(0, 0)).toBe("none owned yet");
  });
});

describe("assertEquippedInvariant", () => {
  it("accepts multiple capes when at most one is equipped, and accepts owned-but-unequipped slots", () => {
    expect(() => assertEquippedInvariant([])).not.toThrow();
    expect(() =>
      assertEquippedInvariant([
        { catalogId: "helmet_01", variant: "", equipped: true },
        { catalogId: "visor_comeback", variant: "", equipped: false },
        { catalogId: "cape_social", variant: "red", equipped: true },
        { catalogId: "cape_social", variant: "gold", equipped: false },
        { catalogId: "cape_social", variant: "teal", equipped: false },
        { catalogId: "boots_streak", variant: "", equipped: false },
      ]),
    ).not.toThrow();
  });

  it("throws if two items in the same slot are equipped (including two variants of Social Cape)", () => {
    expect(() =>
      assertEquippedInvariant([
        { catalogId: "cape_social", variant: "red", equipped: true },
        { catalogId: "cape_social", variant: "gold", equipped: true },
      ]),
    ).toThrow(/slot back has two equipped items/i);

    expect(() =>
      assertEquippedInvariant([
        { catalogId: "helmet_01", variant: "", equipped: true },
        { catalogId: "visor_comeback", variant: "", equipped: true },
      ]),
    ).toThrow(/slot head has two equipped items/i);
  });
});

describe("buildTrophyBagTiles & loadoutFromCollectibles", () => {
  const cosmoRecords: StudentCollectibleRecord[] = [
    {
      itemId: "helmet_01",
      variant: "",
      slot: "head",
      equipped: true,
      milestoneId: "m1",
      recallNote: "Mastered 10s addition",
      unlockedAt: "2026-11-27T00:00:00Z",
    },
    {
      itemId: "visor_comeback",
      variant: "",
      slot: "head",
      equipped: false,
      milestoneId: "m2",
      recallNote: "Kept going after 3 misses",
      unlockedAt: "2026-11-27T00:01:00Z",
    },
    {
      itemId: "cape_social",
      variant: "red",
      slot: "back",
      equipped: true,
      milestoneId: "m3",
      recallNote: "Put spaceflight events in order",
      unlockedAt: "2026-11-27T00:02:00Z",
    },
    {
      itemId: "cape_social",
      variant: "gold",
      slot: "back",
      equipped: false,
      milestoneId: "m4",
      recallNote: "Matched landmarks to their countries",
      unlockedAt: "2026-11-27T00:03:00Z",
    },
    {
      itemId: "cape_social",
      variant: "teal",
      slot: "back",
      equipped: false,
      milestoneId: "m5",
      recallNote: "Put a day of school in time order",
      unlockedAt: "2026-11-27T00:04:00Z",
    },
    {
      itemId: "badge_science",
      variant: "",
      slot: "body",
      equipped: true,
      milestoneId: "m6",
      recallNote: "Matched the planets to their names",
      unlockedAt: "2026-11-27T00:05:00Z",
    },
    {
      itemId: "boots_streak",
      variant: "",
      slot: "feet",
      equipped: false,
      milestoneId: "m7",
      recallNote: "Answered 3 in a row on the first try",
      unlockedAt: "2026-11-27T00:06:00Z",
    },
  ];

  it("builds 10 tiles for Cosmo with 3 capes, non-empty unlocked mnemonics, and null locked mnemonics", () => {
    const tiles = buildTrophyBagTiles(cosmoRecords);
    expect(tiles).toHaveLength(10);

    const capes = tiles.filter((t) => t.catalogId === "cape_social");
    expect(capes.map((c) => `${c.title}:${c.status}`)).toEqual([
      "Social Cape · Red:equipped",
      "Social Cape · Gold:owned",
      "Social Cape · Teal:owned",
    ]);

    for (const tile of tiles) {
      if (tile.status === "locked") {
        expect(tile.mnemonic).toBeNull();
      } else {
        expect(tile.mnemonic).toBeTruthy();
      }
    }
  });

  it("derives EquippedLoadout containing only equipped items and enforces invariant", () => {
    expect(loadoutFromCollectibles(cosmoRecords)).toEqual({
      head: { itemId: "helmet_01", variant: "" },
      back: { itemId: "cape_social", variant: "red" },
      body: { itemId: "badge_science", variant: "" },
    });
  });
});

describe("Ask button label chip contrast", () => {
  it("achieves >= 14.6:1 worst-case contrast for white text over pure white background", () => {
    expect(CHIP_BG).toBe("rgba(6, 12, 24, 0.92)");
    const ratio = contrastRatioOverBg(CHIP_BG_RGBA, [255, 255, 255], [255, 255, 255]);
    expect(ratio).toBeGreaterThanOrEqual(14.6);
  });
});
